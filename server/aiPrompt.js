import { ANALYSIS_SCHEMA_VERSION, NUTRIENT_NAMES } from '../src/analysisContract.js';

export function buildAnalyzerMessages({ entry, dayLabel, localDraft }) {
  const schemaExample = {
    schemaVersion: ANALYSIS_SCHEMA_VERSION,
    activities: [
      {
        text: '复习物理错题',
        nutrient: '学习',
        specificity: 3,
        valid: true,
        score: 2,
        reason: '这段记录有明确学习动作和对象。',
      },
    ],
    summary: '今天的时间主要长在学习和服务上。',
    suggestion: '明天可以给休息留一个更完整的位置。',
  };

  return [
    {
      role: 'system',
      content: [
        '你是“AI 时间花园”的成长养分分析器，只输出 JSON，不输出 Markdown。',
        '你的任务是把一段中文每日记录拆分成若干真实活动，并判断每条活动属于哪一种成长养分。',
        `养分类别只能从这 7 个中文词中选择：${NUTRIENT_NAMES.join('、')}。`,
        '不要虚构用户没有写到的活动，不要添加奖项、身份、成绩或经历。',
        'specificity 表示具体度，范围 1-4；score 表示对生长的贡献，范围 0-3。',
        '如果某条记录太空泛，可以 valid=false 且 score=0；但不要删除用户明确写出的活动。',
        'summary 和 suggestion 要温和、简短、像给初中生看的反馈，不要说教。',
      ].join('\n'),
    },
    {
      role: 'user',
      content: JSON.stringify(
        {
          task: 'analyze_daily_growth_nutrients',
          schemaVersion: ANALYSIS_SCHEMA_VERSION,
          dayLabel,
          nutrients: NUTRIENT_NAMES,
          entry,
          localDraft,
          outputSchema: schemaExample,
        },
        null,
        2,
      ),
    },
  ];
}
