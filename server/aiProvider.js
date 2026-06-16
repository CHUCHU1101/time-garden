import {
  ANALYSIS_SCHEMA_VERSION,
  NUTRIENT_NAMES,
  clampAnalysisNumber,
  isKnownNutrientName,
} from '../src/analysisContract.js';
import { buildAnalyzerMessages } from './aiPrompt.js';

class AiAnalyzerError extends Error {
  constructor(code, message, status = 500, cause) {
    super(message);
    this.name = 'AiAnalyzerError';
    this.code = code;
    this.status = status;
    this.cause = cause;
  }
}

function readEnv(env, names) {
  for (const name of names) {
    const value = env[name];
    if (typeof value === 'string' && value.trim()) return value.trim();
  }
  return '';
}

function isExplicitlyDisabled(env) {
  const value = readEnv(env, ['AI_ANALYZER_ENABLED', 'AI_TIME_GARDEN_ANALYZER_ENABLED']);
  return value && !['1', 'true', 'yes', 'on'].includes(value.toLowerCase());
}

function getProviderConfig(env) {
  const apiUrl = readEnv(env, ['AI_API_URL', 'AI_TIME_GARDEN_API_URL']);
  const apiKey = readEnv(env, ['AI_API_KEY', 'AI_TIME_GARDEN_API_KEY']);
  const model = readEnv(env, ['AI_MODEL', 'AI_TIME_GARDEN_MODEL']);
  const providerName = readEnv(env, ['AI_PROVIDER_NAME', 'AI_TIME_GARDEN_PROVIDER_NAME']) || 'AI 模型';
  const responseFormat = readEnv(env, ['AI_RESPONSE_FORMAT']);
  const thinking = readEnv(env, ['AI_THINKING']);
  const maxTokens = readEnv(env, ['AI_MAX_TOKENS']);

  return {
    apiUrl,
    apiKey,
    model,
    providerName,
    useJsonObject: responseFormat.toLowerCase() !== 'none',
    thinking,
    maxTokens: maxTokens ? Number(maxTokens) : null,
  };
}

function resolveChatCompletionsUrl(apiUrl) {
  if (/\/chat\/completions\/?$/i.test(apiUrl)) return apiUrl;
  return `${apiUrl.replace(/\/+$/, '')}/chat/completions`;
}

function safeParseJson(text) {
  try {
    return JSON.parse(text);
  } catch {
    const match = text.match(/\{[\s\S]*\}/);
    if (!match) throw new AiAnalyzerError('MODEL_JSON_INVALID', '模型返回内容不是可解析的 JSON。', 502);
    return JSON.parse(match[0]);
  }
}

function extractModelContent(payload) {
  const content = payload?.choices?.[0]?.message?.content;
  if (typeof content === 'string') return content;
  if (Array.isArray(content)) {
    return content
      .map((part) => (typeof part === 'string' ? part : part?.text || ''))
      .join('')
      .trim();
  }
  throw new AiAnalyzerError('MODEL_RESPONSE_UNEXPECTED', '模型响应中没有找到 message.content。', 502);
}

function coerceActivity(item, fallbackItem = {}) {
  const text =
    typeof item?.text === 'string' && item.text.trim()
      ? item.text.trim()
      : typeof fallbackItem?.text === 'string'
        ? fallbackItem.text.trim()
        : '';
  if (!text) return null;

  const nutrient = isKnownNutrientName(item?.nutrient)
    ? item.nutrient
    : isKnownNutrientName(fallbackItem?.nutrient)
      ? fallbackItem.nutrient
      : '反思';
  const specificity = clampAnalysisNumber(item?.specificity, 1, 4, fallbackItem?.specificity || 2);
  const valid = typeof item?.valid === 'boolean' ? item.valid : specificity >= 2;
  const score = valid ? clampAnalysisNumber(item?.score, 1, 3, fallbackItem?.score || 1) : 0;

  return {
    text,
    nutrient,
    specificity,
    valid,
    score,
    reason: typeof item?.reason === 'string' ? item.reason.trim().slice(0, 80) : '',
  };
}

function normalizeModelAnalysis(raw, localDraft) {
  const data = raw?.analysis || raw?.data || raw;
  const remoteActivities = Array.isArray(data?.activities) ? data.activities : [];
  if (!remoteActivities.length) {
    throw new AiAnalyzerError('MODEL_SCHEMA_INVALID', '模型返回 JSON 中缺少 activities 数组。', 502);
  }

  const localActivities = Array.isArray(localDraft?.activities) ? localDraft.activities : [];
  const activities = remoteActivities
    .map((item, index) => coerceActivity(item, localActivities[index]))
    .filter(Boolean);

  if (!activities.length) {
    throw new AiAnalyzerError('MODEL_SCHEMA_INVALID', '模型没有返回可使用的活动分析。', 502);
  }

  return {
    schemaVersion: ANALYSIS_SCHEMA_VERSION,
    activities,
    summary:
      typeof data?.summary === 'string' && data.summary.trim()
        ? data.summary.trim().slice(0, 90)
        : '今天的记录已经整理成了可以看见的成长养分。',
    suggestion:
      typeof data?.suggestion === 'string' && data.suggestion.trim()
        ? data.suggestion.trim().slice(0, 90)
        : '明天可以继续写下更具体的一件小事。',
  };
}

export async function analyzeWithRemoteModel({ entry, dayLabel, localDraft }, env = process.env) {
  if (isExplicitlyDisabled(env)) {
    throw new AiAnalyzerError('AI_DISABLED', 'AI 分析接口当前未启用。', 503);
  }

  const config = getProviderConfig(env);
  if (!config.apiUrl || !config.apiKey || !config.model) {
    throw new AiAnalyzerError('AI_NOT_CONFIGURED', 'AI_API_URL、AI_API_KEY 或 AI_MODEL 尚未配置。', 503);
  }

  const messages = buildAnalyzerMessages({ entry, dayLabel, localDraft });
  const requestBody = {
    model: config.model,
    messages,
    temperature: 0.2,
  };

  if (config.useJsonObject) {
    requestBody.response_format = { type: 'json_object' };
  }

  if (['enabled', 'disabled'].includes(config.thinking)) {
    requestBody.thinking = { type: config.thinking };
  }

  if (Number.isFinite(config.maxTokens) && config.maxTokens > 0) {
    requestBody.max_tokens = config.maxTokens;
  }

  const response = await fetch(resolveChatCompletionsUrl(config.apiUrl), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  const responseText = await response.text();
  if (!response.ok) {
    throw new AiAnalyzerError(
      'MODEL_REQUEST_FAILED',
      `模型接口返回 ${response.status}：${responseText.slice(0, 180)}`,
      502,
    );
  }

  const payload = safeParseJson(responseText);
  const modelJson = safeParseJson(extractModelContent(payload));

  return {
    analysis: normalizeModelAnalysis(modelJson, localDraft),
    provider: config.providerName,
    model: config.model,
    nutrients: NUTRIENT_NAMES,
  };
}

export { AiAnalyzerError };
