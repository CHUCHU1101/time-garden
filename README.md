# 时间花园

时间花园是一个移动端 Web App / PWA 原型。用户写下每天真实发生的小事后，系统会把记录整理成“学习、服务、创造、运动、陪伴、休息、反思”七类成长养分，并用植物、花朵和长期花园把看不见的时间变成可回看的成长轨迹。

这个项目尝试回答一个很具体的问题：一天的价值不只在作业量和成绩里，也藏在服务集体、整理想法、运动休息、陪伴他人和自我反思之中。AI 在这里不是替用户评价自己，而是帮助用户把零散记录分类、总结和可视化。

## 项目状态

- 已完成移动端 App 原型界面
- 已实现每日记录的新增、修改、删除和本地保存
- 已接入后端 AI 分析代理接口 `/api/analyze`
- 已支持 OpenAI-compatible 模型接口配置
- 已实现本地规则兜底分析，未配置 API 时仍可演示
- 已实现日期选择、月视图、长期花园和周总结
- 已加入植物成长阶段、开花记录和多种植物素材

## 功能概览

| 功能 | 说明 |
| --- | --- |
| 今日花园 | 展示当天养分分布、植物状态和记录入口 |
| 记录今天 | 输入当天小事，支持添加、修改和删除 |
| 养分分析 | 调用 AI 接口分析每日记录，生成分类、植物部位和反馈 |
| 日期查看 | 通过日历查看不同日期的记录和分析结果 |
| 我的花园 | 记录达到开花条件后进入长期花园，形成持续积累 |
| 本周小结 | 汇总一周中较稳定、温暖和需要补充的成长养分 |

## 项目截图

| 今日花园 | 记录今天 | 养分分析 |
| --- | --- | --- |
| ![今日花园](docs/screenshots/today.png) | ![记录今天](docs/screenshots/record.png) | ![养分分析](docs/screenshots/analysis.png) |

| 日历查看 | 我的花园 | 本周小结 |
| --- | --- | --- |
| ![日历查看](docs/screenshots/calendar.png) | ![我的花园](docs/screenshots/garden.png) | ![本周小结](docs/screenshots/summary.png) |

## 迭代记录

项目从早期可运行原型逐步迭代到现在的移动端 App 原型。`docs/iteration` 中保留了少量代表性对比图，用于展示界面和功能的变化过程。

| 早期今日页 | 当前今日页 |
| --- | --- |
| ![早期今日页](docs/iteration/v1-today.png) | ![当前今日页](docs/iteration/final-today.png) |

| 早期记录页 | 当前记录页 |
| --- | --- |
| ![早期记录页](docs/iteration/v1-record.png) | ![当前记录页](docs/iteration/final-record.png) |

| 早期花园页 | 当前花园页 |
| --- | --- |
| ![早期花园页](docs/iteration/v1-garden.png) | ![当前花园页](docs/iteration/final-garden.png) |

## 技术栈

- React
- Vite
- JavaScript / JSX
- CSS
- lucide-react
- Node.js 侧 AI 分析代理
- LocalStorage 本地记录存储
- OpenAI-compatible Chat Completions API

## 本地运行

```bash
npm install
npm run dev
```

打开本地地址：

```text
http://127.0.0.1:5173/
```

## AI 分析接口

前端只请求同源接口：

```text
POST /api/analyze
```

真正的模型 API Key 只放在服务端环境变量里，不暴露给浏览器。项目通过 `server/aiAnalyzeMiddleware.js` 接收请求，通过 `server/aiProvider.js` 调用 OpenAI-compatible `chat/completions` 接口，并由 `server/aiPrompt.js` 约束模型返回固定 JSON。

如果模型接口未配置、请求失败，或模型返回格式不符合要求，前端会自动回退到本地规则分析，保证 App 可以继续运行和演示。

## 配置 AI 模型

复制环境变量模板：

```bash
copy .env.example .env.local
```

填写以下字段：

```text
AI_API_URL=
AI_API_KEY=
AI_MODEL=
AI_PROVIDER_NAME=
```

例如使用 OpenAI-compatible 服务时，`AI_API_URL` 可以填写到 `/v1` 或 `/v1/chat/completions` 结尾。配置完成后重新运行：

```bash
npm run dev
```

如果模型平台不支持 `response_format: { "type": "json_object" }`，可以在 `.env.local` 中加入：

```text
AI_RESPONSE_FORMAT=none
```

## AI 输出协议

模型需要返回类似下面的 JSON。前端会根据这个结构更新活动分类、成长养分、总结和提醒。

```json
{
  "schemaVersion": "ai-time-garden.analysis.v1",
  "activities": [
    {
      "text": "复习物理错题",
      "nutrient": "学习",
      "specificity": 3,
      "valid": true,
      "score": 2,
      "reason": "这段记录有明确的学习动作和对象。"
    }
  ],
  "summary": "今天的时间主要长在学习和服务上。",
  "suggestion": "明天可以给休息留一个更完整的位置。"
}
```

花朵阶段、开花规则和长期花园统计仍由本地代码计算，避免模型直接改变核心成长逻辑。

## 项目结构

```text
.
├─ src/                  # 前端页面、交互和本地分析逻辑
├─ server/               # AI 分析代理、模型调用和提示词
├─ public/
│  ├─ generated/         # 植物、图标、成长阶段和开花素材
│  ├─ app-icons/         # App 图标
│  └─ manifest.webmanifest
├─ docs/
│  ├─ screenshots/       # 成品页面截图
│  └─ iteration/         # 代表性迭代截图
├─ DESIGN.md             # 视觉与交互说明
├─ PRODUCT.md            # 产品说明
├─ flower_growth_rules.md
├─ .env.example
└─ package.json
```

## 隐私与安全

- 本仓库不包含真实 API Key。
- `.env.local` 不应提交到 GitHub。
- 每日记录数据默认保存在浏览器本地 LocalStorage 中。
- 如需部署到公网，应使用服务器环境变量或托管平台 Secret 管理模型密钥。

## 说明

本项目是一个面向学习展示和自主招生材料的 App 原型，重点展示“AI 辅助记录分析 + 成长可视化”的完整思路和可运行实现。
