# AI System Design Game — 产品实现文档

> 一个专注于 AI 应用架构设计的交互式浏览器练习平台
> 版本：v0.1 | 作者：Crise | 日期：2026-02-28

---

## 一、产品定位与核心理念

### 1.1 一句话定位

**"LeetCode for AI System Design"** — 通过交互式拖拽 + AI 实时反馈，让工程师在浏览器中练习 AI 应用架构设计。

### 1.2 解决什么问题

当前 AI 应用工程师面临一个矛盾：AI 系统设计能力极度稀缺，但没有结构化的练习方式。

| 现状 | 问题 |
|------|------|
| 传统系统设计平台（Codemia 等） | 只覆盖经典分布式系统，不涉及 RAG / Agent / Prompt 工程等 AI 特有维度 |
| 看博客/论文 | 被动学习，无法验证自己的设计决策是否合理 |
| 实际项目 | 试错成本高，一个架构决策失误可能浪费数周 |
| 面试准备 | AI 系统设计面试题越来越多，但没有练习场 |

### 1.3 目标用户

- **主要用户**：正在或即将构建 AI 应用的后端/全栈工程师（1-5 年经验）
- **次要用户**：技术 Leader / 架构师（需要评估团队 AI 架构方案）
- **自用场景**：作为个人学习工具，将实战经验转化为可复用的设计模式

### 1.4 核心设计原则

1. **Learn by Doing**：拖拽组件搭建架构，不是看文档
2. **Immediate Feedback**：每一步设计决策都有即时反馈，不是做完再评分
3. **Real Trade-offs**：没有标准答案，只有 Trade-off 分析
4. **Progressive Complexity**：L1 → L2 → L3 逐步深入，不一上来就劝退

---

## 二、游戏机制设计

### 2.1 核心游戏循环

```
┌─────────────────────────────────────────────────────────────┐
│                      核心游戏循环                             │
│                                                             │
│  选择场景 → 阅读需求 → 拖拽搭建架构 → 提交评审 → 查看反馈   │
│     │                    ↑                         │        │
│     │                    └── 迭代修改 ←─────────────┘        │
│     │                                                       │
│     └── 解锁下一难度 ←── 达到评分阈值                        │
└─────────────────────────────────────────────────────────────┘
```

### 2.2 三种游戏模式

#### 模式 A：自由设计模式（Free Design）

**玩法**：给定场景描述和约束条件，玩家从零开始拖拽组件搭建完整架构。

**流程**：
1. 展示场景描述卡（含功能需求、非功能需求、约束条件）
2. 玩家从组件面板拖拽组件到画布
3. 连线定义组件间的数据流
4. 配置每个组件的关键参数（如：选择 Embedding 模型、设定检索策略）
5. 点击"提交评审"获得 AI 评分与反馈

**适合**：有一定基础，想验证自己设计思路的用户

#### 模式 B：填空修复模式（Fix the Gap）

**玩法**：展示一个已有的架构图，但其中 30%-50% 的组件被移除（显示为空槽位），玩家需要把正确的组件拖入空位。

**流程**：
1. 展示一个完整架构的"残缺版"，空槽位高亮显示
2. 右侧组件面板包含正确组件 + 干扰项
3. 玩家拖拽组件到空位
4. 提交后逐个校验，错误的槽位标红并解释为什么
5. 显示完整参考架构

**适合**：入门用户，降低设计门槛，通过填空建立组件认知

**灵感来源**：Joy of System Design 的核心机制

#### 模式 C：故障排查模式（Debug the Architecture）

**玩法**：展示一个看起来完整但存在设计缺陷的架构，玩家需要找出问题并修复。

**流程**：
1. 展示一个"有 bug"的架构图 + 问题描述（如："用户投诉 AI 客服经常胡说八道"）
2. 架构中隐藏了 3-5 个设计缺陷
3. 玩家点击可疑组件，选择问题类型（缺失 / 配置错误 / 应替换为其他方案）
4. 玩家提出修复方案
5. 系统评审修复方案的合理性

**适合**：进阶用户，培养"架构诊断"能力

### 2.3 评分体系

每次设计提交后，系统从以下维度评分（满分 100）：

| 评分维度 | 权重 | 评估内容 |
|----------|------|----------|
| 功能完整性 | 25% | 是否覆盖了所有功能需求 |
| 架构合理性 | 30% | 组件选型是否合适、数据流是否通顺 |
| Trade-off 意识 | 20% | 是否体现了关键的权衡（成本/延迟/质量） |
| 可扩展性 | 15% | 架构是否支持从 L1 演进到更高复杂度 |
| 可观测性 | 10% | 是否考虑了监控、评估、迭代 |

**评分等级**：

| 等级 | 分数 | 含义 |
|------|------|------|
| S | 90-100 | 架构师水准，可直接落地 |
| A | 75-89 | 扎实设计，少数改进点 |
| B | 60-74 | 基本可用，有明显遗漏 |
| C | 40-59 | 关键缺陷，需要重新思考 |
| D | 0-39 | 根本性问题，建议先学习知识卡片 |

### 2.4 成长体系

```
┌──────────────────────────────────────────────────┐
│                   成长路径                        │
│                                                  │
│  Lv.1 Prompt Rookie                              │
│   └─ 完成 3 道 L1 题目                            │
│  Lv.2 RAG Engineer                               │
│   └─ 完成全部 L1 + 2 道 L2 题目                   │
│  Lv.3 Agent Builder                              │
│   └─ 完成全部 L2 题目                             │
│  Lv.4 AI Architect                               │
│   └─ 完成 3 道 L3 题目且评分 ≥ A                   │
│  Lv.5 System Design Master                       │
│   └─ 全部 L3 题目评分 ≥ A + 贡献 1 道社区题目       │
└──────────────────────────────────────────────────┘
```

---

## 三、组件系统设计

### 3.1 组件分类体系

所有可拖拽的组件分为 8 大类，对应知识体系的 8 个设计维度：

#### 类别 1：入口与路由组件（Entry & Routing）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| R-01 | Web Chat Widget | 💬 | 网页端聊天入口 |
| R-02 | API Gateway | 🚪 | API 请求入口与限流 |
| R-03 | Intent Classifier | 🎯 | 意图识别分类器 |
| R-04 | Router / Dispatcher | 🔀 | 请求路由分发器 |
| R-05 | Cascading Router | 🔀🔀 | 多级级联路由（粗→细） |
| R-06 | Slot Filler | 📋 | 关键信息槽位提取 |
| R-07 | Multi-intent Splitter | ✂️ | 多意图拆解器 |

#### 类别 2：知识与检索组件（Knowledge & Retrieval）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| K-01 | Vector Database | 🗄️ | 向量数据库（Pinecone / Milvus / Weaviate） |
| K-02 | BM25 Index | 📇 | 全文检索索引 |
| K-03 | Hybrid Retriever | 🔍 | 混合检索器（向量 + BM25） |
| K-04 | Knowledge Graph | 🕸️ | 知识图谱（Neo4j） |
| K-05 | Document Processor | 📄 | 文档处理管线（分块 / Embedding） |
| K-06 | Query Rewriter | ✏️ | 查询改写模块 |
| K-07 | Re-ranker | ⬆️ | 检索结果重排序 |
| K-08 | Semantic Cache | 💾 | 语义缓存层 |
| K-09 | SQL Database | 🗃️ | 关系型数据库 |
| K-10 | Text-to-SQL Engine | 🔤→📊 | 自然语言转 SQL |

#### 类别 3：生成与编排组件（Generation & Orchestration）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| G-01 | LLM (Large) | 🧠 | 大模型（GPT-4 / Claude Opus 级别） |
| G-02 | LLM (Small) | 🧠💨 | 小模型（GPT-4o-mini / Haiku 级别） |
| G-03 | LLM (Self-hosted) | 🧠🏠 | 自托管模型（Llama / Qwen） |
| G-04 | Prompt Template | 📝 | Prompt 模板管理器 |
| G-05 | Chain (Sequential) | ⛓️ | 线性链式编排 |
| G-06 | DAG Orchestrator | 🔗 | DAG 编排引擎（LangGraph） |
| G-07 | Multi-Agent Supervisor | 👔 | 多 Agent 管理者 |
| G-08 | Tool Caller | 🔧 | 工具/API 调用模块 |
| G-09 | Structured Output Parser | 📋 | 结构化输出解析器 |
| G-10 | Streaming Handler | 🌊 | 流式输出处理器 |

#### 类别 4：安全与质量组件（Safety & Quality）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| S-01 | Input Guard | 🛡️ | 输入安全过滤（Prompt Injection 检测） |
| S-02 | Output Guard | 🛡️✅ | 输出安全过滤（毒性 / PII / 品牌合规） |
| S-03 | Hallucination Checker | 🔍✓ | 幻觉检测器（Faithfulness Check） |
| S-04 | Citation Generator | 📎 | 引用溯源生成器 |
| S-05 | Confidence Scorer | 📊 | 置信度评分器 |
| S-06 | Guardrails Engine | 🚧 | Guardrails 规则引擎 |

#### 类别 5：人机协作组件（Human-AI Collaboration）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| H-01 | Human Handoff (Cold) | 👤 | 冷转人工 |
| H-02 | Human Handoff (Warm) | 👤📋 | 热转人工（带上下文摘要） |
| H-03 | Agent Copilot | 🤖👤 | AI 辅助人工模式 |
| H-04 | Human Review Queue | 📥 | 人工审核队列 |
| H-05 | Feedback Collector | 📝👍 | 用户反馈收集器 |
| H-06 | Escalation Engine | ⬆️👤 | 分级升级引擎 |

#### 类别 6：状态与记忆组件（State & Memory）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| M-01 | Conversation Buffer | 💬📦 | 对话历史缓冲 |
| M-02 | Summary Memory | 📝🧠 | 对话摘要记忆 |
| M-03 | User Profile Store | 👤💾 | 用户画像存储 |
| M-04 | Session State Manager | 🔄 | 会话状态管理器 |
| M-05 | Context Window Manager | 📐 | Context Window 动态组装器 |
| M-06 | Long-term Memory | 🧠💾 | 长期记忆存储 |

#### 类别 7：可观测性组件（Observability）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| O-01 | LLM Tracer | 🔍📊 | LLM 调用链追踪（LangSmith / Langfuse） |
| O-02 | Metrics Dashboard | 📈 | 指标监控面板 |
| O-03 | Eval Runner | ✅🏃 | 自动化评测运行器 |
| O-04 | A/B Test Framework | 🅰️🅱️ | A/B 测试框架 |
| O-05 | Logging Pipeline | 📜 | 日志管线 |
| O-06 | Alert System | 🚨 | 告警系统 |

#### 类别 8：基础设施组件（Infrastructure）

| 组件 ID | 组件名称 | 图标 | 描述 |
|---------|----------|------|------|
| I-01 | Load Balancer | ⚖️ | 负载均衡器 |
| I-02 | Message Queue | 📨 | 消息队列（Kafka / RabbitMQ） |
| I-03 | Redis Cache | ⚡ | 缓存层 |
| I-04 | CDN | 🌐 | 内容分发网络 |
| I-05 | Rate Limiter | 🚦 | 限流器 |
| I-06 | Auth Service | 🔐 | 认证授权服务 |

**总计：65 个可拖拽组件**

### 3.2 组件交互规则

每个组件有预定义的 **输入端口（Input Ports）** 和 **输出端口（Output Ports）**，连线时系统自动校验端口兼容性：

```
端口类型定义：
├── text        （自然语言文本）
├── embedding   （向量）
├── structured  （JSON / 结构化数据）
├── stream      （流式数据）
├── signal      （控制信号：路由/触发）
├── documents   （文档列表）
└── metrics     （指标数据）
```

**连线规则示例**：

| 源组件 | 源端口 | 目标组件 | 目标端口 | 合法性 |
|--------|--------|----------|----------|--------|
| Web Chat Widget | text_out | Intent Classifier | text_in | ✅ |
| Intent Classifier | signal_out | Router | signal_in | ✅ |
| Vector Database | embedding_out | LLM (Large) | text_in | ❌ 需要经过检索器 |
| Hybrid Retriever | documents_out | LLM (Large) | context_in | ✅ |
| LLM (Large) | text_out | Output Guard | text_in | ✅ |

**不合法连线时**，系统会用红色虚线标示，并给出提示：

> ⚠️ Vector Database 不能直接连接 LLM。向量数据库存储的是 Embedding，需要先经过检索器（Hybrid Retriever）转换为文本文档，再传入 LLM 的 Context。

### 3.3 组件配置面板

点击画布上已放置的组件，右侧弹出配置面板。不同组件有不同的配置项：

**示例：Hybrid Retriever 配置面板**

```
┌────────────────────────────────┐
│ 🔍 Hybrid Retriever            │
│                                │
│ 检索策略                        │
│ ○ 纯向量检索                    │
│ ● 混合检索（向量 + BM25）        │
│ ○ 纯关键词检索                   │
│                                │
│ 向量权重   ████████░░  0.7      │
│ BM25 权重  ███░░░░░░░  0.3      │
│                                │
│ Top-K 返回数量  [5]  ▼          │
│                                │
│ 是否启用 Re-ranking              │
│ [✅] 启用   模型: Cohere  ▼     │
│                                │
│ ──────────────────             │
│ 💡 设计提示:                     │
│ 混合检索在产品型号、错误码等      │
│ 精确匹配场景表现更好。纯向量      │
│ 检索更适合语义模糊的问题。        │
│                                │
│ 📊 预估影响:                     │
│ 延迟: +15ms | 召回率: +12%      │
│ 成本: +$0.002/query             │
└────────────────────────────────┘
```

**示例：LLM (Large) 配置面板**

```
┌────────────────────────────────┐
│ 🧠 LLM (Large)                 │
│                                │
│ 模型选择                        │
│ ○ GPT-4o                       │
│ ● Claude Sonnet 4.5            │
│ ○ Claude Opus 4.5              │
│ ○ Gemini 2.0 Flash             │
│                                │
│ Temperature  ██░░░░░░░░  0.2   │
│ Max Tokens   [2048]            │
│                                │
│ 输出模式                        │
│ ○ 自由文本                      │
│ ● 结构化输出 (JSON Mode)        │
│ ○ 流式输出                      │
│                                │
│ Fallback 模型                   │
│ [✅] 启用   GPT-4o-mini  ▼     │
│ 超时阈值    [8] 秒              │
│                                │
│ 📊 预估影响:                     │
│ 延迟: ~1.2s | 质量: High       │
│ 成本: ~$0.015/call              │
└────────────────────────────────┘
```

---

## 四、题目数据结构设计

### 4.1 题目定义 Schema

每道题目用一个 JSON 结构定义，包含场景描述、约束条件、参考架构、评分规则：

```json
{
  "id": "cs-l2-intelligent-customer-service",
  "title": "设计一个多技能智能客服系统",
  "scenario": 1,
  "scenario_name": "智能客服系统",
  "level": 2,
  "mode_support": ["free_design", "fix_the_gap", "debug"],
  
  "description": {
    "background": "你所在的公司是一家智能硬件厂商，产品线包括安防摄像头、NVR、门铃等。当前客服系统以人工为主，日均处理 10,000+ 对话，人力成本持续上升。公司决定构建一个 AI 智能客服系统来提升效率。",
    "functional_requirements": [
      "产品咨询：用户询问产品功能、规格、价格",
      "故障排查：用户描述产品问题，系统引导排查并给出解决方案",
      "订单查询：用户查询订单状态、物流信息",
      "投诉处理：用户投诉产品质量或服务问题"
    ],
    "non_functional_requirements": {
      "scale": "日均 10,000 次对话，峰值 QPS 50",
      "latency": "首次响应 < 3 秒（非流式）或 < 500ms（流式首 token）",
      "accuracy": "意图识别准确率 > 90%，回答准确率 > 85%",
      "human_handoff_rate": "目标 < 25%（当前基线 47%）",
      "languages": "英语为主，支持中文、法语、德语",
      "cost": "每次对话成本 < $0.05"
    },
    "constraints": [
      "知识库包含 500 篇 FAQ + 200 份产品手册（PDF）+ 工单系统历史数据",
      "需要调用外部 API：订单管理系统、物流查询接口、CRM 系统",
      "必须在无法确定答案时转接人工，不允许胡编",
      "需要支持多轮对话，用户可能中途切换话题"
    ]
  },

  "key_dimensions": ["D1", "D3", "D5", "D7"],
  
  "reference_architecture": {
    "components": [
      {"id": "R-01", "x": 100, "y": 300, "config": {"type": "web_chat"}},
      {"id": "R-03", "x": 300, "y": 300, "config": {"method": "llm_classifier", "model": "gpt-4o-mini"}},
      {"id": "R-04", "x": 500, "y": 300, "config": {"routes": ["faq", "troubleshoot", "order", "complaint"]}},
      {"id": "K-03", "x": 500, "y": 100, "config": {"strategy": "hybrid", "vector_weight": 0.7}},
      {"id": "K-01", "x": 300, "y": 100, "config": {"provider": "milvus"}},
      {"id": "K-05", "x": 100, "y": 100, "config": {"chunking": "recursive", "chunk_size": 512}},
      {"id": "G-06", "x": 700, "y": 200, "config": {"framework": "langgraph"}},
      {"id": "G-01", "x": 700, "y": 400, "config": {"model": "claude-sonnet-4.5", "temperature": 0.1}},
      {"id": "G-08", "x": 900, "y": 100, "config": {"tools": ["order_api", "shipping_api", "crm_api"]}},
      {"id": "S-01", "x": 200, "y": 500, "config": {"checks": ["injection", "pii"]}},
      {"id": "S-02", "x": 900, "y": 500, "config": {"checks": ["toxicity", "brand", "hallucination"]}},
      {"id": "S-05", "x": 900, "y": 300, "config": {"threshold": 0.7}},
      {"id": "H-02", "x": 1100, "y": 400, "config": {"context_summary": true}},
      {"id": "H-06", "x": 1100, "y": 200, "config": {"levels": ["l1_ai", "l2_ai_human", "l3_human"]}},
      {"id": "M-01", "x": 500, "y": 500, "config": {"max_turns": 20}},
      {"id": "M-05", "x": 600, "y": 500, "config": {"token_budget": {"system": 1500, "history": 2000, "context": 3000, "generation": 1500}}},
      {"id": "O-01", "x": 700, "y": 600, "config": {"provider": "langfuse"}},
      {"id": "O-03", "x": 900, "y": 600, "config": {"golden_set_size": 200, "schedule": "daily"}}
    ],
    "connections": [
      {"from": "R-01", "to": "S-01"},
      {"from": "S-01", "to": "R-03"},
      {"from": "R-03", "to": "R-04"},
      {"from": "R-04", "to": "G-06", "label": "faq/troubleshoot"},
      {"from": "R-04", "to": "G-08", "label": "order_query"},
      {"from": "R-04", "to": "H-06", "label": "complaint"},
      {"from": "K-05", "to": "K-01"},
      {"from": "K-01", "to": "K-03"},
      {"from": "G-06", "to": "K-03", "label": "retrieval_node"},
      {"from": "G-06", "to": "G-01", "label": "generation_node"},
      {"from": "G-01", "to": "S-05"},
      {"from": "S-05", "to": "S-02", "label": "confidence >= 0.7"},
      {"from": "S-05", "to": "H-02", "label": "confidence < 0.7"},
      {"from": "S-02", "to": "R-01", "label": "response"},
      {"from": "M-01", "to": "M-05"},
      {"from": "M-05", "to": "G-01"},
      {"from": "O-01", "to": "O-03"}
    ]
  },

  "scoring_rules": {
    "functional_completeness": {
      "weight": 0.25,
      "checklist": [
        {"item": "有入口组件（Chat Widget / API Gateway）", "points": 5},
        {"item": "有意图识别组件", "points": 5},
        {"item": "有路由/分发机制", "points": 5},
        {"item": "有知识检索链路（至少包含向量库+检索器）", "points": 5},
        {"item": "有 LLM 生成组件", "points": 5}
      ]
    },
    "architecture_quality": {
      "weight": 0.30,
      "checklist": [
        {"item": "意图分类与 RAG 检索是分离的两个阶段", "points": 5},
        {"item": "使用了编排引擎（非直接硬编码链路）", "points": 5},
        {"item": "工具调用（订单/物流 API）有独立模块", "points": 5},
        {"item": "检索链路包含 Query 增强或 Re-ranking", "points": 4},
        {"item": "不同意图走不同处理链路（非单一管道）", "points": 4},
        {"item": "数据流方向合理，无环路或死路", "points": 7}
      ]
    },
    "tradeoff_awareness": {
      "weight": 0.20,
      "checklist": [
        {"item": "LLM 选型体现了成本/质量权衡（如路由用小模型，生成用大模型）", "points": 5},
        {"item": "检索策略选型有理由（如混合检索应对精确匹配需求）", "points": 5},
        {"item": "置信度阈值驱动转人工决策", "points": 5},
        {"item": "有成本控制机制（缓存/模型降级/Token 限制）", "points": 5}
      ]
    },
    "scalability": {
      "weight": 0.15,
      "checklist": [
        {"item": "多语言支持有明确方案", "points": 4},
        {"item": "架构可扩展新意图/新技能，无需重构核心链路", "points": 4},
        {"item": "有 Prompt 版本管理或动态配置能力", "points": 3},
        {"item": "考虑了峰值流量处理（限流/队列/弹性扩缩容）", "points": 4}
      ]
    },
    "observability": {
      "weight": 0.10,
      "checklist": [
        {"item": "有 LLM 调用链追踪", "points": 4},
        {"item": "有自动化评测机制（Golden Set / Eval）", "points": 3},
        {"item": "有业务指标监控（解决率/转人工率/满意度）", "points": 3}
      ]
    }
  },

  "fix_the_gap_config": {
    "removed_slots": ["R-03", "K-03", "S-05", "H-02", "G-06", "O-01"],
    "distractors": ["K-04", "G-07", "M-06", "I-04"]
  },

  "debug_config": {
    "bugs": [
      {
        "component": "G-01",
        "issue": "Temperature 设置为 0.9，导致客服回复不稳定",
        "fix": "将 Temperature 降至 0.1-0.3",
        "category": "config_error"
      },
      {
        "component": null,
        "issue": "缺少 Output Guard，LLM 可能输出不当内容或泄露内部信息",
        "fix": "在 LLM 输出后增加 Output Guard 组件",
        "category": "missing_component"
      },
      {
        "component": "K-01",
        "issue": "直接连接 LLM，跳过了检索器，导致无法做混合检索",
        "fix": "在 Vector Database 和 LLM 之间加入 Hybrid Retriever",
        "category": "wrong_connection"
      },
      {
        "component": "S-05",
        "issue": "置信度阈值设为 0.3，过低导致大量错误回答未被拦截",
        "fix": "将阈值调整到 0.65-0.75",
        "category": "config_error"
      },
      {
        "component": "R-04",
        "issue": "投诉意图直接走 AI 回复，未设置强制转人工",
        "fix": "投诉意图应直接路由到 Escalation Engine → Human Handoff",
        "category": "wrong_connection"
      }
    ]
  },

  "hints": [
    "想想：当用户问'我的订单到哪了'和'摄像头夜视不清楚'，系统需要走完全不同的处理链路",
    "47% 转人工率太高。置信度评分 + 分级处理可能是降低它的关键",
    "10,000 对话/天 × $0.05 = $500/天，模型选型直接影响月度成本"
  ],

  "knowledge_cards": ["D1-01", "D1-02", "D2-03", "D3-06", "D5-01", "D7-01"]
}
```

### 4.2 知识卡片 Schema

每张知识卡片提供一个设计维度下的具体知识点：

```json
{
  "id": "D2-03",
  "dimension": "D2",
  "title": "Embedding 模型选型指南",
  "difficulty": "intermediate",
  "content": {
    "summary": "选择 Embedding 模型需要权衡 4 个维度：检索质量、延迟、成本、多语言支持",
    "comparison_table": {
      "columns": ["模型", "维度", "MTEB 排名", "延迟", "成本", "多语言"],
      "rows": [
        ["OpenAI text-embedding-3-large", 3072, "Top 5", "~50ms", "$0.13/M tokens", "优"],
        ["Cohere embed-v3", 1024, "Top 10", "~30ms", "$0.10/M tokens", "优"],
        ["BGE-M3", 1024, "Top 10", "自托管", "服务器成本", "优"],
        ["E5-mistral-7b", 4096, "Top 3", "自托管(GPU)", "GPU成本", "良"]
      ]
    },
    "decision_guide": "API 快速启动选 OpenAI text-embedding-3-large。需要自托管且重视多语言选 BGE-M3。预算充足且追求极致质量选 E5-mistral-7b（需 GPU）。",
    "common_mistakes": [
      "选择了高维度模型但向量数据库未配置对应索引类型",
      "忽略了 Embedding 模型与查询语言的匹配性",
      "没有考虑 Embedding 更新时的全量重建成本"
    ]
  },
  "related_cards": ["D2-01", "D2-04", "D2-09"],
  "related_challenges": ["cs-l1-faq-bot", "cs-l2-intelligent-customer-service"]
}
```

---

## 五、AI 评审引擎设计

### 5.1 评审原理

评审引擎是本游戏的核心差异化能力。采用 **规则引擎 + LLM 评审** 双层架构：

```
┌─────────────────────────────────────────────────────────┐
│                    评审引擎架构                           │
│                                                         │
│  玩家提交的架构 JSON                                      │
│       │                                                 │
│       ├──→ Layer 1: 规则引擎（确定性检查，~50ms）          │
│       │     ├── 功能完整性检查（必要组件是否存在）           │
│       │     ├── 连线合法性检查（端口兼容性）                │
│       │     ├── 数据流连通性检查（无死路/孤岛）             │
│       │     └── 配置合理性检查（参数范围）                  │
│       │                                                 │
│       └──→ Layer 2: LLM 评审（深度分析，~3-5s）            │
│             ├── Trade-off 分析评估                        │
│             ├── 架构模式识别与建议                         │
│             ├── 遗漏维度提醒                               │
│             └── 个性化改进建议                             │
│                                                         │
│  合并输出 → 评分 + 详细反馈报告                            │
└─────────────────────────────────────────────────────────┘
```

### 5.2 Layer 1 规则引擎（确定性检查）

规则引擎负责快速、确定性的基础检查，不依赖 LLM：

```
规则类型 1：必要组件检查
  IF 题目类型 == "customer_service" AND level >= 2:
    REQUIRE: [入口组件, 意图分类器, 路由器, 检索器, LLM, 安全过滤器]
    WARN_IF_MISSING: [追踪器, 评测器, 缓存]

规则类型 2：连线合法性
  FOR EACH connection IN player_architecture:
    CHECK source.output_port_type COMPATIBLE_WITH target.input_port_type
    IF NOT compatible:
      REPORT error("不合法连线", source, target, suggestion)

规则类型 3：数据流完整性
  FOR EACH required_path IN题目.required_data_flows:
    CHECK path_exists(player_architecture, path.start, path.end)
    例如: user_input → intent_classifier → router 必须连通

规则类型 4：配置范围检查
  IF component.type == "LLM" AND component.temperature > 0.5:
    WARN "客服场景建议 Temperature < 0.3 以保证回复一致性"
  IF component.type == "confidence_scorer" AND component.threshold < 0.5:
    WARN "置信度阈值过低，可能放过大量低质回答"
```

### 5.3 Layer 2 LLM 评审（深度分析）

将玩家架构序列化为结构化描述，发送给 LLM 进行深度评审：

```
Prompt 模板（系统评审 Prompt）
─────────────────────────────

你是一位资深 AI 应用架构师，正在评审一位工程师的系统设计方案。

## 题目信息
{题目描述、需求、约束条件}

## 玩家提交的架构
组件列表：{组件 ID + 名称 + 配置}
连线关系：{连线列表}
规则引擎已检查结果：{Layer 1 的检查报告}

## 评审要求
请从以下维度评审该架构：

1. **架构合理性**（30分）：组件选型是否合适？数据流是否高效？
   有没有更好的架构模式？
   
2. **Trade-off 意识**（20分）：设计中是否体现了成本/延迟/质量
   的权衡？是否有过度设计或设计不足的地方？

3. **遗漏分析**：有哪些重要的设计点被忽略了？
   对比 {该题重点考察维度}，哪些维度没有被充分考虑？

4. **改进建议**：给出 3 条最重要的具体改进建议，
   每条说明"为什么"和"怎么改"。

## 输出格式
严格按以下 JSON 格式输出：
{
  "architecture_score": 0-30,
  "tradeoff_score": 0-20,
  "architecture_feedback": "...",
  "tradeoff_feedback": "...",
  "missed_points": ["..."],
  "top_3_improvements": [
    {"what": "...", "why": "...", "how": "..."}
  ],
  "overall_comment": "一段总结性评价"
}
```

### 5.4 评审结果呈现

评审完成后，生成一个可视化的反馈报告：

```
┌──────────────────────────────────────────────────────────┐
│                    评审报告                                │
│                                                          │
│  总分: 78/100  等级: A                                    │
│                                                          │
│  ██████████████████████░░░░  功能完整性 22/25             │
│  ████████████████████░░░░░░  架构合理性 24/30             │
│  █████████████░░░░░░░░░░░░  Trade-off   14/20            │
│  ███████████░░░░░░░░░░░░░░  可扩展性   11/15             │
│  ███████░░░░░░░░░░░░░░░░░░  可观测性    7/10             │
│                                                          │
│  ──────────────────────────────                          │
│                                                          │
│  ✅ 亮点                                                  │
│  · 意图分类 + 路由的两阶段设计很合理                         │
│  · 使用了 LangGraph DAG 编排，而非硬编码链路                 │
│  · 置信度评分驱动转人工决策，这是关键设计                     │
│                                                          │
│  ⚠️ 改进建议                                              │
│  1. 缺少语义缓存层：日均 10,000 对话中约 30% 是重复            │
│     问题，加入 Semantic Cache 可显著降低 LLM 调用成本         │
│  2. 检索链路没有 Query Rewrite：用户口语化表述会               │
│     降低检索召回率，建议在 Retriever 前加 Query Rewriter      │
│  3. 多语言方案不明确：当前架构未体现多语言处理               │
│     策略，建议在意图分类前加语言检测 + 查询翻译               │
│                                                          │
│  📚 推荐知识卡片                                          │
│  · D2-05 Query 增强技术                                   │
│  · D8-02 语义缓存策略                                     │
│  · D2-08 多模态/多语言检索                                │
│                                                          │
│  [查看参考架构]  [重新设计]  [下一题]                       │
└──────────────────────────────────────────────────────────┘
```

---

## 六、技术架构方案

### 6.1 整体技术栈

```
前端（浏览器端）
├── 框架: React 18 + TypeScript
├── 状态管理: Zustand（轻量，适合画布状态）
├── 画布引擎: React Flow（拖拽 + 连线 + 缩放）
├── UI 组件: Tailwind CSS + shadcn/ui
├── 动画: Framer Motion
└── 构建: Vite

后端（可选，MVP 阶段可纯前端）
├── API: Next.js API Routes 或 Cloudflare Workers
├── LLM 评审: Claude API (claude-sonnet-4-5)
├── 数据存储: 
│   ├── 题库: JSON 文件 / GitHub Repo（静态）
│   ├── 用户进度: localStorage（MVP） → Supabase（正式版）
│   └── 评审历史: Supabase / PlanetScale
└── 部署: Vercel / Cloudflare Pages
```

### 6.2 MVP 阶段架构（纯前端）

MVP 阶段可以做成纯前端应用，LLM 评审通过浏览器直接调用 API：

```
┌──────────────────────────────────────────────────┐
│                  浏览器                            │
│                                                  │
│  React App                                       │
│  ├── 题目选择页面                                  │
│  ├── 画布设计页面                                  │
│  │   ├── React Flow 画布                          │
│  │   ├── 左侧组件面板                              │
│  │   ├── 右侧配置面板                              │
│  │   └── 底部提示栏                                │
│  ├── 评审结果页面                                  │
│  └── 知识卡片页面                                  │
│                                                  │
│  评审流程:                                        │
│  1. 规则引擎（纯前端 JS，即时执行）                  │
│  2. LLM 评审（浏览器 → Claude API，需 API Key）     │
│                                                  │
│  数据存储:                                        │
│  · 题库: 打包在 /public/challenges/*.json          │
│  · 进度: localStorage                             │
│  · 评审历史: localStorage                          │
└──────────────────────────────────────────────────┘
```

### 6.3 正式版架构

```
┌────────────┐     ┌──────────────────┐     ┌──────────────┐
│  浏览器     │────→│  Next.js / Vercel │────→│  Claude API  │
│  React App  │←────│  API Routes      │←────│  Sonnet 4.5  │
└────────────┘     └────────┬─────────┘     └──────────────┘
                            │
                   ┌────────┴─────────┐
                   │  Supabase        │
                   │  ├── users       │
                   │  ├── progress    │
                   │  ├── submissions │
                   │  └── reviews     │
                   └──────────────────┘
```

### 6.4 核心数据模型

```sql
-- 用户表
users (
  id            UUID PRIMARY KEY,
  email         TEXT UNIQUE,
  display_name  TEXT,
  level         INT DEFAULT 1,        -- 当前等级 1-5
  xp            INT DEFAULT 0,        -- 经验值
  created_at    TIMESTAMP
)

-- 题目完成进度
progress (
  id            UUID PRIMARY KEY,
  user_id       UUID REFERENCES users,
  challenge_id  TEXT,                  -- 如 "cs-l2-intelligent-customer-service"
  mode          TEXT,                  -- free_design / fix_the_gap / debug
  best_score    INT,                   -- 历史最高分
  best_grade    TEXT,                  -- S/A/B/C/D
  attempts      INT DEFAULT 0,
  completed_at  TIMESTAMP,
  UNIQUE(user_id, challenge_id, mode)
)

-- 提交记录
submissions (
  id            UUID PRIMARY KEY,
  user_id       UUID REFERENCES users,
  challenge_id  TEXT,
  mode          TEXT,
  architecture  JSONB,                 -- 玩家提交的架构 JSON
  rule_result   JSONB,                 -- 规则引擎检查结果
  llm_review    JSONB,                 -- LLM 评审结果
  total_score   INT,
  grade         TEXT,
  created_at    TIMESTAMP
)

-- 知识卡片阅读记录
card_reads (
  user_id       UUID REFERENCES users,
  card_id       TEXT,                  -- 如 "D2-03"
  read_at       TIMESTAMP,
  PRIMARY KEY (user_id, card_id)
)
```

---

## 七、页面与交互设计

### 7.1 页面结构

```
/                         首页（产品介绍 + 开始按钮）
/challenges               题目列表页（6 大场景 × 3 难度）
/challenges/:id           题目详情页（需求描述 + 选择模式）
/play/:id/:mode           游戏主页面（画布 + 组件面板 + 配置）
/play/:id/:mode/review    评审结果页
/knowledge                知识卡片库
/knowledge/:id            单张知识卡片详情
/profile                  个人中心（等级 / 进度 / 历史）
```

### 7.2 游戏主页面布局

```
┌──────────────────────────────────────────────────────────────────┐
│  🎮 AI System Design Game    [cs-L2] 多技能智能客服    ⏱ 32:15   │
├──────────┬───────────────────────────────────────┬───────────────┤
│          │                                       │               │
│ 组件面板  │            画布区域                    │  配置面板      │
│ (左侧)   │     (React Flow 拖拽画布)             │  (右侧)       │
│          │                                       │               │
│ ┌──────┐ │   ┌───┐    ┌───┐    ┌───┐            │ ┌───────────┐ │
│ │ 搜索 │ │   │R01│───→│R03│───→│R04│──→...      │ │ 组件名称  │ │
│ └──────┘ │   └───┘    └───┘    └───┘            │ │           │ │
│          │      ↑                                │ │ 配置项1   │ │
│ ▸ 入口   │   ┌───┐    ┌───┐                      │ │ 配置项2   │ │
│   💬 Chat │   │K05│───→│K01│───→┌───┐            │ │ ...       │ │
│   🚪 API  │   └───┘    └───┘   │K03│            │ │           │ │
│          │                     └───┘            │ │ 💡 提示   │ │
│ ▸ 检索   │                                       │ │ 📊 影响   │ │
│   🗄️ VDB │                                       │ └───────────┘ │
│   🔍 混合 │                                       │               │
│   ...    │                                       │               │
│          │                                       │               │
│ ▸ 生成   │                                       │               │
│ ▸ 安全   │                                       │               │
│ ▸ 人机   │                                       │               │
│ ▸ 记忆   │                                       │               │
│ ▸ 监控   │                                       │               │
│ ▸ 基础设施│                                       │               │
│          │                                       │               │
├──────────┴───────────────────────────────────────┴───────────────┤
│  📋 需求面板(可折叠)  │  💡 提示 (0/3 已用)  │  [提交评审]        │
│  · 功能需求列表       │                      │                   │
│  · 非功能需求         │                      │                   │
│  · 约束条件           │                      │                   │
└──────────────────────────────────────────────────────────────────┘
```

### 7.3 关键交互设计

#### 拖拽放置

```
交互流程:
1. 鼠标悬停组件 → 显示组件简介 tooltip
2. 拖拽组件到画布 → 组件半透明跟随鼠标
3. 释放到画布 → 组件就位 + 弹出快速配置气泡
4. 组件就位后显示输入/输出端口（小圆点）
5. 从输出端口拖拽到另一组件输入端口 → 创建连线
6. 连线实时校验：合法=蓝色实线，不合法=红色虚线+提示
```

#### 实时反馈机制

```
反馈触发时机:
├── 放置组件时 → 检查与已有组件的关系提示
│   "你放置了 Vector Database，通常还需要 Document Processor 来处理原始文档"
│
├── 建立连线时 → 即时校验端口兼容性
│   "✅ Hybrid Retriever → LLM: 检索文档将作为 Context 传入"
│   "❌ Vector DB → LLM: 向量数据库不能直接连接 LLM"
│
├── 修改配置时 → 显示影响预估
│   "Temperature 0.1 → 0.8: 创造性↑ 一致性↓ 适合创意场景而非客服"
│
└── 连接 3+ 组件后 → 阶段性检查
    "你已搭建了基础检索链路，但还缺少安全过滤组件"
```

#### 提示系统

每道题提供 3 个递进提示，玩家自主选择是否查看（使用提示不扣分但会在记录中标注）：

```
提示 1（方向性）: "想想：这个系统最关键的设计决策是什么？先从核心数据流开始。"
提示 2（具体化）: "当用户问'我的订单到哪了'vs'摄像头夜视不清楚'，你需要不同的处理链路。"
提示 3（解决方案）: "考虑使用 LangGraph 的条件路由节点，基于意图分类结果分发到不同的子图。"
```

---

## 八、填空模式 & 故障排查模式 详细设计

### 8.1 填空模式（Fix the Gap）

```
界面差异（vs 自由设计模式）:
├── 画布预加载了完整架构的"骨架"，部分组件被替换为灰色空槽位
├── 空槽位显示 "?" 图标 + 虚线边框
├── 左侧组件面板只显示候选组件（正确答案 + 干扰项）
├── 右侧面板显示该槽位的上下文提示（前后连接了什么组件）
└── 提交后逐个揭晓：绿色 = 正确，红色 = 错误 + 正确答案 + 解释

评分规则:
├── 每个空位等分（如 6 个空位，每个约 16.7 分）
├── 放入正确组件 = 满分
├── 放入同类别但不最优的组件 = 半分 + 解释为什么另一个更好
└── 放入完全错误的组件 = 0 分 + 详细解释
```

**干扰项设计原则**：

| 干扰策略 | 示例 |
|----------|------|
| 同类别但不适用 | 空位应放 Hybrid Retriever，干扰项给 Knowledge Graph |
| 过度设计 | 空位应放 LLM (Small)，干扰项给 LLM (Large) |
| 缺少前置条件 | 空位应放 Document Processor，干扰项给 Re-ranker |
| 功能相似但场景不同 | 空位应放 Human Handoff (Warm)，干扰项给 Human Handoff (Cold) |

### 8.2 故障排查模式（Debug the Architecture）

```
界面差异（vs 自由设计模式）:
├── 画布显示一个完整的（有缺陷的）架构，所有组件可点击
├── 顶部显示"症状描述"卡片（如"用户投诉 AI 胡说八道"）
├── 点击组件 → 弹出选项: [正常] [配置错误] [应删除] [应替换为...]
├── 点击连线 → 弹出选项: [正常] [应断开] [应重新连接到...]
├── 点击画布空白区域 → [此处缺少组件...]
└── 底部显示"已发现 bug" 清单（0/N）

评分规则:
├── 每个 bug 独立评分
│   ├── 正确识别问题位置 = 40%
│   ├── 正确诊断问题类型 = 30%
│   └── 提出有效修复方案 = 30%
├── 发现隐藏 bug（题目未明示的改进点）= 额外加分
└── 误报（标记正常组件为有 bug）= 不扣分但影响效率评价
```

---

## 九、知识卡片系统设计

### 9.1 卡片交互设计

知识卡片采用"闪卡"风格，支持翻转交互：

```
┌─────────────────────────────────┐
│  D2-03  Embedding 模型选型指南    │  ← 正面: 标题 + 概要
│                                 │
│  选择 Embedding 模型需要权衡:     │
│  · 检索质量                      │
│  · 延迟与吞吐                    │
│  · 成本                          │
│  · 多语言支持                    │
│                                 │
│         [翻转查看详情]            │
└─────────────────────────────────┘

                ↕ 翻转

┌─────────────────────────────────┐
│  模型对比表                      │  ← 背面: 详细内容
│  ┌─────────────────────────┐    │
│  │ OpenAI-3-large │ 3072维  │    │
│  │ Cohere-v3      │ 1024维  │    │
│  │ BGE-M3         │ 1024维  │    │
│  └─────────────────────────┘    │
│                                 │
│  决策指南:                       │
│  API 快速启动 → OpenAI           │
│  自托管+多语言 → BGE-M3          │
│  极致质量 → E5-mistral-7b        │
│                                 │
│  常见错误: ...                   │
│                                 │
│  [关联题目]  [关联卡片]           │
└─────────────────────────────────┘
```

### 9.2 卡片与题目的关联

```
触发机制:
├── 题目开始前: 显示推荐预习卡片列表
├── 设计过程中: 放置组件时，相关卡片在底部浮现
├── 评审结束后: 针对失分项推荐学习卡片
└── 知识库浏览: 按维度分类浏览所有卡片
```

---

## 十、开发路线图

### Phase 0：内容准备（第 1-2 周）

```
目标: 完成核心内容，不写任何代码
├── [ ] 完成场景 1（智能客服）三个难度的完整题目定义 JSON
├── [ ] 完成 D1-D4 各 5 张知识卡片（共 20 张）
├── [ ] 设计 65 个组件的图标与端口定义
└── [ ] 产出物: /content/challenges/*.json + /content/cards/*.json
```

### Phase 1：MVP 原型（第 3-4 周）

```
目标: 可玩的单场景原型（纯前端）
├── [ ] React + React Flow 画布搭建
├── [ ] 组件面板（仅类别 1-3，约 24 个组件）
├── [ ] 拖拽放置 + 连线交互
├── [ ] 基础配置面板
├── [ ] 规则引擎（Layer 1 评审）
├── [ ] 场景 1-L1 可完整游玩
└── [ ] 产出物: 可部署到 Vercel 的 React 应用
```

### Phase 2：AI 评审 + 填空模式（第 5-6 周）

```
目标: 加入 LLM 评审和第二种游戏模式
├── [ ] 集成 Claude API（浏览器直连或 API Route 代理）
├── [ ] 评审结果页面（分数 + 反馈 + 推荐卡片）
├── [ ] 填空模式（Fix the Gap）实现
├── [ ] 场景 1 全部三个难度可玩
├── [ ] 知识卡片浏览页面
└── [ ] 用户进度存储（localStorage）
```

### Phase 3：完善体验（第 7-8 周）

```
目标: 完整的游戏体验
├── [ ] 故障排查模式（Debug the Architecture）
├── [ ] 成长等级系统
├── [ ] 实时反馈提示（放置组件时的上下文提示）
├── [ ] 组件搜索与过滤
├── [ ] 场景 2（RAG 知识库）题目上线
├── [ ] 场景 3（AI 编程助手）题目上线
└── [ ] 移动端响应式适配（只读模式）
```

### Phase 4：社区与扩展（第 9-12 周）

```
目标: 用户系统 + 社区功能
├── [ ] 用户注册/登录（Supabase Auth）
├── [ ] 提交历史与回放
├── [ ] 排行榜
├── [ ] 社区投稿题目
├── [ ] 场景 4-6 题目上线
├── [ ] 完整知识卡片库（80 张）
└── [ ] 分享功能（生成架构图图片分享到社交媒体）
```

---

## 十一、关键技术决策备忘

### 11.1 为什么选 React Flow

| 备选方案 | 优点 | 缺点 | 结论 |
|----------|------|------|------|
| React Flow | 成熟、社区大、自定义节点容易 | 免费版有 logo 水印 | ✅ 选用（Pro 版可去水印） |
| xyflow | React Flow 的底层库 | 需要更多自定义工作 | 备选 |
| D3.js | 灵活度最高 | 开发量大，需从零构建交互 | ❌ |
| Excalidraw | 手绘风好看 | 不适合结构化节点编排 | ❌ |
| Mermaid | 声明式简单 | 无法拖拽交互 | ❌ |

### 11.2 LLM 评审的成本控制

```
成本预估（Claude Sonnet 4.5）:
├── 输入: ~2,000 tokens（题目描述 + 架构 JSON + Prompt）
├── 输出: ~800 tokens（评审 JSON）
├── 单次成本: ~$0.012
├── 日均 100 次评审 = $1.2/天 ≈ $36/月
└── 优化: 规则引擎拦截明显不合格的提交，减少 LLM 调用

缓存策略:
├── 相同架构 JSON hash → 命中缓存直接返回
└── 缓存有效期: 7 天（题目更新后失效）
```

### 11.3 自用 vs 开源

```
建议策略:
Phase 0-2: 自用 + 私有仓库（快速迭代验证）
Phase 3:   小范围内测（团队内 + AI 社区）
Phase 4:   开源核心引擎 + 题库，收集社区贡献
           商业化可选: Pro 版（更多题目/无限评审/团队功能）
```

---

## 十二、与知识体系的映射关系

本游戏与前序文档《AI 应用系统设计：题库与知识体系框架》的映射关系：

| 知识体系模块 | 游戏中的体现 |
|-------------|-------------|
| 8 大设计维度 | 8 大组件分类 + 评分维度 |
| 6 大场景 × 3 难度 | 18 道题目（Phase 0-4 逐步上线） |
| 标准答题结构 | 参考架构 JSON + 评审报告结构 |
| 知识卡片 | 闪卡系统（关联题目 + 关联组件） |
| Trade-off 分析 | 组件配置面板的"预估影响" + LLM 评审的权衡分析 |
| 与实际工作映射 | 题目场景直接对标真实项目（客服/RAG/Code Review） |

---

*本文档为 v0.1 版本，随开发推进持续更新。*
