import React, { useEffect, useId, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Dumbbell,
  HeartHandshake,
  Leaf,
  Lightbulb,
  Moon,
  NotebookPen,
  PencilLine,
  Plus,
  Sparkles,
  Sprout,
  Trash2,
  Users,
  WandSparkles,
} from 'lucide-react';
import { analyzerRuntime, requestRemoteAnalysis } from './aiAnalyzerClient.js';
import './styles.css';

const nutrientMeta = {
  学习: {
    color: 'var(--learn)',
    soft: 'var(--learn-soft)',
    Icon: BookOpen,
    part: '主茎 / 花心',
    words: ['学习', '复习', '错题', '阅读', '课程', '听课', '作业', '背诵', '物理', '数学', '英语', '化学', '历史', '道法', '地理', '笔记', '刷题'],
    reason: '这段时间在吸收或巩固知识，像花的主茎一样把一天撑起来。',
  },
  服务: {
    color: 'var(--service)',
    soft: 'var(--service-soft)',
    Icon: HeartHandshake,
    part: '叶片',
    words: ['服务', '社团', '班级', '通知', '组织', '值日', '课代表', '组长', '级委', '维护', '签到', '物资', '提醒', '协助', '同学'],
    reason: '这段时间和集体事务有关，会让花向外长出叶片。',
  },
  创造: {
    color: 'var(--create)',
    soft: 'var(--create-soft)',
    Icon: Lightbulb,
    part: '花瓣',
    words: ['创造', '编程', '设计', '写作', '画画', '项目', '方案', '生成', '制作', 'AI', '代码', 'vibe', '模型', '应用'],
    reason: '这里有把想法做出来的过程，会给花增加花瓣和纹理。',
  },
  运动: {
    color: 'var(--move)',
    soft: 'var(--move-soft)',
    Icon: Dumbbell,
    part: '根系 / 茎干',
    words: ['运动', '跑步', '网球', '爬山', '训练', '散步', '体育', '拉伸', '跳绳', '步行'],
    reason: '这段时间在给身体补充力量，会让根系和茎干更稳定。',
  },
  陪伴: {
    color: 'var(--companionship)',
    soft: 'var(--companionship-soft)',
    Icon: Users,
    part: '小芽 / 环绕叶',
    words: ['陪伴', '家人', '朋友', '合唱', '团队', '聊天', '一起', '妈妈', '爸爸', '同伴', '家里'],
    reason: '这段时间让人与人之间的连接更清楚，花旁会长出小芽。',
  },
  休息: {
    color: 'var(--rest)',
    soft: 'var(--rest-soft)',
    Icon: Moon,
    part: '展开度',
    words: ['休息', '睡觉', '放松', '恢复', '午休', '发呆', '听歌', '早睡', '休整'],
    reason: '休息也是成长的一部分，会让花瓣打开得更舒展。',
  },
  反思: {
    color: 'var(--reflect)',
    soft: 'var(--reflect-soft)',
    Icon: Sparkles,
    part: '露珠 / 光点',
    words: ['总结', '反思', '日记', '回看', '想明白', '整理心情', '计划', '复盘', '记录', '感受'],
    reason: '这段时间帮助你把经历沉淀成判断，会留下露珠和光点。',
  },
};

const nutrientAssetKey = {
  学习: 'learn',
  服务: 'service',
  创造: 'create',
  运动: 'move',
  陪伴: 'companion',
  休息: 'rest',
  反思: 'reflect',
};

function getNutrientAssetKey(nutrient) {
  return nutrientAssetKey[nutrient] || 'reflect';
}

const stageMeta = [
  { name: '空土壤', short: '空', text: '今天还没有长出花。先写下一件真实发生的小事吧。' },
  { name: '种子', short: '种', text: '你已经把一件真实的小事种进今天。' },
  { name: '发芽', short: '芽', text: '今天开始有了不止一种成长线索。' },
  { name: '小苗', short: '苗', text: '这一天已经形成可以回看的成长轮廓。' },
  { name: '开花', short: '花', text: '今天的结构比较完整，花已经打开。' },
];

const RECORDS_STORAGE_KEY = 'ai-time-garden-records-v1';
const LEGACY_ENTRY_STORAGE_KEY = 'ai-time-garden-entry';
const sampleText = '今天复习了物理错题，整理了社团通知和签到表，晚上跑步二十分钟，睡前写了几句反思。';

const seedDemoRecords = [
  {
    offset: -6,
    entry: '学习 Google AI 课程中关于生成式 AI 和提示表达的内容，制作了一版 AI 时间花园的提示词方案。',
  },
  {
    offset: -5,
    entry: '作为社团联合会成员协助整理社团活动通知和签到材料并核对几个社团的场地与物资安排。',
  },
  {
    offset: -4,
    entry: '复习物理电学错题并把容易混淆的公式和题型整理成一张对照表。',
  },
  {
    offset: -3,
    entry: '担任道法课代表时准备了未经同意转发同学照片的课堂讨论案例，提醒同学先区分玩笑和伤害的边界，课后写下反思：规则其实藏在每天的细节里。',
  },
  {
    offset: -2,
    entry: '下午复习数学错题，用 AI 辅助编程继续完善 AI 时间花园，调整养分识别逻辑和花朵成长阶段，睡前写了几句反思，早睡休息。',
  },
  {
    offset: -1,
    entry: '参加合唱团排练并和同学反复磨合声部，傍晚跑步二十分钟后听歌放松。',
  },
];

const historicalDemoEntries = {
  bloom: [
    '上午复习物理电学错题，把易错公式整理成对照表；下午协助社团通知和签到安排；傍晚跑步二十分钟，睡前写下今天哪里做得稳定、哪里还可以更细。',
    '完成一节 AI 课程学习，记录生成式 AI 和提示表达的要点；用 AI 辅助编程调试时间花园页面；晚上陪家人散步，回家后写了几句反思。',
    '数学函数题做错后重新拆步骤，整理出相似题型；午休时配合级委记录年级秩序；晚上练习中国舞基本功，结束后早睡休息。',
    '担任道法课代表时准备校园网络文明案例；课后整理同学讨论中提到的规则边界；晚上继续完善 AI 时间花园的养分分类，记录下自己的判断。',
    '上午背诵道法知识点并复盘化学错题；下午参加合唱团排练，和同学一起磨合声部；晚上画了一小幅国画，睡前整理当天感受。',
    '周末爬山时观察植物和地形，回家后补充地理社资料；下午复习物理实验题；晚上用 AI 辅助整理本周记录，并给自己留下一句提醒。',
    '完成香港科技大学 AI 代码生成课程的一段学习；尝试把课程里的提示工程方法用到页面修改中；晚饭后打网球放松，睡前复盘今天的安排。',
    '早读前协助班级收发作业并提醒同学准备资料；中午整理错题本；晚上和组员做一次小范围讲题互助，最后写下小组复习的改进点。',
  ],
  steady: [
    '晚自习整理物理错题和数学公式，把今天最容易混淆的地方写进笔记。',
    '放学后跑步二十分钟，回家完成作业并早点休息。',
    '整理社团活动通知，核对场地和物资信息。',
    '练习中国舞基本功，结束后听音乐放松。',
    '阅读 AI 课程资料，摘下几个自己还没有完全理解的概念。',
    '陪家人散步，顺手记录今天让自己安心的一件小事。',
    '画了一张国画小稿，主要练习构图和墨色层次。',
    '复习道法课堂案例，想了想规则和尊重在校园里该怎样落实。',
  ],
  quiet: [
    '今天完成作业后给自己留了休息时间，没有安排太多额外任务。',
    '晚上整理书桌和错题本，只做了简单复盘。',
    '今天状态一般，完成必要学习后早点睡觉。',
    '午后听歌放松，简单记下今天想感谢的一件事。',
    '今天主要是跟上课堂进度，晚上做了短时间复习。',
  ],
};

const concreteActions = ['复习', '整理', '跑步', '设计', '阅读', '总结', '写', '画', '练习', '通知', '提醒', '准备', '协助', '制作', '完成', '记录', '陪', '训练', '听', '背'];
const concreteObjects = ['错题', '社团', '通知', '签到', '物资', '同学', '家人', '班级', '作业', '课堂', '案例', '项目', '代码', '笔记', '物理', '数学', '英语', '道法', '地理', '网球', '合唱'];
const timeOrScene = ['今天', '早上', '上午', '中午', '午休', '下午', '晚上', '睡前', '课间', '放学', '周末', '课堂', '班里', '学校', '分钟', '小时'];

function splitActivities(text) {
  return text
    .split(/[，。；;、\n]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeEntryItems(entry = '', entryItems) {
  const sourceItems = Array.isArray(entryItems) && entryItems.length ? entryItems : splitActivities(entry);
  return sourceItems.map((item) => String(item).trim()).filter(Boolean);
}

function entryFromItems(entryItems) {
  return normalizeEntryItems('', entryItems).join('，');
}

function getRecordEntryItems(record) {
  return normalizeEntryItems(record?.entry || '', record?.entryItems);
}

function hasAny(text, words) {
  return words.some((word) => text.includes(word));
}

function detectNutrient(activity) {
  const scores = Object.entries(nutrientMeta).map(([name, meta]) => {
    const score = meta.words.reduce((sum, word) => sum + (activity.includes(word) ? 1 : 0), 0);
    return { name, score };
  });
  scores.sort((a, b) => b.score - a.score);
  return scores[0].score > 0 ? scores[0].name : '反思';
}

function getSpecificity(activity, nutrient) {
  const flags = {
    action: hasAny(activity, concreteActions),
    object: hasAny(activity, concreteObjects),
    scene: hasAny(activity, timeOrScene) || /\d+\s*(分钟|小时|次|页|题)/.test(activity),
    nutrient: Boolean(nutrient),
  };
  return Object.values(flags).filter(Boolean).length;
}

function getScore(activity, specificity) {
  if (specificity >= 3) return 2;
  if (activity.length >= 14) return 2;
  return 1;
}

function buildAnalysisFromActivities(activities, dayLabel = '今天') {
  const counts = activities.reduce((acc, item) => {
    if (item.valid) acc[item.nutrient] = (acc[item.nutrient] || 0) + item.score;
    return acc;
  }, {});

  const metrics = getMetrics(activities, counts);
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const main = sorted[0]?.[0];
  const second = sorted[1]?.[0];
  const dayWord = dayLabel === '今天' ? '今天' : '这一天';

  return {
    dayLabel,
    activities,
    counts,
    metrics,
    summary: main
      ? second
        ? `${dayWord}的时间主要长在${main}和${second}上，既有行动，也有可以被看见的结构。`
        : `${dayWord}最清楚的养分是${main}，它给这朵花留下了稳定的一笔。`
      : `${dayWord}还没有足够清楚的记录，先从一件具体的小事开始。`,
    suggestion: counts.休息
      ? '明天可以继续保持这种节奏，让学习、行动和恢复都有位置。'
      : '明天可以给休息留一个更完整的位置，让花开得更舒展一点。',
  };
}

function analyzeText(text, dayLabel = '今天') {
  const activities = splitActivities(text).map((activity) => {
    const nutrient = detectNutrient(activity);
    const specificity = getSpecificity(activity, nutrient);
    const valid = specificity >= 2 || (nutrient && activity.length >= 6);
    return {
      text: activity,
      nutrient,
      specificity,
      valid,
      score: valid ? getScore(activity, specificity) : 0,
      reason: nutrientMeta[nutrient].reason,
      part: nutrientMeta[nutrient].part,
    };
  });

  return buildAnalysisFromActivities(activities, dayLabel);
}

function isKnownNutrient(name) {
  return Object.prototype.hasOwnProperty.call(nutrientMeta, name);
}

function clampNumber(value, min, max, fallback) {
  const number = Number(value);
  if (!Number.isFinite(number)) return fallback;
  return Math.min(max, Math.max(min, number));
}

function normalizeRemoteAnalysis(payload, fallbackAnalysis, dayLabel) {
  const data = payload?.analysis || payload?.data || payload;
  const remoteActivities = Array.isArray(data?.activities) ? data.activities : [];

  if (!remoteActivities.length) {
    return fallbackAnalysis;
  }

  const activities = remoteActivities
    .map((remoteItem, index) => {
      const fallbackItem = fallbackAnalysis.activities[index] || {};
      const text =
        typeof remoteItem?.text === 'string' && remoteItem.text.trim()
          ? remoteItem.text.trim()
          : fallbackItem.text || '';

      if (!text) return null;

      const nutrient = isKnownNutrient(remoteItem?.nutrient)
        ? remoteItem.nutrient
        : isKnownNutrient(fallbackItem.nutrient)
          ? fallbackItem.nutrient
          : detectNutrient(text);
      const specificity = clampNumber(
        remoteItem?.specificity,
        1,
        4,
        fallbackItem.specificity || getSpecificity(text, nutrient),
      );
      const valid =
        typeof remoteItem?.valid === 'boolean'
          ? remoteItem.valid
          : (fallbackItem.valid ?? (specificity >= 2 || text.length >= 6));
      const score = valid
        ? clampNumber(remoteItem?.score, 1, 3, fallbackItem.score || getScore(text, specificity))
        : 0;

      return {
        text,
        nutrient,
        specificity,
        valid,
        score,
        reason: nutrientMeta[nutrient].reason,
        part: nutrientMeta[nutrient].part,
      };
    })
    .filter(Boolean);

  if (!activities.length) {
    return fallbackAnalysis;
  }

  const analysis = buildAnalysisFromActivities(activities, dayLabel);
  return {
    ...analysis,
    summary: typeof data?.summary === 'string' && data.summary.trim() ? data.summary.trim() : analysis.summary,
    suggestion:
      typeof data?.suggestion === 'string' && data.suggestion.trim() ? data.suggestion.trim() : analysis.suggestion,
  };
}

async function analyzeEntry(entry, dayLabel = '今天') {
  const localAnalysis = analyzeText(entry, dayLabel);

  if (!analyzerRuntime.endpointConfigured) {
    return {
      analysis: localAnalysis,
      status: {
        state: 'local',
        title: '本地规则分析',
        text: '当前没有启用后端 AI 通道，系统使用本地规则完成养分分析。',
      },
    };
  }

  try {
    const result = await requestRemoteAnalysis({
      entry,
      dayLabel,
      nutrients: Object.keys(nutrientMeta),
      localDraft: localAnalysis,
    });
    const remoteAnalysis = normalizeRemoteAnalysis(result.payload, localAnalysis, dayLabel);

    return {
      analysis: remoteAnalysis,
      status: {
        state: 'remote',
        title: 'AI 模型分析',
        text: `${result.provider || analyzerRuntime.provider}${result.model || analyzerRuntime.model ? ` · ${result.model || analyzerRuntime.model}` : ''} 已返回养分判断。`,
      },
    };
  } catch (error) {
    return {
      analysis: localAnalysis,
      status: {
        state: 'fallback',
        title: '已使用本地兜底',
        text:
          error.code === 'AI_NOT_CONFIGURED'
            ? '后端 AI 通道已准备好；拿到 API 后填写密钥即可启用真实模型。'
            : 'AI 接口暂时不可用，系统已自动用本地规则完成分析。',
        detail: error.message,
      },
    };
  }
}

function getMetrics(activities, counts) {
  const validActivities = activities.filter((item) => item.valid);
  const validActivityCount = validActivities.length;
  const nutrientDiversity = Object.keys(counts).length;
  const specificActivityCount = validActivities.filter((item) => item.specificity >= 3).length;
  const hasReflectionOrRest = Boolean(counts.反思 || counts.休息);
  const hasServiceCreateOrCompanion = Boolean(counts.服务 || counts.创造 || counts.陪伴);
  const stage = getStage({
    validActivityCount,
    nutrientDiversity,
    specificActivityCount,
    hasReflectionOrRest,
    hasServiceCreateOrCompanion,
  });

  return {
    validActivityCount,
    nutrientDiversity,
    specificActivityCount,
    hasReflectionOrRest,
    hasServiceCreateOrCompanion,
    stage,
    stageName: stageMeta[stage].name,
  };
}

function getStage(metrics) {
  if (metrics.validActivityCount === 0) return 0;
  if (metrics.validActivityCount >= 4 && metrics.nutrientDiversity >= 3) return 4;
  if (metrics.validActivityCount >= 3 && metrics.hasReflectionOrRest) return 4;
  if (metrics.validActivityCount >= 3 && metrics.hasServiceCreateOrCompanion) return 4;
  if (metrics.validActivityCount >= 3 && metrics.nutrientDiversity >= 2 && metrics.specificActivityCount >= 1) return 3;
  if (metrics.validActivityCount >= 2 || metrics.nutrientDiversity >= 2) return 2;
  return 1;
}

function deriveGarden(analysis) {
  const top = Object.entries(analysis.counts)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name);

  return {
    stage: analysis.metrics.stage,
    top,
    counts: analysis.counts,
    total: Object.values(analysis.counts).reduce((sum, value) => sum + value, 0),
    diversity: analysis.metrics.nutrientDiversity,
    validActivityCount: analysis.metrics.validActivityCount,
    specificActivityCount: analysis.metrics.specificActivityCount,
  };
}

function useGardenState(analysis) {
  return useMemo(() => deriveGarden(analysis), [analysis]);
}

function toDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getTodayKey() {
  return toDateKey(new Date());
}

function dateFromKey(dateKey) {
  return new Date(`${dateKey}T00:00:00`);
}

function addDays(dateKey, offset) {
  const date = dateFromKey(dateKey);
  date.setDate(date.getDate() + offset);
  return toDateKey(date);
}

function formatRecordLabel(dateKey, todayKey) {
  if (dateKey === todayKey) return '今天';
  const labels = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return labels[dateFromKey(dateKey).getDay()];
}

function formatFullDate(dateKey, todayKey) {
  const date = dateFromKey(dateKey);
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const label = formatRecordLabel(dateKey, todayKey);
  return `${month}月${day}日 · ${label}`;
}

function formatMonthTitle(dateKey) {
  const date = dateFromKey(dateKey);
  return `${date.getFullYear()}年${date.getMonth() + 1}月`;
}

function getMonthKey(dateKey) {
  const date = dateFromKey(dateKey);
  return toDateKey(new Date(date.getFullYear(), date.getMonth(), 1));
}

function addMonths(dateKey, offset) {
  const date = dateFromKey(dateKey);
  return toDateKey(new Date(date.getFullYear(), date.getMonth() + offset, 1));
}

function getStableHash(value) {
  return Array.from(String(value)).reduce((hash, char) => {
    return (hash * 31 + char.charCodeAt(0)) >>> 0;
  }, 2166136261);
}

function buildRecordFromAnalysis(dateKey, entry, analysis, todayKey, updatedAt = new Date().toISOString(), entryItems) {
  const normalizedItems = normalizeEntryItems(entry, entryItems);
  const normalizedEntry = entryFromItems(normalizedItems);

  return {
    dateKey,
    day: formatRecordLabel(dateKey, todayKey),
    entry: normalizedEntry,
    entryItems: normalizedItems,
    analysis,
    garden: deriveGarden(analysis),
    updatedAt,
  };
}

function buildRecordFromEntry(dateKey, entry, todayKey, updatedAt, entryItems) {
  const dayLabel = formatRecordLabel(dateKey, todayKey);
  const normalizedItems = normalizeEntryItems(entry, entryItems);
  const normalizedEntry = entryFromItems(normalizedItems);
  const analysis = analyzeText(normalizedEntry, dayLabel);
  return buildRecordFromAnalysis(dateKey, normalizedEntry, analysis, todayKey, updatedAt, normalizedItems);
}

function sortRecords(records) {
  return [...records].sort((a, b) => a.dateKey.localeCompare(b.dateKey));
}

function upsertRecord(records, record) {
  const next = records.filter((item) => item.dateKey !== record.dateKey);
  return sortRecords([...next, record]);
}

function getRecordForDate(records, dateKey, todayKey) {
  return records.find((record) => record.dateKey === dateKey) || buildRecordFromEntry(dateKey, '', todayKey);
}

function createSeedRecords(todayKey) {
  return seedDemoRecords.map((record) => {
    const dateKey = addDays(todayKey, record.offset);
    return buildRecordFromEntry(dateKey, record.entry, todayKey);
  });
}

function getHistoricalDemoStartKey(todayKey) {
  const today = dateFromKey(todayKey);
  return toDateKey(new Date(today.getFullYear(), 0, 2));
}

function pickDemoEntry(dateKey) {
  const hash = getStableHash(dateKey);
  if (hash % 100 < 42) {
    return historicalDemoEntries.bloom[hash % historicalDemoEntries.bloom.length];
  }
  if (hash % 100 < 77) {
    return historicalDemoEntries.steady[hash % historicalDemoEntries.steady.length];
  }
  return historicalDemoEntries.quiet[hash % historicalDemoEntries.quiet.length];
}

function shouldCreateHistoricalDemoRecord(dateKey, todayKey) {
  if (dateKey >= todayKey) return false;
  const daysFromToday = Math.round((dateFromKey(todayKey) - dateFromKey(dateKey)) / 86400000);
  if (daysFromToday <= 14) return true;
  return getStableHash(`${dateKey}-record`) % 100 < 68;
}

function createHistoricalDemoRecords(todayKey) {
  const records = [];
  let cursor = getHistoricalDemoStartKey(todayKey);
  while (cursor < todayKey) {
    if (shouldCreateHistoricalDemoRecord(cursor, todayKey)) {
      const minute = String(10 + (getStableHash(`${cursor}-time`) % 45)).padStart(2, '0');
      records.push(buildRecordFromEntry(cursor, pickDemoEntry(cursor), todayKey, `${cursor}T20:${minute}:00+08:00`));
    }
    cursor = addDays(cursor, 1);
  }
  return records;
}

function mergeDemoRecords(records, todayKey) {
  const merged = new Map();
  [...createHistoricalDemoRecords(todayKey), ...createSeedRecords(todayKey), ...records].forEach((record) => {
    merged.set(record.dateKey, record);
  });
  return sortRecords([...merged.values()]);
}

function normalizeStoredRecords(value, todayKey) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((record) => record && record.dateKey && (typeof record.entry === 'string' || Array.isArray(record.entryItems)))
    .map((record) => {
      const entryItems = normalizeEntryItems(record.entry || '', record.entryItems);
      const entry = entryFromItems(entryItems);
      if (record.analysis?.activities?.length) {
        const dayLabel = formatRecordLabel(record.dateKey, todayKey);
        const activities = record.analysis.activities
          .map((item) => {
            const nutrient = isKnownNutrient(item.nutrient) ? item.nutrient : detectNutrient(item.text || '');
            const text = typeof item.text === 'string' ? item.text : '';
            if (!text) return null;
            return {
              text,
              nutrient,
              specificity: clampNumber(item.specificity, 1, 4, getSpecificity(text, nutrient)),
              valid: typeof item.valid === 'boolean' ? item.valid : true,
              score: clampNumber(item.score, 0, 3, 1),
              reason: nutrientMeta[nutrient].reason,
              part: nutrientMeta[nutrient].part,
            };
          })
          .filter(Boolean);
        const analysis = buildAnalysisFromActivities(activities, dayLabel);
        const preservedAnalysis = {
          ...analysis,
          summary:
            typeof record.analysis.summary === 'string' && record.analysis.summary.trim()
              ? record.analysis.summary.trim()
              : analysis.summary,
          suggestion:
            typeof record.analysis.suggestion === 'string' && record.analysis.suggestion.trim()
              ? record.analysis.suggestion.trim()
              : analysis.suggestion,
        };
        return buildRecordFromAnalysis(record.dateKey, entry, preservedAnalysis, todayKey, record.updatedAt, entryItems);
      }
      return buildRecordFromEntry(record.dateKey, entry, todayKey, record.updatedAt, entryItems);
    });
}

function loadStoredRecords(todayKey) {
  try {
    const raw = window.localStorage.getItem(RECORDS_STORAGE_KEY);
    if (!raw) return mergeDemoRecords([], todayKey);
    const parsed = JSON.parse(raw);
    const records = normalizeStoredRecords(parsed, todayKey);
    return mergeDemoRecords(records.length ? records : [], todayKey);
  } catch {
    return mergeDemoRecords([], todayKey);
  }
}

function getRecentRecordViews(records, todayKey, count = 7) {
  const byDate = new Map(records.map((record) => [record.dateKey, record]));
  return Array.from({ length: count }, (_, index) => {
    const dateKey = addDays(todayKey, index - count + 1);
    return byDate.get(dateKey) || buildRecordFromEntry(dateKey, '', todayKey);
  });
}

function getMonthRecordViews(records, monthKey, todayKey) {
  const byDate = new Map(records.map((record) => [record.dateKey, record]));
  const monthDate = dateFromKey(monthKey);
  const firstDay = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
  const gridStart = new Date(firstDay);
  gridStart.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);
    const dateKey = toDateKey(date);
    const record = byDate.get(dateKey) || buildRecordFromEntry(dateKey, '', todayKey);
    return {
      ...record,
      dayNumber: date.getDate(),
      inMonth: date.getMonth() === monthDate.getMonth(),
      isToday: dateKey === todayKey,
      hasRecord: Boolean(record.entry.trim()),
    };
  });
}

function getWeekCounts(records) {
  return records.reduce((acc, record) => {
    Object.entries(record.analysis.counts).forEach(([name, value]) => {
      acc[name] = (acc[name] || 0) + value;
    });
    return acc;
  }, {});
}

function getLeastPresentNutrient(counts) {
  return Object.keys(nutrientMeta)
    .map((name) => [name, counts[name] || 0])
    .sort((a, b) => a[1] - b[1])[0]?.[0];
}

const BLOOM_ASSET_COUNT = 20;

function getBloomAssetPath(record) {
  const topNutrient = record.garden.top[0] || '反思';
  const index = (getStableHash(`${record.dateKey}-${topNutrient}`) % BLOOM_ASSET_COUNT) + 1;
  return `/generated/bloom-flowers/processed/bloom-${String(index).padStart(2, '0')}.png`;
}

function getBloomPlacement(dateKey, index, total) {
  const hash = getStableHash(`${dateKey}-bloom-position`);
  const rows = total <= 5 ? 1 : Math.min(4, Math.ceil(total / 5));
  const row = index % rows;
  const col = Math.floor(index / rows);
  const cols = Math.max(1, Math.ceil(total / rows));
  const x = 9 + ((col + 0.5) / cols) * 82 + ((hash % 9) - 4) * 0.6;
  const y = 7 + row * 38 + (Math.floor(hash / 13) % 10);
  const scale = 0.76 + (hash % 31) / 100;
  const rotate = -7 + (hash % 15);
  return {
    x: Math.max(7, Math.min(93, x)),
    y,
    scale,
    rotate,
    z: 20 + row * 5 + index,
  };
}

function getBloomRecords(records, todayKey) {
  return records
    .filter((record) => record.entry.trim() && record.garden.stage >= 4)
    .map((record) => {
      const nutrients = record.garden.top.length ? record.garden.top : ['反思'];
      return {
        ...record,
        src: getBloomAssetPath(record),
        nutrients,
        mainNutrient: nutrients[0],
        dateLabel: formatFullDate(record.dateKey, todayKey),
        monthKey: getMonthKey(record.dateKey),
        preview: record.entry.length > 42 ? `${record.entry.slice(0, 42)}…` : record.entry,
      };
    })
    .sort((a, b) => b.dateKey.localeCompare(a.dateKey));
}

function groupBloomsByMonth(blooms) {
  const grouped = new Map();
  blooms.forEach((bloom) => {
    if (!grouped.has(bloom.monthKey)) {
      grouped.set(bloom.monthKey, []);
    }
    grouped.get(bloom.monthKey).push(bloom);
  });
  return [...grouped.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([monthKey, monthBlooms]) => ({
      monthKey,
      title: formatMonthTitle(monthKey),
      blooms: monthBlooms.sort((a, b) => a.dateKey.localeCompare(b.dateKey)),
    }));
}

function getBloomNutrientTotals(blooms) {
  return blooms.reduce((acc, bloom) => {
    bloom.nutrients.forEach((nutrient) => {
      acc[nutrient] = (acc[nutrient] || 0) + 1;
    });
    return acc;
  }, {});
}

function getFlowerBedHeight(count) {
  return Math.min(330, Math.max(190, 150 + Math.ceil(count / 4) * 38));
}

function serializeRecords(records) {
  return records.map((record) => ({
    dateKey: record.dateKey,
    entry: record.entry,
    entryItems: getRecordEntryItems(record),
    analysis: record.analysis,
    garden: record.garden,
    updatedAt: record.updatedAt,
  }));
}

function getInitialAppData() {
  const todayKey = getTodayKey();
  const loadedRecords = loadStoredRecords(todayKey);
  const todayRecord = loadedRecords.find((record) => record.dateKey === todayKey);
  const legacyEntry = window.localStorage.getItem(LEGACY_ENTRY_STORAGE_KEY);
  const entry = legacyEntry && legacyEntry !== todayRecord?.entry ? legacyEntry : '';
  const seedEntry = todayRecord?.entry || sampleText;
  const analysis = todayRecord?.analysis || analyzeText(seedEntry, '今天');
  const records = todayRecord
    ? loadedRecords
    : upsertRecord(loadedRecords, buildRecordFromAnalysis(todayKey, seedEntry, analysis, todayKey));

  return {
    todayKey,
    entry,
    analysis,
    records,
  };
}

function App() {
  const [initialData] = useState(() => getInitialAppData());
  const todayKey = initialData.todayKey;
  const [activeView, setActiveView] = useState('today');
  const [launchVisible, setLaunchVisible] = useState(true);
  const [launchLeaving, setLaunchLeaving] = useState(false);
  const [entry, setEntry] = useState(initialData.entry);
  const [analysis, setAnalysis] = useState(initialData.analysis);
  const [records, setRecords] = useState(initialData.records);
  const [selectedDateKey, setSelectedDateKey] = useState(todayKey);
  const [calendarMonthKey, setCalendarMonthKey] = useState(getMonthKey(todayKey));
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisStatus, setAnalysisStatus] = useState(() => ({
    state: analyzerRuntime.endpointConfigured ? 'ready' : 'local',
    title: analyzerRuntime.endpointConfigured ? 'AI 分析通道已接入' : '本地规则分析',
    text: analyzerRuntime.endpointConfigured
      ? '生成时会优先请求后端代理；未配置 API 或请求失败时自动回到本地规则。'
      : '当前使用本地规则完成养分分析。',
  }));
  const selectedDay = formatRecordLabel(selectedDateKey, todayKey);
  const selectedFullDate = formatFullDate(selectedDateKey, todayKey);
  const selectedRecord = useMemo(
    () => getRecordForDate(records, selectedDateKey, todayKey),
    [records, selectedDateKey, todayKey],
  );
  const selectedEntryItems = useMemo(() => getRecordEntryItems(selectedRecord), [selectedRecord]);
  const garden = useGardenState(analysis);

  useEffect(() => {
    window.localStorage.setItem(LEGACY_ENTRY_STORAGE_KEY, entry);
  }, [entry]);

  useEffect(() => {
    window.localStorage.setItem(RECORDS_STORAGE_KEY, JSON.stringify(serializeRecords(records)));
  }, [records]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (getTodayKey() !== todayKey) {
        window.location.reload();
      }
    }, 60000);
    return () => window.clearInterval(timer);
  }, [todayKey]);

  useEffect(() => {
    document.querySelector('.screen')?.scrollTo({ top: 0 });
  }, [activeView, selectedDateKey]);

  useEffect(() => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const holdDuration = reduceMotion ? 450 : 1100;
    const leaveDuration = reduceMotion ? 0 : 360;
    const holdTimer = window.setTimeout(() => setLaunchLeaving(true), holdDuration);
    const hideTimer = window.setTimeout(() => setLaunchVisible(false), holdDuration + leaveDuration);

    return () => {
      window.clearTimeout(holdTimer);
      window.clearTimeout(hideTimer);
    };
  }, []);

  const openRecordForDate = (dateKey) => {
    const record = getRecordForDate(records, dateKey, todayKey);
    setSelectedDateKey(dateKey);
    setCalendarMonthKey(getMonthKey(dateKey));
    setEntry('');
    setAnalysis(record.analysis);
    setActiveView('record');
  };

  const openDate = (dateKey) => {
    const record = getRecordForDate(records, dateKey, todayKey);
    setSelectedDateKey(dateKey);
    setCalendarMonthKey(getMonthKey(dateKey));
    setEntry('');
    setAnalysis(record.analysis);
    setActiveView(record.entry.trim() ? 'analysis' : 'record');
  };

  const openCalendar = (monthKey = calendarMonthKey) => {
    setCalendarMonthKey(monthKey);
    setActiveView('calendar');
  };

  const saveRecordItems = (dateKey, nextItems) => {
    const nextEntry = entryFromItems(nextItems);
    const nextRecord = buildRecordFromEntry(dateKey, nextEntry, todayKey, new Date().toISOString(), nextItems);
    setRecords((current) => upsertRecord(current, nextRecord));
    if (dateKey === selectedDateKey) {
      setAnalysis(nextRecord.analysis);
    }
  };

  const handleUpdateEntryItem = (index, value) => {
    const nextItems = [...selectedEntryItems];
    const cleanValue = value.trim();
    if (cleanValue) {
      nextItems[index] = cleanValue;
    } else {
      nextItems.splice(index, 1);
    }
    saveRecordItems(selectedDateKey, nextItems);
  };

  const handleDeleteEntryItem = (index) => {
    const nextItems = selectedEntryItems.filter((_, itemIndex) => itemIndex !== index);
    saveRecordItems(selectedDateKey, nextItems);
  };

  const handleAnalyze = async () => {
    const analysisDateKey = selectedDateKey;
    const dayLabel = formatRecordLabel(analysisDateKey, todayKey);
    const existingRecord = getRecordForDate(records, analysisDateKey, todayKey);
    const existingItems = getRecordEntryItems(existingRecord);
    const draftItems = normalizeEntryItems(entry);
    const nextItems = [...existingItems, ...draftItems];
    const nextEntry = entryFromItems(nextItems);

    if (!nextItems.length) {
      setAnalysisStatus({
        state: 'local',
        title: '先写下一条记录',
        text: '写下一件真实发生的小事后，再生成养分分析。',
      });
      setActiveView('record');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisStatus({
      state: 'thinking',
      title: analyzerRuntime.endpointConfigured ? '正在请求 AI' : '正在整理养分',
      text: analyzerRuntime.endpointConfigured
        ? '系统正在通过后端代理读取记录；若尚未配置 API，会自动使用本地兜底。'
        : '当前使用本地规则模拟 AI 养分分析。',
    });

    try {
      const result = await analyzeEntry(nextEntry, dayLabel);
      setAnalysis(result.analysis);
      setAnalysisStatus(result.status);
      setRecords((current) => upsertRecord(current, buildRecordFromAnalysis(analysisDateKey, nextEntry, result.analysis, todayKey, undefined, nextItems)));
      setEntry('');
      setSelectedDateKey(analysisDateKey);
      setActiveView('analysis');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSelectGardenDay = (day) => {
    openDate(day.dateKey);
  };

  const context = {
    activeView,
    setActiveView,
    entry,
    setEntry,
    analysis,
    setAnalysis,
    records,
    setRecords,
    selectedEntryItems,
    handleUpdateEntryItem,
    handleDeleteEntryItem,
    garden,
    todayKey,
    selectedDateKey,
    selectedDay,
    selectedFullDate,
    calendarMonthKey,
    setCalendarMonthKey,
    openCalendar,
    openDate,
    openRecordForDate,
    isAnalyzing,
    analysisStatus,
    handleAnalyze,
    handleSelectGardenDay,
  };

  return (
    <main className="app-shell">
      <section className="phone-frame" aria-label="时间花园应用预览">
        <StatusBar />
        <div className="screen">
          {activeView === 'today' && <TodayView {...context} />}
          {activeView === 'record' && <RecordView {...context} />}
          {activeView === 'analysis' && <AnalysisView {...context} />}
          {activeView === 'garden' && <GardenView {...context} />}
          {activeView === 'calendar' && <CalendarView {...context} />}
          {activeView === 'report' && <ReportView {...context} />}
        </div>
        <BottomNav activeView={activeView} setActiveView={setActiveView} openRecordForDate={openRecordForDate} todayKey={todayKey} />
        {launchVisible && <LaunchScreen leaving={launchLeaving} />}
      </section>
    </main>
  );
}

function LaunchScreen({ leaving }) {
  return (
    <div className={`launch-screen ${leaving ? 'is-leaving' : ''}`} role="status" aria-live="polite">
      <div className="launch-icon-shell" aria-hidden="true">
        <img src="/app-icons/time-garden-icon.svg" alt="" />
      </div>
      <div className="launch-copy">
        <span>小楚正在整理今日花园</span>
        <strong>时间花园</strong>
        <p>把一天里的小事，整理成看得见的成长养分。</p>
      </div>
      <div className="launch-dots" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <header className="status-bar" aria-hidden="true">
      <span className="status-time">9:41</span>
      <span className="dynamic-island" />
      <span className="status-system-icons">
        <span className="cellular-icon">
          <i />
          <i />
          <i />
          <i />
        </span>
        <span className="wifi-icon">
          <i />
        </span>
        <span className="battery-icon">
          <i />
        </span>
      </span>
    </header>
  );
}

function PageHeader({ label, title, text, action, quiet = false }) {
  return (
    <div className={`page-header ${quiet ? 'quiet' : ''}`}>
      <div>
        <p className="header-label">{label}</p>
        <h1>{title}</h1>
        {text && <p className="header-copy">{text}</p>}
      </div>
      {action}
    </div>
  );
}

function TodayView({ analysis, garden, openCalendar, openRecordForDate, todayKey }) {
  const isBlooming = garden.stage >= 4;
  const topNutrientsText = garden.top.length ? garden.top.slice(0, 2).join('和') : '多类养分';
  const topText = isBlooming
    ? `今天已开花，主要长在${topNutrientsText}之间。`
    : garden.top.length
      ? `继续补一点${garden.top[0]}之外的养分，花会更完整。`
      : stageMeta[garden.stage].text;
  const statusLabel = isBlooming ? '今日已开花' : '继续生长中';
  const statusValue = isBlooming ? `${garden.diversity}类养分` : `${Math.min(garden.validActivityCount, 4)}/4记录`;

  return (
    <div className="view today-view">
      <PageHeader
        label={
          <span className="brand-label">
            <Sprout size={15} />
            时间花园
          </span>
        }
        title="今日花园"
        text="把一天里的小事，整理成看得见的成长养分。"
        action={
          <button className="ghost-icon-button calendar-trigger" type="button" aria-label="打开日期选择" onClick={() => openCalendar(getMonthKey(todayKey))}>
            <CalendarDays size={18} />
          </button>
        }
        quiet
      />

      <section className="hero-botanical">
        <img className="hero-flower-asset" src="/generated/hero-flower-chatgpt.png" alt="今日时间花" />
        <NutrientOrbit counts={analysis.counts} />
      </section>

      <section className={`today-note ${isBlooming ? 'is-blooming' : ''}`}>
        <div>
          <small>{statusLabel}</small>
          <span>{topText}</span>
        </div>
        <b>{statusValue}</b>
      </section>

      <button className="primary-button wide hero-action" type="button" onClick={() => openRecordForDate(todayKey)}>
        <Leaf size={20} />
        记录今天
      </button>
    </div>
  );
}

function BotanicalFlower({ garden, stage: stageOverride, nutrients, size = 'hero' }) {
  const id = useId().replace(/:/g, '');
  const stage = stageOverride ?? garden?.stage ?? 0;
  const top = nutrients ?? garden?.top ?? [];
  const counts = garden?.counts ?? {};
  const has = (name) => Boolean(counts[name] || top.includes(name));
  const main = top[0] || '学习';
  const petalCount = stage >= 4 ? (has('创造') ? 20 : 18) : 0;
  const leafTone = has('服务') ? 'service' : has('运动') ? 'move' : 'learn';

  return (
    <svg
      className={`botanical-flower botanical-${size} botanical-stage-${stage} tone-${leafTone}`}
      viewBox="0 0 300 420"
      role={size === 'hero' ? 'img' : undefined}
      aria-label={size === 'hero' ? `${stageMeta[stage].name}阶段的时间花` : undefined}
      aria-hidden={size === 'mini' ? 'true' : undefined}
    >
      <defs>
        <radialGradient id={`bloomCenter-${id}`} cx="50%" cy="45%" r="60%">
          <stop offset="0%" stopColor="oklch(0.94 0.10 86)" />
          <stop offset="100%" stopColor="oklch(0.68 0.11 76)" />
        </radialGradient>
        <linearGradient id={`petalWash-${id}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={main === '创造' ? 'oklch(0.98 0.024 65)' : 'oklch(0.99 0.012 88)'} />
          <stop offset="100%" stopColor={main === '学习' ? 'oklch(0.93 0.025 228)' : 'oklch(0.94 0.024 130)'} />
        </linearGradient>
        <filter id={`botanicalShadow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="9" floodColor="oklch(0.20 0.04 240)" floodOpacity="0.10" />
        </filter>
      </defs>

      <path className="botanical-orbit orbit-a" d="M51 156 C 92 70, 209 68, 252 156" />
      <path className="botanical-orbit orbit-b" d="M45 275 C 94 350, 212 350, 257 275" />
      <path className="botanical-orbit orbit-c" d="M72 221 C 104 171, 198 170, 230 222" />
      <g className="botanical-orbit-dots">
        <circle cx="75" cy="137" r="3.4" />
        <circle cx="229" cy="151" r="2.8" />
        <circle cx="67" cy="293" r="2.7" />
        <circle cx="233" cy="296" r="3.1" />
        <circle cx="151" cy="385" r="3.2" />
      </g>
      <path className="botanical-soil-line" d="M43 354 C 88 337, 211 337, 258 354" />
      <ellipse className="botanical-soil" cx="150" cy="356" rx="93" ry="18" />

      {stage === 0 && (
        <g className="botanical-empty">
          <path d="M92 344 C 120 337, 183 337, 210 344" />
          <circle cx="108" cy="340" r="3" />
          <circle cx="194" cy="340" r="2.4" />
        </g>
      )}

      {stage === 1 && (
        <g className="botanical-seed-group">
          <ellipse className="botanical-seed" cx="150" cy="338" rx="14" ry="9" transform="rotate(-18 150 338)" />
          <path className="botanical-seed-line" d="M143 337 C 149 331, 154 331, 158 338" />
        </g>
      )}

      {stage >= 2 && (
        <g className="botanical-root-group">
          <path className="botanical-root main" d="M150 345 C 147 366, 144 383, 135 407" />
          <path className="botanical-root" d="M149 350 C 128 368, 98 376, 64 371" />
          <path className="botanical-root" d="M151 350 C 173 370, 205 376, 238 369" />
          <path className="botanical-root fine" d="M132 367 C 119 373, 104 389, 93 404" />
          <path className="botanical-root fine" d="M172 366 C 188 377, 203 391, 215 409" />
          <path className="botanical-root hair" d="M119 373 C 110 371, 101 374, 94 382" />
          <path className="botanical-root hair" d="M192 374 C 203 372, 215 375, 225 384" />
          <path className="botanical-root hair" d="M138 383 C 130 391, 126 398, 126 410" />
          <path className="botanical-root hair" d="M126 374 C 116 384, 107 394, 99 411" />
          <path className="botanical-root hair" d="M178 374 C 188 386, 195 399, 200 414" />
          <path className="botanical-root hair pale" d="M151 353 C 150 371, 154 389, 163 409" />
          <path className="botanical-root hair pale" d="M143 360 C 131 370, 118 374, 103 372" />
          <path className="botanical-root hair pale" d="M158 360 C 174 370, 192 374, 212 370" />
        </g>
      )}

      {stage >= 2 && (
        <g className="botanical-sprout-group">
          <path className="botanical-stem" d={`M150 343 C 146 284, 154 217, 150 ${stage >= 4 ? 120 : stage >= 3 ? 190 : 260}`} />
          <path className="botanical-leaf left small" d="M145 267 C 119 247, 97 251, 86 270 C 111 281, 134 278, 145 267" />
          <path className="botanical-vein small-leaf" d="M88 269 C 108 267, 128 266, 145 267" />
          <path className="botanical-vein fine small-leaf" d="M111 267 C 104 260, 98 256, 91 255" />
        </g>
      )}

      {stage >= 3 && (
        <g className="botanical-leaf-group">
          <path className="botanical-leaf left large" d="M143 233 C 104 205, 72 214, 58 244 C 96 260, 128 254, 143 233" />
          <path className="botanical-leaf right large" d="M156 221 C 199 188, 236 198, 249 232 C 209 247, 174 241, 156 221" />
          <path className="botanical-leaf left low" d="M144 287 C 111 274, 78 285, 62 316 C 100 322, 128 311, 144 287" />
          <path className="botanical-leaf right low" d="M155 286 C 190 271, 222 283, 238 313 C 202 321, 172 310, 155 286" />
          <path className="botanical-vein" d="M72 242 C 97 237, 119 234, 143 233" />
          <path className="botanical-vein" d="M158 220 C 185 219, 220 222, 247 231" />
          <path className="botanical-vein" d="M65 314 C 92 304, 119 295, 144 287" />
          <path className="botanical-vein" d="M157 286 C 184 295, 211 303, 236 313" />
          <path className="botanical-vein fine" d="M104 238 C 96 232, 88 228, 78 226" />
          <path className="botanical-vein fine" d="M116 235 C 109 245, 101 250, 91 252" />
          <path className="botanical-vein fine" d="M189 222 C 197 215, 209 210, 223 208" />
          <path className="botanical-vein fine" d="M199 224 C 207 232, 218 236, 231 238" />
          <path className="botanical-vein fine" d="M92 306 C 85 300, 78 297, 69 296" />
          <path className="botanical-vein fine" d="M110 299 C 103 311, 94 316, 84 319" />
          <path className="botanical-vein fine" d="M190 298 C 198 307, 207 312, 220 315" />
          <path className="botanical-vein fine" d="M204 303 C 213 297, 222 294, 231 294" />
          <path className="botanical-bud-stem" d="M155 192 C 185 166, 204 151, 213 126" />
          <ellipse className="botanical-bud" cx="216" cy="119" rx="12" ry="17" transform="rotate(27 216 119)" />
          <path className="botanical-bud-line" d="M210 111 C 216 116, 219 124, 219 134" />
        </g>
      )}

      {stage >= 4 && (
        <g className="botanical-bloom-group" transform="translate(150 96)" filter={`url(#botanicalShadow-${id})`}>
          {Array.from({ length: petalCount }).map((_, index) => {
            const angle = (360 / petalCount) * index + 360 / petalCount / 2;
            return (
              <g className="botanical-back-petal" key={`back-${angle}`} transform={`rotate(${angle})`}>
                <path
                  className="botanical-petal back"
                  d="M0 -76 C -16 -66, -22 -42, -15 -20 C -10 -6, -4 -1, 0 0 C 5 -1, 12 -6, 16 -21 C 23 -43, 16 -66, 0 -76Z"
                  fill={`url(#petalWash-${id})`}
                />
              </g>
            );
          })}
          {Array.from({ length: petalCount }).map((_, index) => {
            const angle = (360 / petalCount) * index;
            return (
              <g key={angle} transform={`rotate(${angle})`}>
                <path
                  className="botanical-petal front"
                  d="M0 -86 C -12 -76, -17 -48, -12 -22 C -8 -7, -3 -1, 0 0 C 4 -1, 10 -8, 13 -23 C 18 -49, 12 -76, 0 -86Z"
                  fill={`url(#petalWash-${id})`}
                />
                <path className="botanical-petal-line" d="M0 -80 C -3 -56, -3 -27, 0 -5" />
                <path className="botanical-petal-line fine" d="M-7 -64 C -10 -45, -8 -24, -3 -7" />
                <path className="botanical-petal-line fine" d="M7 -64 C 10 -45, 8 -24, 3 -7" />
              </g>
            );
          })}
          <circle className="botanical-center outer" r="20" fill={`url(#bloomCenter-${id})`} />
          <circle className="botanical-center inner" r="11" />
          {Array.from({ length: 18 }).map((_, index) => {
            const angle = (Math.PI * 2 * index) / 18;
            return (
              <g className="botanical-stamen" key={index}>
                <path d={`M${Math.cos(angle) * 8} ${Math.sin(angle) * 8} L${Math.cos(angle) * 23} ${Math.sin(angle) * 23}`} />
                <circle cx={Math.cos(angle) * 25} cy={Math.sin(angle) * 25} r="1.9" />
              </g>
            );
          })}
        </g>
      )}

      {has('反思') && stage >= 2 && (
        <g className="botanical-dew">
          <circle cx="91" cy="165" r="3.5" />
          <circle cx="223" cy="255" r="3" />
          <circle cx="114" cy="311" r="2.8" />
        </g>
      )}
      {has('休息') && <path className="botanical-rest-arc" d="M82 382 C 122 402, 181 402, 220 382" />}
    </svg>
  );
}

function NutrientOrbit({ counts }) {
  const displayEntries = ['学习', '服务', '创造', '陪伴', '休息', '反思', '运动'].map((name) => ({
    name,
    value: counts[name] || 0,
  }));

  return (
    <div className="nutrient-orbit" aria-label="今日主要养分">
      {displayEntries.map(({ name, value }) => {
        const meta = nutrientMeta[name];
        const key = getNutrientAssetKey(name);
        return (
          <div
            className={`orbit-item orbit-${key} ${value ? '' : 'is-empty'}`}
            style={{ '--orbit-color': meta.color, '--orbit-soft': meta.soft }}
            key={name}
          >
            <img className="orbit-icon" src={`/generated/nutrient-icons/${key}.png`} alt="" aria-hidden="true" />
            <div>
              <strong>{name}</strong>
              <span>{value ? `${value} 份` : '待记录'}</span>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function LegacyTodayView({ analysis, garden, setActiveView }) {
  const topText = garden.top.length
    ? `今天的花，长在${garden.top.slice(0, 2).join('和')}之间。`
    : stageMeta[garden.stage].text;

  return (
    <div className="view today-view">
      <PageHeader label="AI 时间花园" title="今日花园" text="把一天里的小事，整理成看得见的成长养分。" />

      <section className="garden-observation">
        <FlowerGarden garden={garden} />
        <div className="garden-caption">
          <p>{topText}</p>
          <button className="primary-button" type="button" onClick={() => setActiveView('record')}>
            <NotebookPen size={18} />
            记录今天
          </button>
        </div>
      </section>

      <StageRail stage={garden.stage} />

      <section className="metrics-row" aria-label="今日生长依据">
        <MetricTile label="有效活动" value={garden.validActivityCount} />
        <MetricTile label="养分种类" value={garden.diversity} />
        <MetricTile label="具体记录" value={garden.specificActivityCount} />
      </section>

      <section className="nutrient-strip" aria-label="今日养分">
        {Object.keys(nutrientMeta).map((name) => (
          <NutrientChip key={name} name={name} value={analysis.counts[name] || 0} compact />
        ))}
      </section>
    </div>
  );
}

function AnalyzerStatus({ status, compact = false }) {
  if (!status) return null;

  return (
    <aside className={`analyzer-status ${status.state} ${compact ? 'compact' : ''}`}>
      <Sparkles size={16} />
      <div>
        <strong>{status.title}</strong>
        <p>{status.text}</p>
      </div>
    </aside>
  );
}

function RecordView({
  entry,
  setEntry,
  handleAnalyze,
  isAnalyzing,
  analysisStatus,
  selectedFullDate,
  selectedDateKey,
  todayKey,
  openCalendar,
  selectedEntryItems,
  handleUpdateEntryItem,
  handleDeleteEntryItem,
}) {
  const chips = ['复习物理错题', '整理社团通知', '跑步二十分钟', '陪家人聊天', '画画半小时', '睡前反思'];
  const isToday = selectedDateKey === todayKey;

  return (
    <div className="view">
      <PageHeader
        label={selectedFullDate}
        title={selectedDateKey === todayKey ? '记录今天' : '补记这天'}
        text="像给自己留一张小纸条就好。"
        action={
          <button className="icon-button" type="button" aria-label="重新选择日期" onClick={() => openCalendar(getMonthKey(selectedDateKey))}>
            <CalendarDays size={18} />
          </button>
        }
        quiet
      />

      <section className="record-botanical-card" aria-label="记录会转化为植物养分">
        <div className="record-plant-wrap">
          <BotanicalFlower stage={3} nutrients={['学习', '服务', '反思']} size="record" />
        </div>
        <div className="record-botanical-copy">
          <span>先写真实发生的事</span>
          <strong>小楚会把它们分成不同养分</strong>
          <p>学习长成主茎，服务长成叶片，反思会留下露珠和光点。</p>
        </div>
      </section>

      {selectedEntryItems.length ? (
        <section className="entry-items-panel" aria-label={`${isToday ? '今天' : '这一天'}已经写下的记录`}>
          <div className="entry-items-head">
            <div>
              <span>{isToday ? '今天已写下' : '这一天已写下'}</span>
              <strong>{selectedEntryItems.length} 条小事</strong>
            </div>
          </div>
          <div className="entry-item-list">
            {selectedEntryItems.map((item, index) => (
              <article className="entry-item-card" key={`entry-item-${index}`}>
                <span className="entry-item-index">{index + 1}</span>
                <textarea
                  value={item}
                  rows={1}
                  aria-label={`编辑第 ${index + 1} 条记录`}
                  onChange={(event) => handleUpdateEntryItem(index, event.target.value)}
                />
                <button className="entry-item-delete" type="button" aria-label={`删除第 ${index + 1} 条记录`} onClick={() => handleDeleteEntryItem(index)}>
                  <Trash2 size={15} />
                </button>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      <section className="entry-panel">
        <label htmlFor="day-entry">{selectedEntryItems.length ? '再补一条值得留下的时间' : '今天有哪些时间，值得被好好记下来？'}</label>
        <textarea
          id="day-entry"
          value={entry}
          onChange={(event) => setEntry(event.target.value)}
          placeholder="例如：睡前写了几句反思。"
        />
        <div className="quick-row">
          {chips.map((chip) => (
            <button
              className="quick-chip"
              key={chip}
              type="button"
              onClick={() => setEntry((current) => `${current}${current.trim() ? '，' : ''}${chip}`)}
            >
              {chip}
            </button>
          ))}
        </div>
      </section>

      <AnalyzerStatus status={analysisStatus} />

      <button className="primary-button wide hero-action" type="button" onClick={handleAnalyze} disabled={isAnalyzing}>
        {isAnalyzing ? <Sparkles size={18} /> : <WandSparkles size={18} />}
        {isAnalyzing ? '正在生成分析' : '生成养分分析'}
      </button>
    </div>
  );
}

function AnalysisView({
  analysis,
  garden,
  setActiveView,
  setAnalysis,
  setRecords,
  selectedDateKey,
  todayKey,
  selectedDay,
  selectedFullDate,
  analysisStatus,
  openCalendar,
}) {
  const handleChangeNutrient = (index, nutrient) => {
    setAnalysis((current) => {
      const activities = current.activities.map((item, itemIndex) =>
        itemIndex === index
          ? {
              ...item,
              nutrient,
              reason: nutrientMeta[nutrient].reason,
              part: nutrientMeta[nutrient].part,
            }
          : item,
      );
      const updatedAnalysis = buildAnalysisFromActivities(activities, current.dayLabel || selectedDay);
      setRecords((currentRecords) => {
        const currentRecord = currentRecords.find((record) => record.dateKey === selectedDateKey);
        const currentEntry = currentRecord?.entry || updatedAnalysis.activities.map((item) => item.text).join('，');
        const currentItems = currentRecord ? getRecordEntryItems(currentRecord) : normalizeEntryItems(currentEntry);
        return upsertRecord(
          currentRecords,
          buildRecordFromAnalysis(selectedDateKey, currentEntry, updatedAnalysis, todayKey, undefined, currentItems),
        );
      });
      return updatedAnalysis;
    });
  };

  const isToday = selectedDay === '今天';

  return (
    <div className="view analysis-view">
      <PageHeader
        label={`${selectedDay}已整理为养分`}
        title="养分分析"
        text={`已整理出 ${analysis.activities.length} 条活动，其中 ${garden.validActivityCount} 条触发了生长。`}
        action={
          <button
            className="icon-button"
            type="button"
            onClick={() => (isToday ? setActiveView('record') : openCalendar(getMonthKey(selectedDateKey)))}
            aria-label={isToday ? '继续编辑记录' : '返回成长日历'}
          >
            {isToday ? <PencilLine size={18} /> : <CalendarDays size={18} />}
          </button>
        }
      />

      <section className="analysis-overview" aria-label="养分分析总览">
        <StagePlant stage={garden.stage} size="analysis" />
        <div>
          <span>{isToday ? '今日植物结构' : `${selectedDay}植物结构`}</span>
          <strong>{analysis.metrics.stageName}</strong>
          <p>{garden.validActivityCount} 条活动、{garden.diversity} 类养分，正在合成这一朵时间花。</p>
        </div>
      </section>

      <AnalyzerStatus status={analysisStatus} compact />

      <section className="analysis-list">
        {analysis.activities.map((item, index) => (
          <ActivityCard key={`${item.text}-${index}`} item={item} index={index} onChangeNutrient={handleChangeNutrient} />
        ))}
      </section>

      <section className="growth-rule-panel">
        <div>
          <span>当前阶段</span>
          <strong>{analysis.metrics.stageName}</strong>
        </div>
        <p>
          触发依据：{garden.validActivityCount} 条有效活动，{garden.diversity} 类养分，{garden.specificActivityCount} 条较具体记录。
        </p>
      </section>

      <section className="summary-panel">
        <Sparkles size={19} />
        <div>
          <h2>{isToday ? '今日小结' : `${selectedFullDate}小结`}</h2>
          <p>{analysis.summary}</p>
          <p>{analysis.suggestion}</p>
        </div>
      </section>
    </div>
  );
}

function GardenView({ records, todayKey, handleSelectGardenDay, openCalendar }) {
  const blooms = useMemo(() => getBloomRecords(records, todayKey), [records, todayKey]);
  const nutrientTotals = useMemo(() => getBloomNutrientTotals(blooms), [blooms]);
  const filterOptions = useMemo(() => {
    const ranked = Object.keys(nutrientMeta)
      .filter((name) => nutrientTotals[name])
      .sort((a, b) => (nutrientTotals[b] || 0) - (nutrientTotals[a] || 0));
    return ['全部', ...ranked];
  }, [nutrientTotals]);
  const [activeFilter, setActiveFilter] = useState('全部');
  const [selectedBloom, setSelectedBloom] = useState(null);

  useEffect(() => {
    if (!filterOptions.includes(activeFilter)) {
      setActiveFilter('全部');
    }
  }, [activeFilter, filterOptions]);

  const filteredBlooms = useMemo(
    () => (activeFilter === '全部' ? blooms : blooms.filter((bloom) => bloom.nutrients.includes(activeFilter))),
    [activeFilter, blooms],
  );
  const bloomMonths = useMemo(() => groupBloomsByMonth(filteredBlooms), [filteredBlooms]);
  const totalRecordDays = records.filter((record) => record.entry.trim()).length;
  const activeMonthCount = new Set(blooms.map((bloom) => bloom.monthKey)).size;
  const latestBloom = blooms[0];
  const previewBlooms = blooms.slice(0, 7);

  useEffect(() => {
    if (selectedBloom && !filteredBlooms.some((bloom) => bloom.dateKey === selectedBloom.dateKey)) {
      setSelectedBloom(null);
    }
  }, [filteredBlooms, selectedBloom]);

  return (
    <div className="view garden-view">
      <PageHeader
        label="长期花园"
        title="我的花园"
        text="每一次完整的记录都会开成一朵花，被种进这里。"
        action={
          <button className="icon-button" type="button" aria-label="打开日期选择" onClick={() => openCalendar(getMonthKey(todayKey))}>
            <CalendarDays size={18} />
          </button>
        }
      />

      <section className="garden-hero-panel" aria-label="长期花园总览">
        <div className="garden-hero-copy">
          <span>2026 年已种下</span>
          <strong>{blooms.length} 朵花</strong>
          <p>{latestBloom ? `最近一次开花：${latestBloom.dateLabel}，主要养分是${latestBloom.mainNutrient}。` : '开始记录后，开花的日子会自动种到这里。'}</p>
        </div>
        <div className="garden-stat-grid">
          <div>
            <span>记录天数</span>
            <strong>{totalRecordDays}</strong>
          </div>
          <div>
            <span>跨越月份</span>
            <strong>{activeMonthCount}</strong>
          </div>
          <div>
            <span>最常见养分</span>
            <strong>{filterOptions[1] || '待生长'}</strong>
          </div>
        </div>
        <div className="garden-preview-bed" aria-hidden="true">
          {previewBlooms.map((bloom, index) => (
            <img
              key={bloom.dateKey}
              src={bloom.src}
              alt=""
              style={{
                '--preview-x': `${12 + index * 12}%`,
                '--preview-scale': 0.7 + (index % 3) * 0.08,
                '--preview-rotate': `${-5 + (index % 5) * 2}deg`,
                zIndex: 20 + index,
              }}
            />
          ))}
        </div>
      </section>

      <section className="garden-filter-panel" aria-label="按养分筛选花园">
        {filterOptions.map((name) => {
          const isAll = name === '全部';
          const meta = isAll ? null : nutrientMeta[name];
          const Icon = isAll ? Sparkles : meta.Icon;
          return (
            <button
              className={`garden-filter-chip ${activeFilter === name ? 'is-active' : ''}`}
              key={name}
              type="button"
              onClick={() => setActiveFilter(name)}
              style={{
                '--chip-color': isAll ? 'var(--primary)' : meta.color,
                '--chip-bg': isAll ? 'oklch(0.96 0.012 86)' : meta.soft,
              }}
            >
              <Icon size={15} />
              <span>{name}</span>
              <strong>{isAll ? blooms.length : nutrientTotals[name]}</strong>
            </button>
          );
        })}
      </section>

      <section className="garden-month-list" aria-label="按月份展示开花记录">
        {bloomMonths.map((month) => (
          <article className="garden-month-bed" key={month.monthKey}>
            <div className="garden-month-head">
              <div>
                <span>{month.title}</span>
                <strong>{month.blooms.length} 朵开花</strong>
              </div>
              <small>{month.blooms[0]?.dateLabel} 起</small>
            </div>
            <div className="flower-bed" style={{ '--bed-height': `${getFlowerBedHeight(month.blooms.length)}px` }}>
              {month.blooms.map((bloom, index) => {
                const placement = getBloomPlacement(bloom.dateKey, index, month.blooms.length);
                const isSelected = selectedBloom?.dateKey === bloom.dateKey;
                return (
                  <button
                    className={`garden-bloom ${isSelected ? 'is-selected' : ''}`}
                    key={bloom.dateKey}
                    type="button"
                    onClick={() => setSelectedBloom(bloom)}
                    aria-label={`查看${bloom.dateLabel}的开花记录`}
                    style={{
                      '--bloom-x': `${placement.x}%`,
                      '--bloom-y': `${placement.y}px`,
                      '--bloom-scale': placement.scale,
                      '--bloom-rotate': `${placement.rotate}deg`,
                      zIndex: placement.z,
                    }}
                  >
                    <img src={bloom.src} alt="" />
                    <span>{dateFromKey(bloom.dateKey).getDate()}</span>
                  </button>
                );
              })}
            </div>
          </article>
        ))}
      </section>

      {selectedBloom && (
        <section className="bloom-detail-sheet" role="dialog" aria-label="开花记录详情">
          <button className="bloom-sheet-close" type="button" aria-label="关闭开花详情" onClick={() => setSelectedBloom(null)}>
            ×
          </button>
          <div className="bloom-sheet-plant">
            <img src={selectedBloom.src} alt="" />
          </div>
          <div className="bloom-sheet-copy">
            <span>{selectedBloom.dateLabel}</span>
            <strong>{selectedBloom.mainNutrient}让这一天开花</strong>
            <p>{selectedBloom.preview}</p>
            <div className="bloom-sheet-tags">
              {selectedBloom.nutrients.slice(0, 4).map((nutrient) => (
                <em key={nutrient}>{nutrient}</em>
              ))}
            </div>
            <button className="soft-action-button bloom-sheet-action" type="button" onClick={() => handleSelectGardenDay(selectedBloom)}>
              查看当天分析
            </button>
          </div>
        </section>
      )}
    </div>
  );
}

function CalendarView({
  records,
  todayKey,
  selectedDateKey,
  calendarMonthKey,
  setCalendarMonthKey,
  openDate,
  setActiveView,
}) {
  const monthDays = useMemo(
    () => getMonthRecordViews(records, calendarMonthKey, todayKey),
    [records, calendarMonthKey, todayKey],
  );
  const monthCounts = useMemo(() => getWeekCounts(monthDays.filter((day) => day.inMonth)), [monthDays]);
  const activeDays = monthDays.filter((day) => day.inMonth && day.hasRecord).length;
  const topNutrients = Object.entries(monthCounts)
    .sort((a, b) => b[1] - a[1])
    .map(([name]) => name)
    .slice(0, 3);
  const weekdays = ['日', '一', '二', '三', '四', '五', '六'];

  return (
    <div className="view calendar-view">
      <PageHeader
        label="选择日期"
        title="月花园"
        text="点开任意一天，查看那天的养分分析；空白的日子也可以补记。"
        action={
          <button className="icon-button" type="button" aria-label="返回今日花园" onClick={() => setActiveView('today')}>
            <Leaf size={18} />
          </button>
        }
      />

      <section className="month-panel" aria-label="月花园日期选择">
        <div className="month-toolbar">
          <button className="month-nav-button" type="button" aria-label="上个月" onClick={() => setCalendarMonthKey(addMonths(calendarMonthKey, -1))}>
            <ChevronLeft size={18} />
          </button>
          <div>
            <strong>{formatMonthTitle(calendarMonthKey)}</strong>
            <span>{activeDays ? `${activeDays} 天留下了记录` : '这个月还没有记录'}</span>
          </div>
          <button className="month-nav-button" type="button" aria-label="下个月" onClick={() => setCalendarMonthKey(addMonths(calendarMonthKey, 1))}>
            <ChevronRight size={18} />
          </button>
        </div>

        <div className="weekday-row" aria-hidden="true">
          {weekdays.map((day) => (
            <span key={day}>{day}</span>
          ))}
        </div>

        <div className="month-grid">
          {monthDays.map((day) => (
            <button
              className={[
                'month-day',
                day.inMonth ? '' : 'is-outside',
                day.isToday ? 'is-today' : '',
                day.dateKey === selectedDateKey ? 'is-selected' : '',
                day.hasRecord ? 'has-record' : 'is-empty',
              ]
                .filter(Boolean)
                .join(' ')}
              key={day.dateKey}
              type="button"
              aria-label={`${formatFullDate(day.dateKey, todayKey)}${day.hasRecord ? '，查看养分分析' : '，补记记录'}`}
              onClick={() => openDate(day.dateKey)}
            >
              <span className="day-number">{day.dayNumber}</span>
              {day.hasRecord ? (
                <StagePlant stage={day.garden.stage} size="calendar" />
              ) : (
                <span className="empty-day-mark">
                  <Plus size={13} />
                </span>
              )}
              <small>{day.hasRecord ? stageMeta[day.garden.stage].name : '补记'}</small>
            </button>
          ))}
        </div>
      </section>

      <section className="month-summary-panel">
        <div>
          <span>本月主要养分</span>
          <strong>{topNutrients.length ? topNutrients.join(' / ') : '等待第一条记录'}</strong>
        </div>
        <button className="soft-action-button" type="button" onClick={() => openDate(todayKey)}>
          回到今天
        </button>
      </section>
    </div>
  );
}

function StageGuide() {
  const guide = [
    { stage: 0, rule: '未识别到有效活动' },
    { stage: 1, rule: '1 条有效活动' },
    { stage: 2, rule: '2 条活动 / 2 类养分' },
    { stage: 3, rule: '3 条活动 + 2 类养分' },
    { stage: 4, rule: '结构完整或含反思/服务' },
  ];

  return (
    <section className="stage-guide" aria-label="时间花生长阶段">
      <div className="stage-guide-head">
        <span>生长阶段</span>
        <strong>从记录到开花</strong>
      </div>
      <div className="stage-guide-row">
        {guide.map((item) => (
          <article className="stage-guide-card" key={item.stage}>
            <StagePlant stage={item.stage} size="guide" />
            <b>{stageMeta[item.stage].name}</b>
            <small>{item.rule}</small>
          </article>
        ))}
      </div>
    </section>
  );
}

function getInsightDayMatches(item, days) {
  if (!item) return [];

  if (item.variant === 'next') {
    const blankDays = days.filter((day) => !day.hasRecord);
    const lightDays = days.filter((day) => day.hasRecord && !day.nutrients.includes(item.value) && day.nutrients.length <= 2);
    return [...blankDays, ...lightDays].slice(0, 4);
  }

  const matched = days.filter((day) => day.hasRecord && day.nutrients.includes(item.value));
  return matched.length ? matched : days.filter((day) => day.hasRecord).slice(-2);
}

function ReportView({ records, todayKey, openDate }) {
  const recentRecords = useMemo(() => getRecentRecordViews(records, todayKey), [records, todayKey]);
  const weekCounts = useMemo(() => getWeekCounts(recentRecords), [recentRecords]);
  const sorted = Object.entries(weekCounts).sort((a, b) => b[1] - a[1]);
  const strongest = sorted[0]?.[0] || '学习';
  const warmest = ['陪伴', '服务', '休息', '反思'].find((name) => weekCounts[name] && name !== strongest)
    || ['陪伴', '服务', '休息', '反思'].find((name) => weekCounts[name])
    || sorted.find(([name]) => name !== strongest)?.[0]
    || '陪伴';
  const missing = Object.keys(nutrientMeta).find((name) => !weekCounts[name]) || getLeastPresentNutrient(weekCounts) || '休息';
  const warmTextMap = {
    陪伴: '你给人与人的连接留下了时间，也让这一周更有温度。',
    服务: '你用行动照顾了集体，也让周围因为你而更有序。',
    休息: '你没有只顾着向前赶，也给自己留下了恢复的空隙。',
    反思: '你愿意回头看看自己，让经历沉淀成更清楚的判断。',
  };
  const warmDetailMap = {
    陪伴: '它提醒你，成长不只发生在一个人埋头完成任务的时候，也发生在和别人配合、回应、照顾彼此的时刻。',
    服务: '这一类养分和集体有关，说明你把时间放在了让事情更顺、让他人更安心的位置上。',
    休息: '休息不是停下成长，而是让下一次投入更稳、更有余力。',
    反思: '反思让一天不只过去，也让你从经历里看见下一步可以怎样走。',
  };
  const reportDays = recentRecords.map((record) => ({
    dateKey: record.dateKey,
    day: record.day,
    hasRecord: Boolean(record.entry.trim()),
    stage: record.garden.stage,
    nutrients: record.entry.trim() && record.garden.top.length ? record.garden.top : [],
    entry: record.entry,
    analysis: record.analysis,
    garden: record.garden,
  }));

  const items = [
    {
      label: '最稳定的养分',
      value: strongest,
      text: '你本周保持了稳定的投入，让知识真正沉淀。',
      detail: `这一类养分出现得最多，说明它已经不是偶尔发生的事，而是本周比较稳定的节奏。`,
      variant: 'steady',
      dayLabel: '相关日子',
    },
    {
      label: '最温暖的养分',
      value: warmest,
      text: warmTextMap[warmest] || warmTextMap.陪伴,
      detail: warmDetailMap[warmest] || warmDetailMap.陪伴,
      variant: 'warm',
      dayLabel: '相关日子',
    },
    {
      label: '下周可以补一点',
      value: missing,
      text: '适当补上这一类养分，会让下一次出发更轻松、更长远。',
      detail: '这不是扣分项，而是一句温和提醒：下一周可以给这类时间留出一个更具体的位置。',
      variant: 'next',
      dayLabel: '可补位置',
    },
  ];
  const [activeInsight, setActiveInsight] = useState(items[0].variant);
  const [openDayKey, setOpenDayKey] = useState(null);
  const activeItem = items.find((item) => item.variant === activeInsight) || items[0];
  const activeLinkedDays = getInsightDayMatches(activeItem, reportDays);
  const storyDay = reportDays.find((day) => day.dateKey === openDayKey);
  const weeklyBloomDays = reportDays.filter((day) => day.hasRecord && day.stage >= 4);

  const handleSelectInsight = (variant) => {
    setActiveInsight(variant);
    setOpenDayKey(null);
  };

  const handleOpenDayStory = (dateKey) => {
    setOpenDayKey(dateKey);
  };

  useEffect(() => {
    if (!openDayKey) return undefined;
    const timer = window.setTimeout(() => {
      document.querySelector('.day-story-card')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [openDayKey]);

  return (
    <div className="view report-view">
      <PageHeader label="温和回看" title="本周小结" text="不是评价你做得够不够多，而是帮你看见哪里正在生长。" />

      <section className="report-stack">
        {items.map((item) => (
          <ReportCard
            item={item}
            key={item.label}
            isActive={item.variant === activeInsight}
            linkedDays={item.variant === activeInsight ? activeLinkedDays : getInsightDayMatches(item, reportDays)}
            onSelect={() => handleSelectInsight(item.variant)}
          />
        ))}
      </section>

      <section className="weekly-bloom-panel weekly-bloom-records" aria-label="本周开花记录">
        <div className="weekly-bloom-head">
          <span>本周开花记录</span>
          <strong>{weeklyBloomDays.length ? `${weeklyBloomDays.length} 天开花` : '等待开花'}</strong>
        </div>
        {weeklyBloomDays.length ? (
          <>
            <div className="weekly-bloom-row">
              {weeklyBloomDays.map((day) => {
                const isOpen = storyDay?.dateKey === day.dateKey;
                return (
                  <button
                    className={`weekly-bloom is-real-bloom ${isOpen ? 'is-active' : ''}`}
                    key={day.dateKey}
                    type="button"
                    aria-pressed={isOpen}
                    aria-label={`打开${day.day}的开花记录`}
                    onClick={() => handleOpenDayStory(day.dateKey)}
                  >
                    <img className="weekly-bloom-flower" src={getBloomAssetPath(day)} alt="" aria-hidden="true" />
                    <small>{day.day.replace(' · 今天', '')}</small>
                  </button>
                );
              })}
            </div>
            <p className="weekly-bloom-note">这里只保留真正达到开花条件的日期。点一朵花，可以回看那一天如何长出来。</p>
          </>
        ) : (
          <div className="weekly-bloom-empty">
            <StagePlant stage={2} size="calendar" />
            <p>本周还没有完整开花的记录。下一次写下更具体的一天，它会先从这里冒芽。</p>
          </div>
        )}
        {storyDay && <DayStoryCard day={storyDay} onClose={() => setOpenDayKey(null)} onOpenDate={() => openDate(storyDay.dateKey)} />}
      </section>
    </div>
  );
}

function ReportCard({ item, isActive, linkedDays, onSelect }) {
  const meta = nutrientMeta[item.value] || nutrientMeta.反思;
  const Icon = meta.Icon;
  return (
    <button
      className={`report-item report-${item.variant} ${isActive ? 'is-active' : ''}`}
      type="button"
      aria-pressed={isActive}
      onClick={onSelect}
      style={{ '--report-color': meta.color, '--report-bg': meta.soft }}
    >
      <div className="report-copy">
        <div className="report-label">
          <Icon size={24} />
          <span>{item.label}</span>
        </div>
        <strong>{item.value}</strong>
        <p>{item.text}</p>
        <span className="report-action">{isActive ? '正在查看' : '轻触查看'}</span>
      </div>
      <ReportIllustration nutrient={item.value} />
      {isActive && (
        <div className="report-expanded" aria-live="polite">
          <span>{item.dayLabel}</span>
          <div className="report-day-chips">
            {linkedDays.length ? (
              linkedDays.map((day) => <b key={day.dateKey}>{day.day.replace(' · 今天', '')}</b>)
            ) : (
              <b>暂未出现</b>
            )}
          </div>
          <p>{item.detail}</p>
          <small>下方小花已同步标出，点开可以看当天故事。</small>
        </div>
      )}
    </button>
  );
}

function DayStoryCard({ day, onClose, onOpenDate }) {
  const topNutrients = day.nutrients?.length ? day.nutrients : [];
  const validActivities = day.analysis.activities.filter((item) => item.valid).slice(0, 3);
  const stage = stageMeta[day.stage] || stageMeta[0];

  return (
    <section className="day-story-card" aria-live="polite">
      <button className="day-story-close" type="button" aria-label="收起当天故事" onClick={onClose}>
        ×
      </button>
      <div className="day-story-head">
        <StagePlant stage={day.stage} size="calendar" />
        <div>
          <span>{day.day}</span>
          <strong>{day.hasRecord ? stage.name : '等待记录'}</strong>
          <p>{day.hasRecord ? day.analysis.summary : '这一天还没有写下记录，可以留给下一次补记。'}</p>
        </div>
      </div>
      {topNutrients.length ? (
        <div className="day-story-chips">
          {topNutrients.map((name) => <NutrientChip key={name} name={name} compact />)}
        </div>
      ) : null}
      {validActivities.length ? (
        <div className="day-story-activities">
          {validActivities.map((item, index) => (
            <p key={`${item.text}-${index}`}>{item.text}</p>
          ))}
        </div>
      ) : null}
      <button className="soft-action-button day-story-action" type="button" onClick={onOpenDate}>
        {day.hasRecord ? '查看当天分析' : '补记这一天'}
      </button>
    </section>
  );
}

function ReportIllustration({ nutrient }) {
  return <NutrientBotanicalArt nutrient={nutrient} mode="report" collection="summary" />;
}

function StageRail({ stage }) {
  return (
    <section className="stage-rail" aria-label="花朵生长阶段">
      {stageMeta.map((item, index) => (
        <div className={`stage-node ${index <= stage ? 'is-on' : ''}`} key={item.name}>
          <span>{item.short}</span>
          <small>{item.name}</small>
        </div>
      ))}
    </section>
  );
}

function MetricTile({ label, value }) {
  return (
    <article className="metric-tile">
      <span>{label}</span>
      <strong>{value}</strong>
    </article>
  );
}

function FlowerGarden({ garden }) {
  const c = garden.counts;
  const stage = garden.stage;
  const has = (name) => Boolean(c[name]);
  const main = garden.top[0] || '学习';
  const petalCount = stage >= 4 ? Math.min(12, 9 + (has('创造') ? 2 : 0)) : 0;
  const bloomY = 82;

  return (
    <svg className={`flower-svg stage-${stage}`} viewBox="0 0 300 360" role="img" aria-label={`${stageMeta[stage].name}阶段的时间花`}>
      <defs>
        <linearGradient id="petalFill" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor={main === '创造' ? 'oklch(0.91 0.045 55)' : 'oklch(0.96 0.02 90)'} />
          <stop offset="100%" stopColor={main === '学习' ? 'oklch(0.89 0.025 220)' : 'oklch(0.90 0.035 145)'} />
        </linearGradient>
        <filter id="flowerLift" x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="oklch(0.40 0.04 230)" floodOpacity="0.10" />
        </filter>
      </defs>

      <path className="orbit-line" d="M55 166 C 98 94, 202 92, 244 166 C 204 244, 97 242, 55 166" />
      <path className="field-line" d="M58 306 C 105 292, 197 292, 242 306" />
      <ellipse className="soil" cx="150" cy="317" rx="92" ry="18" />

      {stage >= 1 && <ellipse className="seed" cx="150" cy="300" rx="13" ry="9" />}

      {stage >= 2 && (
        <>
          <path className="root root-left" d="M150 312 C 132 326, 106 332, 78 328" />
          <path className="root root-right" d="M150 312 C 170 329, 199 331, 225 326" />
          <path className="root root-mid" d="M150 311 C 146 334, 143 344, 135 352" />
          <path className="stem" d={`M150 301 C 146 244, 155 180, 150 ${stage >= 4 ? bloomY + 46 : 190}`} />
          <path className="leaf leaf-left" d="M146 229 C 113 207, 84 214, 73 237 C 106 248, 134 241, 146 229" />
        </>
      )}

      {stage >= 3 && (
        <>
          <path className="leaf leaf-right" d="M154 203 C 188 177, 219 184, 231 210 C 196 221, 168 214, 154 203" />
          {has('陪伴') && (
            <>
              <circle className="small-bud" cx="79" cy="238" r="4.5" />
              <circle className="small-bud" cx="232" cy="208" r="4.5" />
            </>
          )}
        </>
      )}

      {stage >= 4 && (
        <g className="bloom" transform={`translate(150 ${bloomY})`} filter="url(#flowerLift)">
          {Array.from({ length: petalCount }).map((_, index) => {
            const angle = (360 / petalCount) * index;
            return <ellipse className="petal" key={angle} cx="0" cy="-33" rx="14" ry="39" transform={`rotate(${angle})`} />;
          })}
          <circle className="flower-center" r="19" />
          <g className="pollen">
            {Array.from({ length: 14 }).map((_, index) => {
              const angle = (Math.PI * 2 * index) / 14;
              return <circle key={index} cx={Math.cos(angle) * 11} cy={Math.sin(angle) * 11} r="1.6" />;
            })}
          </g>
          {has('反思') && (
            <>
              <circle className="dew" cx="-58" cy="-10" r="2.5" />
              <circle className="dew" cx="54" cy="-20" r="2.2" />
              <circle className="dew" cx="38" cy="43" r="2" />
            </>
          )}
        </g>
      )}

      {stage === 0 && <path className="empty-mark" d="M120 290 C 132 282, 168 282, 180 290" />}
      {has('休息') && <path className="rest-arc" d="M78 278 C 122 254, 181 254, 224 278" />}
    </svg>
  );
}

function MiniFlower({ stage, nutrients }) {
  if (stage >= 4) {
    return <NutrientBotanicalArt nutrient={nutrients?.[0] || '学习'} mode="garden" />;
  }
  return <BotanicalFlower stage={stage} nutrients={nutrients} size="mini" />;
}

function StagePlant({ stage, size = 'tile' }) {
  const safeStage = Math.min(Math.max(stage, 0), 4);
  const src = safeStage >= 4 ? '/generated/hero-flower-chatgpt.png' : `/generated/stages/stage-${safeStage}.png`;

  return (
    <img
      className={`stage-plant stage-plant-${size} stage-plant-${safeStage}`}
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
    />
  );
}

function NutrientChip({ name, value = 0, compact = false }) {
  const meta = nutrientMeta[name];
  const Icon = meta.Icon;
  return (
    <div className={`nutrient-chip ${compact ? 'compact' : ''}`} style={{ '--chip-color': meta.color, '--chip-bg': meta.soft }}>
      <Icon size={compact ? 14 : 16} />
      <span>{name}</span>
      {value ? <strong>{value}</strong> : null}
    </div>
  );
}

function ActivityCard({ item, index, onChangeNutrient }) {
  const meta = nutrientMeta[item.nutrient];
  const Icon = meta.Icon;

  return (
    <article className="activity-card" style={{ '--activity-color': meta.color, '--activity-bg': meta.soft }}>
      <div className="activity-topline">
        <div className="activity-icon">
          <Icon size={18} />
        </div>
        <div>
          <h2>{item.text}</h2>
          <p>{item.valid ? item.reason : '这条记录还比较笼统，可以补充对象、时间或具体动作。'}</p>
        </div>
      </div>
      <div className="activity-plant-link">
        <NutrientBotanicalArt nutrient={item.nutrient} mode="mini" collection="analysis" />
        <div>
          <span>对应植物部位</span>
          <strong>{item.part}</strong>
        </div>
      </div>
      <div className="activity-meta">
        <span>{item.part}</span>
        <span>具体度 {item.specificity}</span>
        <select
          value={item.nutrient}
          aria-label={`调整第 ${index + 1} 条活动的养分类别`}
          onChange={(event) => onChangeNutrient(index, event.target.value)}
        >
          {Object.keys(nutrientMeta).map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
    </article>
  );
}

function PlantPartSketch({ nutrient }) {
  const meta = nutrientMeta[nutrient];
  const highlight = {
    学习: 'stem',
    服务: 'leaf',
    创造: 'petal',
    运动: 'root',
    陪伴: 'bud',
    休息: 'arc',
    反思: 'dew',
  }[nutrient] || 'stem';

  return (
    <svg className={`plant-part-sketch is-${highlight}`} viewBox="0 0 120 120" aria-hidden="true" style={{ '--part-color': meta.color }}>
      <ellipse className="part-soil" cx="60" cy="98" rx="40" ry="8" />
      <path className="part-root root-a" d="M60 94 C 51 104, 39 108, 25 106" />
      <path className="part-root root-b" d="M60 94 C 70 104, 84 108, 98 105" />
      <path className="part-root root-c" d="M60 94 C 58 106, 55 113, 49 118" />
      <path className="part-stem" d="M60 94 C 58 70, 62 45, 60 24" />
      <path className="part-leaf left" d="M58 68 C 36 52, 22 58, 17 75 C 38 81, 52 77, 58 68" />
      <path className="part-leaf right" d="M63 61 C 85 45, 101 52, 105 69 C 84 74, 70 70, 63 61" />
      <path className="part-bud-stem" d="M62 45 C 79 34, 89 27, 94 15" />
      <ellipse className="part-bud" cx="96" cy="12" rx="6" ry="9" transform="rotate(30 96 12)" />
      <g className="part-flower" transform="translate(60 22)">
        {Array.from({ length: 12 }).map((_, index) => (
          <ellipse key={index} className="part-petal" cy="-17" rx="5" ry="19" transform={`rotate(${index * 30})`} />
        ))}
        <circle className="part-center" r="8" />
      </g>
      <path className="part-rest" d="M22 88 C 43 76, 77 76, 98 88" />
      <g className="part-dew">
        <circle cx="28" cy="42" r="3" />
        <circle cx="91" cy="83" r="2.7" />
        <circle cx="43" cy="92" r="2.5" />
      </g>
    </svg>
  );
}

function NutrientBotanicalArt({ nutrient, mode = 'card', collection = 'summary' }) {
  const meta = nutrientMeta[nutrient] || nutrientMeta.反思;
  const key = getNutrientAssetKey(nutrient);
  const src = `/generated/botanical/${collection}-${key}.png`;

  return (
    <img
      className={`nutrient-botanical-art botanical-asset art-${key} art-${mode}`}
      src={src}
      alt=""
      aria-hidden="true"
      loading="lazy"
      style={{ '--art-color': meta.color, '--art-soft': meta.soft }}
    />
  );

  const type = {
    学习: 'study',
    服务: 'service',
    创造: 'create',
    运动: 'move',
    陪伴: 'companion',
    休息: 'rest',
    反思: 'reflect',
  }[nutrient] || 'reflect';

  return (
    <svg
      className={`nutrient-botanical-art art-${type} art-${mode}`}
      viewBox="0 0 190 150"
      aria-hidden="true"
      style={{ '--art-color': meta.color, '--art-soft': meta.soft }}
    >
      <defs>
        <linearGradient id={`leafInk-${type}-${mode}`} x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="color-mix(in oklch, var(--art-color), white 54%)" />
          <stop offset="100%" stopColor="color-mix(in oklch, var(--art-color), white 18%)" />
        </linearGradient>
      </defs>
      <ellipse className="art-ground" cx="94" cy="126" rx="66" ry="9" />
      <path className="art-ground-line" d="M28 126 C 62 112, 128 112, 164 126" />
      <ArtOrbitMarks type={type} />

      {type === 'study' && (
        <g>
          <path className="art-book" d="M25 84 C 44 75, 58 78, 75 91 L75 118 C 57 105, 43 103, 25 112Z" />
          <path className="art-book" d="M75 91 C 94 78, 109 77, 128 84 L128 112 C 109 103, 94 105, 75 118Z" />
          <path className="art-book-line" d="M39 91 C 50 88, 61 91, 72 98 M91 96 C 103 90, 115 89, 126 94" />
          <path className="art-stem main" d="M104 121 C 100 92, 104 58, 96 26" />
          <path className="art-stem side" d="M100 73 C 78 55, 58 50, 42 60" />
          <path className="art-stem side" d="M101 58 C 124 42, 145 38, 162 48" />
          <BotanicalLeaves variant="study" />
          <g className="art-dots">
            <circle cx="58" cy="42" r="2" />
            <circle cx="145" cy="28" r="2.4" />
            <circle cx="128" cy="78" r="1.8" />
          </g>
        </g>
      )}

      {type === 'service' && (
        <g>
          <path className="art-heart-vine" d="M93 122 C 89 91, 92 60, 99 30" />
          <path className="art-heart" d="M104 31 C 97 18, 77 24, 82 42 C 87 59, 112 65, 121 81 C 130 62, 154 58, 158 40 C 162 21, 141 17, 132 31 C 125 18, 111 18, 104 31Z" />
          <path className="art-stem side" d="M96 76 C 71 57, 51 55, 32 67" />
          <path className="art-stem side" d="M98 88 C 119 73, 140 73, 160 88" />
          <BotanicalLeaves variant="service" />
          <path className="art-service-hands" d="M40 104 C 55 94, 70 99, 82 111 M150 104 C 133 93, 118 99, 108 111" />
          <path className="art-heart-vein" d="M103 38 C 111 49, 119 60, 121 80 M122 58 C 131 50, 143 45, 156 43" />
        </g>
      )}

      {type === 'create' && (
        <g>
          <path className="art-stem main" d="M94 123 C 91 92, 94 62, 90 34" />
          <path className="art-stem side" d="M92 76 C 69 58, 48 58, 31 70" />
          <path className="art-stem side" d="M96 66 C 122 44, 145 43, 163 55" />
          <g className="art-big-flower" transform="translate(89 31)">
            {Array.from({ length: 16 }).map((_, index) => (
              <g key={index} transform={`rotate(${index * 22.5})`}>
                <path d="M0 -43 C -8 -36, -10 -22, -6 -9 C -3 -2, 0 0, 0 0 C 4 -1, 8 -4, 10 -11 C 13 -24, 8 -36, 0 -43Z" />
                <path className="art-petal-line" d="M0 -39 C -2 -27, -2 -13, 0 -3" />
              </g>
            ))}
            <circle r="12" />
            {Array.from({ length: 10 }).map((_, index) => (
              <circle key={index} cx={Math.cos(index * 0.63) * 17} cy={Math.sin(index * 0.63) * 17} r="1.5" />
            ))}
          </g>
          <BotanicalLeaves variant="create" />
          <g className="art-sparkles">
            <path d="M140 18 L144 28 L154 32 L144 36 L140 46 L136 36 L126 32 L136 28Z" />
            <path d="M44 38 L47 45 L54 48 L47 51 L44 58 L41 51 L34 48 L41 45Z" />
          </g>
        </g>
      )}

      {type === 'move' && (
        <g>
          <path className="art-stem main" d="M95 122 C 91 89, 96 55, 90 28" />
          <path className="art-grass" d="M35 123 C 39 92, 52 68, 72 45 M52 124 C 58 101, 71 88, 92 74 M133 124 C 124 99, 118 76, 125 45 M151 122 C 142 103, 138 87, 143 69" />
          <path className="art-root" d="M94 121 C 72 134, 48 136, 24 130" />
          <path className="art-root" d="M95 121 C 116 135, 143 136, 166 129" />
          <path className="art-root fine" d="M93 121 C 90 135, 84 143, 73 150" />
          <ArtRootHairs />
          <BotanicalLeaves variant="move" />
          <path className="art-motion" d="M24 70 C 55 52, 91 52, 121 66 M51 39 C 82 26, 116 28, 144 42" />
        </g>
      )}

      {type === 'companion' && (
        <g>
          <path className="art-stem main" d="M75 123 C 72 93, 77 64, 72 34" />
          <path className="art-stem main second" d="M112 123 C 116 94, 111 67, 119 38" />
          <path className="art-bridge" d="M74 67 C 91 51, 105 52, 119 68" />
          <path className="art-stem side" d="M73 75 C 52 60, 36 60, 24 70" />
          <path className="art-stem side" d="M113 78 C 135 62, 154 63, 169 76" />
          <BotanicalLeaves variant="companion" />
          <circle className="art-bud-dot" cx="72" cy="32" r="7" />
          <circle className="art-bud-dot" cx="120" cy="36" r="7" />
          <path className="art-bud-line" d="M68 29 C 72 33, 74 38, 74 44 M116 34 C 120 38, 122 43, 121 49" />
        </g>
      )}

      {type === 'rest' && (
        <g>
          <path className="art-moon" d="M123 20 C 101 31, 94 65, 116 84 C 94 82, 76 67, 76 45 C 76 22, 98 7, 123 20Z" />
          <path className="art-stem main" d="M72 123 C 68 96, 73 70, 85 48" />
          <path className="art-stem side" d="M75 86 C 54 72, 37 74, 25 86" />
          <path className="art-stem side" d="M81 70 C 103 56, 121 57, 135 69" />
          <BotanicalLeaves variant="rest" />
          <path className="art-night-line" d="M35 39 C 52 32, 66 33, 80 42 M115 101 C 130 94, 145 96, 156 106" />
          <circle className="art-star" cx="50" cy="27" r="2.2" />
          <circle className="art-star" cx="146" cy="55" r="1.9" />
        </g>
      )}

      {type === 'reflect' && (
        <g>
          <path className="art-stem main" d="M93 122 C 89 91, 94 58, 88 26" />
          <path className="art-stem side" d="M90 75 C 68 61, 48 63, 32 78" />
          <path className="art-stem side" d="M95 58 C 119 41, 141 42, 158 55" />
          <BotanicalLeaves variant="reflect" />
          <g className="art-dew">
            <circle cx="51" cy="54" r="4" />
            <circle cx="132" cy="36" r="4.5" />
            <circle cx="115" cy="93" r="3.8" />
          </g>
          <g className="art-sparkles">
            <path d="M145 70 L149 80 L159 84 L149 88 L145 98 L141 88 L131 84 L141 80Z" />
          </g>
        </g>
      )}
    </svg>
  );
}

function ArtOrbitMarks({ type }) {
  const showMoon = type === 'rest';
  return (
    <g className={`art-orbit-marks orbit-${type}`}>
      <path className="art-orbit-line arc-a" d="M28 78 C 59 31, 124 23, 165 61" />
      <path className="art-orbit-line arc-b" d="M36 119 C 73 139, 120 140, 156 121" />
      <circle cx="43" cy="62" r="2.6" />
      <circle cx="154" cy="73" r="2.3" />
      <circle cx="132" cy="130" r="2.1" />
      {showMoon && <path className="art-small-moon" d="M43 26 C 34 32, 33 46, 43 53 C 33 54, 24 47, 24 37 C 24 27, 33 20, 43 26Z" />}
    </g>
  );
}

function ArtRootHairs() {
  return (
    <g className="art-root-hairs">
      <path d="M84 128 C 70 135, 58 140, 44 145" />
      <path d="M95 128 C 94 139, 90 145, 83 151" />
      <path d="M106 128 C 121 137, 136 141, 153 144" />
      <path d="M72 132 C 63 131, 54 133, 47 139" />
      <path d="M124 134 C 137 131, 148 134, 158 141" />
    </g>
  );
}

function BotanicalLeaves({ variant = 'study' }) {
  const extra = variant === 'service' || variant === 'rest' || variant === 'reflect';
  return (
    <g className={`art-leaf-cluster leaves-${variant}`}>
      <path className="art-leaf" d="M62 72 C 42 58, 27 63, 21 78 C 40 84, 55 81, 62 72" />
      <path className="art-leaf" d="M119 63 C 140 48, 156 53, 164 68 C 143 75, 128 72, 119 63" />
      <path className="art-leaf small" d="M82 50 C 66 38, 54 43, 49 55 C 64 60, 76 58, 82 50" />
      <path className="art-leaf small" d="M102 43 C 116 31, 129 34, 136 45 C 121 52, 111 51, 102 43" />
      {extra && (
        <>
          <path className="art-leaf small low" d="M77 98 C 57 88, 42 92, 32 106 C 52 112, 68 108, 77 98" />
          <path className="art-leaf small low" d="M112 96 C 132 84, 149 88, 160 102 C 141 110, 123 106, 112 96" />
        </>
      )}
      <path className="art-leaf-vein" d="M24 78 C 38 75, 51 73, 62 72" />
      <path className="art-leaf-vein" d="M120 63 C 134 62, 150 64, 163 68" />
      <path className="art-leaf-vein fine" d="M42 74 C 37 69, 32 67, 26 66" />
      <path className="art-leaf-vein fine" d="M49 73 C 44 80, 39 82, 32 83" />
      <path className="art-leaf-vein fine" d="M139 63 C 146 58, 152 57, 159 57" />
      <path className="art-leaf-vein fine" d="M144 65 C 150 71, 155 73, 162 73" />
      <path className="art-leaf-vein tiny" d="M50 55 C 62 53, 72 51, 82 50" />
      <path className="art-leaf-vein tiny" d="M103 43 C 112 42, 124 43, 136 45" />
      {extra && (
        <>
          <path className="art-leaf-vein tiny" d="M34 106 C 48 102, 65 99, 77 98" />
          <path className="art-leaf-vein tiny" d="M113 96 C 126 99, 145 101, 158 102" />
        </>
      )}
    </g>
  );
}

function BottomNav({ activeView, setActiveView, openRecordForDate, todayKey }) {
  const items = [
    { id: 'today', label: '今日', Icon: Sprout },
    { id: 'record', label: '记录', Icon: PencilLine },
    { id: 'analysis', label: '分析', Icon: Sparkles },
    { id: 'garden', label: '花园', Icon: Leaf },
    { id: 'report', label: '小结', Icon: NotebookPen },
  ];

  return (
    <nav className="bottom-nav" aria-label="主导航">
      {items.map(({ id, label, Icon }) => (
        <button
          className={activeView === id ? 'active' : ''}
          type="button"
          key={id}
          onClick={() => {
            if (id === 'record') {
              openRecordForDate(todayKey);
              return;
            }
            setActiveView(id);
          }}
        >
          <Icon size={18} />
          <span>{label}</span>
        </button>
      ))}
    </nav>
  );
}

createRoot(document.getElementById('root')).render(<App />);
