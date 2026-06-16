import { ANALYSIS_SCHEMA_VERSION, NUTRIENT_NAMES } from './analysisContract.js';

const ANALYZER_ENDPOINT = '/api/analyze';
const ANALYZER_PROVIDER = import.meta.env.VITE_AI_TIME_GARDEN_ANALYZER_PROVIDER?.trim() || '后端 AI 代理';
const ANALYZER_MODEL = import.meta.env.VITE_AI_TIME_GARDEN_MODEL?.trim() || '';

export const analyzerRuntime = {
  endpointConfigured: true,
  endpoint: ANALYZER_ENDPOINT,
  provider: ANALYZER_PROVIDER,
  model: ANALYZER_MODEL,
  usesServerProxy: true,
};

function compactLocalDraft(localDraft) {
  return {
    activities: (localDraft.activities || []).map((item) => ({
      text: item.text,
      nutrient: item.nutrient,
      specificity: item.specificity,
      valid: item.valid,
      score: item.score,
    })),
    counts: localDraft.counts || {},
    summary: localDraft.summary,
    suggestion: localDraft.suggestion,
  };
}

export function buildAiAnalysisPayload({ entry, dayLabel, nutrients = NUTRIENT_NAMES, localDraft }) {
  return {
    app: 'AI 时间花园',
    schemaVersion: ANALYSIS_SCHEMA_VERSION,
    task: 'analyze_daily_growth_nutrients',
    dayLabel,
    entry,
    nutrients,
    localDraft: compactLocalDraft(localDraft),
  };
}

async function readResponseJson(response) {
  try {
    return await response.json();
  } catch {
    return null;
  }
}

export async function requestRemoteAnalysis({ entry, dayLabel, nutrients, localDraft }) {
  const response = await fetch(ANALYZER_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(buildAiAnalysisPayload({ entry, dayLabel, nutrients, localDraft })),
  });

  const payload = await readResponseJson(response);
  if (!response.ok || payload?.ok === false) {
    const message = payload?.message || `AI analyzer request failed with ${response.status}`;
    const error = new Error(message);
    error.code = payload?.code || 'AI_ANALYZER_REQUEST_FAILED';
    error.status = response.status;
    throw error;
  }

  return {
    source: 'remote',
    payload,
    provider: payload?.provider || ANALYZER_PROVIDER,
    model: payload?.model || ANALYZER_MODEL,
  };
}
