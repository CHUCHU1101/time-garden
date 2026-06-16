import { analyzeWithRemoteModel, AiAnalyzerError } from './aiProvider.js';

function sendJson(res, status, payload) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 1024 * 1024) {
        reject(new AiAnalyzerError('PAYLOAD_TOO_LARGE', '请求内容过大。', 413));
        req.destroy();
      }
    });
    req.on('end', () => {
      try {
        resolve(body ? JSON.parse(body) : {});
      } catch (error) {
        reject(new AiAnalyzerError('BAD_JSON', '请求体不是合法 JSON。', 400, error));
      }
    });
    req.on('error', reject);
  });
}

export function createAiAnalyzeMiddleware({ env = process.env } = {}) {
  return async function aiAnalyzeMiddleware(req, res) {
    if (req.method !== 'POST') {
      sendJson(res, 405, {
        ok: false,
        code: 'METHOD_NOT_ALLOWED',
        message: 'Only POST /api/analyze is supported.',
      });
      return;
    }

    try {
      const payload = await readJsonBody(req);
      const entry = typeof payload.entry === 'string' ? payload.entry.trim() : '';
      if (!entry) {
        throw new AiAnalyzerError('EMPTY_ENTRY', '请先输入当天记录。', 400);
      }

      const result = await analyzeWithRemoteModel(
        {
          entry,
          dayLabel: typeof payload.dayLabel === 'string' ? payload.dayLabel : '今天',
          localDraft: payload.localDraft || {},
        },
        env,
      );

      sendJson(res, 200, {
        ok: true,
        analysis: result.analysis,
        provider: result.provider,
        model: result.model,
      });
    } catch (error) {
      const status = error instanceof AiAnalyzerError ? error.status : 500;
      sendJson(res, status, {
        ok: false,
        code: error.code || 'AI_ANALYZER_ERROR',
        message: error.message || 'AI 分析接口暂时不可用。',
      });
    }
  };
}
