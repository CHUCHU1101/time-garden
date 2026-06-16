export const ANALYSIS_SCHEMA_VERSION = 'ai-time-garden.analysis.v1';

export const NUTRIENT_NAMES = ['学习', '服务', '创造', '运动', '陪伴', '休息', '反思'];

export function isKnownNutrientName(name) {
  return NUTRIENT_NAMES.includes(name);
}

export function clampAnalysisNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}
