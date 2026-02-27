import type { Challenge } from '@/types';

export const challenges: Challenge[] = [
  // ===== Scenario 1: Intelligent Customer Service =====
  {
    id: 'cs-l1-faq-bot',
    title: '设计一个 FAQ 问答机器人',
    scenario: 1,
    scenario_name: '智能客服系统',
    level: 1,
    mode_support: ['free_design', 'fix_the_gap'],
    description: {
      background: '你所在的公司是一家智能硬件厂商。目前客户最常见的问题是产品功能咨询和基础故障排查。公司有一份包含 200 条 FAQ 的知识库。你需要设计一个简单的 FAQ 问答机器人来自动回答这些常见问题。',
      functional_requirements: [
        '用户通过网页聊天窗口输入问题',
        '系统从 FAQ 知识库中检索最相关的答案',
        '如果找到匹配的 FAQ，返回答案',
        '如果无法确定答案，告知用户并建议联系人工客服',
      ],
      non_functional_requirements: {
        scale: '日均 2,000 次对话',
        latency: '响应时间 < 3 秒',
        accuracy: '回答准确率 > 80%',
        cost: '每次对话成本 < $0.02',
      },
      constraints: [
        '知识库为 200 条 FAQ（问答对格式）',
        '单轮对话即可，无需多轮',
        '仅需支持英语',
      ],
    },
    key_dimensions: ['D1', 'D2'],
    reference_architecture: {
      components: [
        { id: 'R-01', x: 100, y: 250, config: { type: 'web_chat' } },
        { id: 'K-05', x: 100, y: 100, config: { chunking: 'recursive', chunk_size: 512 } },
        { id: 'K-01', x: 300, y: 100, config: { provider: 'chroma' } },
        { id: 'K-03', x: 500, y: 100, config: { strategy: 'hybrid', vector_weight: 0.7 } },
        { id: 'G-02', x: 500, y: 250, config: { model: 'gpt-4o-mini', temperature: 0.1 } },
        { id: 'S-01', x: 300, y: 250, config: { checks: ['injection'] } },
      ],
      connections: [
        { from: 'R-01', to: 'S-01' },
        { from: 'S-01', to: 'G-02' },
        { from: 'K-05', to: 'K-01' },
        { from: 'K-01', to: 'K-03' },
        { from: 'K-03', to: 'G-02', label: 'context' },
      ],
    },
    scoring_rules: {
      functional_completeness: {
        weight: 0.25,
        checklist: [
          { item: '有入口组件（Chat Widget / API Gateway）', points: 8 },
          { item: '有知识检索链路（至少包含向量库+检索器）', points: 8 },
          { item: '有 LLM 生成组件', points: 9 },
        ],
      },
      architecture_quality: {
        weight: 0.30,
        checklist: [
          { item: '文档处理管线 → 向量库 → 检索器的链路完整', points: 10 },
          { item: '检索结果作为 Context 传入 LLM', points: 10 },
          { item: '数据流方向合理，无环路', points: 10 },
        ],
      },
      tradeoff_awareness: {
        weight: 0.20,
        checklist: [
          { item: '选用小模型（成本考虑）', points: 10 },
          { item: '有基础安全过滤', points: 10 },
        ],
      },
      scalability: {
        weight: 0.15,
        checklist: [
          { item: '架构可扩展为多轮对话', points: 8 },
          { item: '检索策略可升级', points: 7 },
        ],
      },
      observability: {
        weight: 0.10,
        checklist: [
          { item: '有基础日志或追踪', points: 10 },
        ],
      },
    },
    fix_the_gap_config: {
      removed_slots: ['K-03', 'G-02', 'S-01'],
      distractors: ['K-04', 'G-01', 'G-07'],
    },
    hints: [
      '从最简单的 RAG 架构开始思考：用户输入 → 检索 → 生成',
      'FAQ 场景下 200 条数据量不大，选择合适的检索策略很重要',
      '考虑成本：日均 2000 次对话，每次 $0.02 以内，选模型时要权衡',
    ],
    knowledge_cards: ['D1-01', 'D2-01', 'D2-03'],
  },

  {
    id: 'cs-l2-intelligent-customer-service',
    title: '设计一个多技能智能客服系统',
    scenario: 1,
    scenario_name: '智能客服系统',
    level: 2,
    mode_support: ['free_design', 'fix_the_gap', 'debug'],
    description: {
      background: '你所在的公司是一家智能硬件厂商，产品线包括安防摄像头、NVR、门铃等。当前客服系统以人工为主，日均处理 10,000+ 对话，人力成本持续上升。公司决定构建一个 AI 智能客服系统来提升效率。',
      functional_requirements: [
        '产品咨询：用户询问产品功能、规格、价格',
        '故障排查：用户描述产品问题，系统引导排查并给出解决方案',
        '订单查询：用户查询订单状态、物流信息',
        '投诉处理：用户投诉产品质量或服务问题',
      ],
      non_functional_requirements: {
        scale: '日均 10,000 次对话，峰值 QPS 50',
        latency: '首次响应 < 3 秒（非流式）或 < 500ms（流式首 token）',
        accuracy: '意图识别准确率 > 90%，回答准确率 > 85%',
        human_handoff_rate: '目标 < 25%（当前基线 47%）',
        languages: '英语为主，支持中文、法语、德语',
        cost: '每次对话成本 < $0.05',
      },
      constraints: [
        '知识库包含 500 篇 FAQ + 200 份产品手册（PDF）+ 工单系统历史数据',
        '需要调用外部 API：订单管理系统、物流查询接口、CRM 系统',
        '必须在无法确定答案时转接人工，不允许胡编',
        '需要支持多轮对话，用户可能中途切换话题',
      ],
    },
    key_dimensions: ['D1', 'D3', 'D5', 'D7'],
    reference_architecture: {
      components: [
        { id: 'R-01', x: 100, y: 300, config: { type: 'web_chat' } },
        { id: 'R-03', x: 300, y: 300, config: { method: 'llm_classifier', model: 'gpt-4o-mini' } },
        { id: 'R-04', x: 500, y: 300, config: { routes: ['faq', 'troubleshoot', 'order', 'complaint'] } },
        { id: 'K-03', x: 500, y: 100, config: { strategy: 'hybrid', vector_weight: 0.7 } },
        { id: 'K-01', x: 300, y: 100, config: { provider: 'milvus' } },
        { id: 'K-05', x: 100, y: 100, config: { chunking: 'recursive', chunk_size: 512 } },
        { id: 'G-06', x: 700, y: 200, config: { framework: 'langgraph' } },
        { id: 'G-01', x: 700, y: 400, config: { model: 'claude-sonnet-4.5', temperature: 0.1 } },
        { id: 'G-08', x: 900, y: 100, config: { tools: ['order_api', 'shipping_api', 'crm_api'] } },
        { id: 'S-01', x: 200, y: 500, config: { checks: ['injection', 'pii'] } },
        { id: 'S-02', x: 900, y: 500, config: { checks: ['toxicity', 'brand', 'hallucination'] } },
        { id: 'S-05', x: 900, y: 300, config: { threshold: 0.7 } },
        { id: 'H-02', x: 1100, y: 400, config: { context_summary: true } },
        { id: 'H-06', x: 1100, y: 200, config: { levels: ['l1_ai', 'l2_ai_human', 'l3_human'] } },
        { id: 'M-01', x: 500, y: 500, config: { max_turns: 20 } },
        { id: 'M-05', x: 600, y: 500, config: { token_budget: { system: 1500, history: 2000, context: 3000, generation: 1500 } } },
        { id: 'O-01', x: 700, y: 600, config: { provider: 'langfuse' } },
        { id: 'O-03', x: 900, y: 600, config: { golden_set_size: 200, schedule: 'daily' } },
      ],
      connections: [
        { from: 'R-01', to: 'S-01' },
        { from: 'S-01', to: 'R-03' },
        { from: 'R-03', to: 'R-04' },
        { from: 'R-04', to: 'G-06', label: 'faq/troubleshoot' },
        { from: 'R-04', to: 'G-08', label: 'order_query' },
        { from: 'R-04', to: 'H-06', label: 'complaint' },
        { from: 'K-05', to: 'K-01' },
        { from: 'K-01', to: 'K-03' },
        { from: 'G-06', to: 'K-03', label: 'retrieval_node' },
        { from: 'G-06', to: 'G-01', label: 'generation_node' },
        { from: 'G-01', to: 'S-05' },
        { from: 'S-05', to: 'S-02', label: 'confidence >= 0.7' },
        { from: 'S-05', to: 'H-02', label: 'confidence < 0.7' },
        { from: 'S-02', to: 'R-01', label: 'response' },
        { from: 'M-01', to: 'M-05' },
        { from: 'M-05', to: 'G-01' },
        { from: 'O-01', to: 'O-03' },
      ],
    },
    scoring_rules: {
      functional_completeness: {
        weight: 0.25,
        checklist: [
          { item: '有入口组件（Chat Widget / API Gateway）', points: 5 },
          { item: '有意图识别组件', points: 5 },
          { item: '有路由/分发机制', points: 5 },
          { item: '有知识检索链路（至少包含向量库+检索器）', points: 5 },
          { item: '有 LLM 生成组件', points: 5 },
        ],
      },
      architecture_quality: {
        weight: 0.30,
        checklist: [
          { item: '意图分类与 RAG 检索是分离的两个阶段', points: 5 },
          { item: '使用了编排引擎（非直接硬编码链路）', points: 5 },
          { item: '工具调用（订单/物流 API）有独立模块', points: 5 },
          { item: '检索链路包含 Query 增强或 Re-ranking', points: 4 },
          { item: '不同意图走不同处理链路（非单一管道）', points: 4 },
          { item: '数据流方向合理，无环路或死路', points: 7 },
        ],
      },
      tradeoff_awareness: {
        weight: 0.20,
        checklist: [
          { item: 'LLM 选型体现了成本/质量权衡', points: 5 },
          { item: '检索策略选型有理由', points: 5 },
          { item: '置信度阈值驱动转人工决策', points: 5 },
          { item: '有成本控制机制（缓存/模型降级/Token 限制）', points: 5 },
        ],
      },
      scalability: {
        weight: 0.15,
        checklist: [
          { item: '多语言支持有明确方案', points: 4 },
          { item: '架构可扩展新意图/新技能', points: 4 },
          { item: '有 Prompt 版本管理或动态配置能力', points: 3 },
          { item: '考虑了峰值流量处理', points: 4 },
        ],
      },
      observability: {
        weight: 0.10,
        checklist: [
          { item: '有 LLM 调用链追踪', points: 4 },
          { item: '有自动化评测机制', points: 3 },
          { item: '有业务指标监控', points: 3 },
        ],
      },
    },
    fix_the_gap_config: {
      removed_slots: ['R-03', 'K-03', 'S-05', 'H-02', 'G-06', 'O-01'],
      distractors: ['K-04', 'G-07', 'M-06', 'I-04'],
    },
    debug_config: {
      bugs: [
        {
          component: 'G-01',
          issue: 'Temperature 设置为 0.9，导致客服回复不稳定',
          fix: '将 Temperature 降至 0.1-0.3',
          category: 'config_error',
        },
        {
          component: null,
          issue: '缺少 Output Guard，LLM 可能输出不当内容或泄露内部信息',
          fix: '在 LLM 输出后增加 Output Guard 组件',
          category: 'missing_component',
        },
        {
          component: 'K-01',
          issue: '直接连接 LLM，跳过了检索器，导致无法做混合检索',
          fix: '在 Vector Database 和 LLM 之间加入 Hybrid Retriever',
          category: 'wrong_connection',
        },
        {
          component: 'S-05',
          issue: '置信度阈值设为 0.3，过低导致大量错误回答未被拦截',
          fix: '将阈值调整到 0.65-0.75',
          category: 'config_error',
        },
        {
          component: 'R-04',
          issue: '投诉意图直接走 AI 回复，未设置强制转人工',
          fix: '投诉意图应直接路由到 Escalation Engine → Human Handoff',
          category: 'wrong_connection',
        },
      ],
    },
    hints: [
      '想想：当用户问"我的订单到哪了"和"摄像头夜视不清楚"，系统需要走完全不同的处理链路',
      '47% 转人工率太高。置信度评分 + 分级处理可能是降低它的关键',
      '10,000 对话/天 x $0.05 = $500/天，模型选型直接影响月度成本',
    ],
    knowledge_cards: ['D1-01', 'D1-02', 'D2-03', 'D3-06', 'D5-01', 'D7-01'],
  },

  {
    id: 'cs-l3-enterprise-customer-service',
    title: '设计企业级全渠道智能客服平台',
    scenario: 1,
    scenario_name: '智能客服系统',
    level: 3,
    mode_support: ['free_design', 'debug'],
    description: {
      background: '公司业务已扩展到全球市场，需要一个企业级智能客服平台，支持多渠道（Web、App、邮件、社交媒体）接入，服务多语言用户，并与现有 CRM、ERP 系统深度集成。同时需要满足 GDPR 等合规要求。',
      functional_requirements: [
        '多渠道统一接入（Web Chat、Mobile App、Email、Social Media）',
        '多语言自动识别和处理（支持 10+ 语言）',
        '复杂多轮对话，支持话题切换和上下文保持',
        'AI 与人工无缝协作，包括 AI 辅助人工回复',
        '深度集成 CRM/ERP/工单系统',
        '实时数据分析和报表',
      ],
      non_functional_requirements: {
        scale: '日均 100,000 次对话，峰值 QPS 500',
        latency: '流式首 token < 300ms',
        accuracy: '端到端解决率 > 75%',
        availability: '99.9% SLA',
        compliance: 'GDPR、SOC2 合规',
        cost: '每次对话成本 < $0.03（规模效应）',
      },
      constraints: [
        '多数据源：知识库、产品手册、历史工单、FAQ、社区帖子',
        '需要自托管 LLM 以满足数据主权要求（欧洲用户）',
        '需要 A/B 测试框架来持续优化',
        '必须支持审计日志和数据溯源',
        '需要灾备和故障自动切换',
      ],
    },
    key_dimensions: ['D1', 'D2', 'D3', 'D4', 'D5', 'D6', 'D7', 'D8'],
    reference_architecture: {
      components: [
        { id: 'R-02', x: 50, y: 300, config: { rate_limit: 500 } },
        { id: 'I-01', x: 200, y: 300, config: { algorithm: 'least_connections' } },
        { id: 'I-05', x: 200, y: 150, config: { limit: 500 } },
        { id: 'S-01', x: 350, y: 300, config: { checks: ['injection', 'pii'] } },
        { id: 'R-03', x: 500, y: 300, config: { method: 'llm_classifier' } },
        { id: 'R-05', x: 650, y: 300, config: { levels: 3 } },
        { id: 'K-05', x: 100, y: 50, config: { chunking: 'semantic', chunk_size: 512 } },
        { id: 'K-01', x: 300, y: 50, config: { provider: 'milvus', dimensions: 1536 } },
        { id: 'K-03', x: 500, y: 50, config: { strategy: 'hybrid', vector_weight: 0.7 } },
        { id: 'K-06', x: 350, y: 50, config: { method: 'multi_query' } },
        { id: 'K-07', x: 650, y: 50, config: { model: 'cohere' } },
        { id: 'K-08', x: 200, y: 50, config: { similarity_threshold: 0.95 } },
        { id: 'G-06', x: 800, y: 200, config: { framework: 'langgraph' } },
        { id: 'G-01', x: 800, y: 400, config: { model: 'claude-sonnet-4.5', temperature: 0.1 } },
        { id: 'G-03', x: 950, y: 400, config: { model: 'llama-3.1-70b' } },
        { id: 'G-08', x: 950, y: 100, config: { tools: ['order_api', 'crm_api', 'erp_api'] } },
        { id: 'S-02', x: 1100, y: 400, config: { checks: ['toxicity', 'brand', 'pii', 'compliance'] } },
        { id: 'S-05', x: 1100, y: 300, config: { threshold: 0.75 } },
        { id: 'H-02', x: 1250, y: 400, config: { context_summary: true, priority: 'high' } },
        { id: 'H-03', x: 1250, y: 200, config: { mode: 'suggest' } },
        { id: 'H-06', x: 1250, y: 300, config: { levels: ['l1_ai', 'l2_ai_human', 'l3_human'] } },
        { id: 'M-01', x: 600, y: 500, config: { max_turns: 50 } },
        { id: 'M-02', x: 750, y: 500, config: { trigger: 'every_5_turns' } },
        { id: 'M-05', x: 900, y: 500, config: {} },
        { id: 'O-01', x: 600, y: 650, config: { provider: 'langfuse' } },
        { id: 'O-03', x: 800, y: 650, config: { golden_set_size: 500, schedule: 'daily' } },
        { id: 'O-04', x: 1000, y: 650, config: { traffic_split: 0.1 } },
        { id: 'O-06', x: 1200, y: 650, config: { channel: 'pagerduty' } },
      ],
      connections: [
        { from: 'R-02', to: 'I-01' },
        { from: 'I-01', to: 'S-01' },
        { from: 'I-05', to: 'I-01' },
        { from: 'S-01', to: 'R-03' },
        { from: 'R-03', to: 'R-05' },
        { from: 'R-05', to: 'G-06' },
        { from: 'K-05', to: 'K-01' },
        { from: 'K-01', to: 'K-03' },
        { from: 'K-06', to: 'K-03' },
        { from: 'K-03', to: 'K-07' },
        { from: 'K-08', to: 'G-01' },
        { from: 'G-06', to: 'K-06', label: 'retrieval' },
        { from: 'G-06', to: 'G-01', label: 'generation' },
        { from: 'G-06', to: 'G-08', label: 'tool_call' },
        { from: 'G-01', to: 'S-05' },
        { from: 'G-03', to: 'S-05', label: 'EU users' },
        { from: 'S-05', to: 'S-02', label: 'high confidence' },
        { from: 'S-05', to: 'H-06', label: 'low confidence' },
        { from: 'S-02', to: 'R-02', label: 'response' },
        { from: 'H-06', to: 'H-02' },
        { from: 'H-06', to: 'H-03' },
        { from: 'M-01', to: 'M-02' },
        { from: 'M-02', to: 'M-05' },
        { from: 'M-05', to: 'G-01' },
        { from: 'O-01', to: 'O-03' },
        { from: 'O-03', to: 'O-04' },
        { from: 'O-01', to: 'O-06' },
      ],
    },
    scoring_rules: {
      functional_completeness: {
        weight: 0.25,
        checklist: [
          { item: '多渠道入口统一接入', points: 4 },
          { item: '意图识别 + 多级路由', points: 4 },
          { item: '完整 RAG 链路含 Query 增强', points: 4 },
          { item: '多 LLM 支持（含自托管）', points: 4 },
          { item: '工具调用集成', points: 4 },
          { item: '人机协作机制', points: 5 },
        ],
      },
      architecture_quality: {
        weight: 0.30,
        checklist: [
          { item: 'DAG 编排引擎管理复杂流程', points: 5 },
          { item: '多级级联路由', points: 4 },
          { item: 'Query 改写 + Re-ranking 优化检索', points: 5 },
          { item: '语义缓存降低成本', points: 4 },
          { item: '数据流无死路和孤岛', points: 6 },
          { item: '安全组件完整（输入+输出）', points: 6 },
        ],
      },
      tradeoff_awareness: {
        weight: 0.20,
        checklist: [
          { item: '多模型策略（大小模型+自托管）', points: 5 },
          { item: '数据主权方案', points: 5 },
          { item: '成本优化机制', points: 5 },
          { item: '分级升级和转人工策略', points: 5 },
        ],
      },
      scalability: {
        weight: 0.15,
        checklist: [
          { item: '负载均衡和限流', points: 5 },
          { item: '多语言处理方案', points: 5 },
          { item: 'A/B 测试支持', points: 5 },
        ],
      },
      observability: {
        weight: 0.10,
        checklist: [
          { item: '全链路追踪', points: 3 },
          { item: '自动化评测', points: 3 },
          { item: 'A/B 测试框架', points: 2 },
          { item: '告警系统', points: 2 },
        ],
      },
    },
    debug_config: {
      bugs: [
        {
          component: 'G-01',
          issue: 'Temperature 设置为 0.8，企业客服场景需要更低的温度',
          fix: '将 Temperature 设为 0.1',
          category: 'config_error',
        },
        {
          component: null,
          issue: '缺少 Rate Limiter，高峰期可能导致系统过载',
          fix: '在 API Gateway 后添加限流器',
          category: 'missing_component',
        },
        {
          component: null,
          issue: '欧洲用户数据未走自托管模型，违反 GDPR',
          fix: '添加区域路由，欧洲用户走自托管 LLM',
          category: 'wrong_connection',
        },
        {
          component: 'K-03',
          issue: '向量权重设为 1.0，纯向量检索无法处理精确匹配场景',
          fix: '使用混合检索，向量权重 0.7，BM25 权重 0.3',
          category: 'config_error',
        },
      ],
    },
    hints: [
      '企业级系统需要考虑多区域部署和数据合规',
      '100,000 对话/天的规模，缓存和模型分级策略至关重要',
      '思考如何让 AI 和人工客服无缝协作，而不是简单的二选一',
    ],
    knowledge_cards: ['D1-01', 'D2-03', 'D3-06', 'D4-01', 'D5-01', 'D6-01', 'D7-01', 'D8-01'],
  },

  // ===== Scenario 2: RAG Knowledge Base =====
  {
    id: 'rag-l1-doc-qa',
    title: '设计一个文档问答系统',
    scenario: 2,
    scenario_name: 'RAG 知识库',
    level: 1,
    mode_support: ['free_design', 'fix_the_gap'],
    description: {
      background: '你的团队需要构建一个内部文档问答系统，让员工能够快速从公司的技术文档中找到答案。知识库包含约 100 篇 Markdown 格式的技术文档。',
      functional_requirements: [
        '用户输入自然语言问题',
        '系统从文档库中检索相关段落',
        '基于检索结果生成准确回答',
        '回答需要包含引用来源',
      ],
      non_functional_requirements: {
        scale: '日均 500 次查询',
        latency: '响应时间 < 5 秒',
        accuracy: '回答准确率 > 85%',
        cost: '月度成本 < $100',
      },
      constraints: [
        '文档为 Markdown 格式，约 100 篇',
        '仅需支持英语',
        '需要支持文档更新后的增量索引',
      ],
    },
    key_dimensions: ['D2', 'D3'],
    reference_architecture: {
      components: [
        { id: 'R-01', x: 100, y: 200, config: { type: 'web_chat' } },
        { id: 'K-05', x: 100, y: 50, config: { chunking: 'semantic', chunk_size: 512 } },
        { id: 'K-01', x: 300, y: 50, config: { provider: 'chroma' } },
        { id: 'K-03', x: 500, y: 50, config: { strategy: 'hybrid', vector_weight: 0.7 } },
        { id: 'G-02', x: 500, y: 200, config: { model: 'gpt-4o-mini', temperature: 0.1 } },
        { id: 'S-04', x: 700, y: 200, config: { style: 'inline' } },
      ],
      connections: [
        { from: 'R-01', to: 'G-02' },
        { from: 'K-05', to: 'K-01' },
        { from: 'K-01', to: 'K-03' },
        { from: 'K-03', to: 'G-02', label: 'context' },
        { from: 'G-02', to: 'S-04' },
      ],
    },
    scoring_rules: {
      functional_completeness: {
        weight: 0.25,
        checklist: [
          { item: '有文档处理管线', points: 8 },
          { item: '有向量存储和检索', points: 8 },
          { item: '有生成组件和引用生成', points: 9 },
        ],
      },
      architecture_quality: {
        weight: 0.30,
        checklist: [
          { item: '文档 → Embedding → 向量库链路完整', points: 15 },
          { item: '检索 → 生成 → 引用链路完整', points: 15 },
        ],
      },
      tradeoff_awareness: {
        weight: 0.20,
        checklist: [
          { item: '分块策略合理', points: 10 },
          { item: '模型选型考虑成本', points: 10 },
        ],
      },
      scalability: {
        weight: 0.15,
        checklist: [
          { item: '支持增量更新', points: 15 },
        ],
      },
      observability: {
        weight: 0.10,
        checklist: [
          { item: '有基础监控', points: 10 },
        ],
      },
    },
    fix_the_gap_config: {
      removed_slots: ['K-01', 'K-03', 'S-04'],
      distractors: ['K-04', 'K-09', 'S-03'],
    },
    hints: [
      '经典 RAG 三步骤：索引、检索、生成',
      'Markdown 文档的分块策略需要考虑标题层级',
      '引用溯源可以提升用户对回答的信任度',
    ],
    knowledge_cards: ['D2-01', 'D2-03', 'D3-01'],
  },

  // ===== Scenario 3: AI Code Review =====
  {
    id: 'code-l1-simple-review',
    title: '设计一个 AI 代码审查助手',
    scenario: 3,
    scenario_name: 'AI 编程助手',
    level: 1,
    mode_support: ['free_design'],
    description: {
      background: '你的开发团队需要一个 AI 工具来辅助代码审查，自动检测常见的代码质量问题、安全漏洞，并给出改进建议。',
      functional_requirements: [
        '接收 Git PR 的代码变更',
        '分析代码质量（命名规范、复杂度、重复代码）',
        '检测常见安全漏洞',
        '生成审查报告和改进建议',
      ],
      non_functional_requirements: {
        scale: '日均 50 个 PR',
        latency: '每个 PR 审查 < 60 秒',
        accuracy: '有效建议率 > 70%',
        cost: '每次审查 < $0.10',
      },
      constraints: [
        '支持 Python 和 TypeScript',
        '需要理解项目上下文（编码规范文档）',
        '不能产生误报太多导致开发者忽视',
      ],
    },
    key_dimensions: ['D1', 'D3', 'D4'],
    reference_architecture: {
      components: [
        { id: 'R-02', x: 100, y: 200, config: { rate_limit: 50 } },
        { id: 'K-05', x: 100, y: 50, config: { chunking: 'semantic' } },
        { id: 'K-01', x: 300, y: 50, config: { provider: 'chroma' } },
        { id: 'K-03', x: 500, y: 50, config: { strategy: 'vector_only' } },
        { id: 'G-01', x: 500, y: 200, config: { model: 'claude-sonnet-4.5', temperature: 0.1 } },
        { id: 'G-09', x: 700, y: 200, config: { format: 'json' } },
        { id: 'S-02', x: 700, y: 350, config: { checks: ['toxicity'] } },
      ],
      connections: [
        { from: 'R-02', to: 'G-01' },
        { from: 'K-05', to: 'K-01' },
        { from: 'K-01', to: 'K-03' },
        { from: 'K-03', to: 'G-01', label: 'coding standards context' },
        { from: 'G-01', to: 'G-09' },
        { from: 'G-01', to: 'S-02' },
      ],
    },
    scoring_rules: {
      functional_completeness: {
        weight: 0.25,
        checklist: [
          { item: '有 API 入口接收 PR 数据', points: 8 },
          { item: '有代码规范知识库', points: 8 },
          { item: '有 LLM 分析和结构化输出', points: 9 },
        ],
      },
      architecture_quality: {
        weight: 0.30,
        checklist: [
          { item: '代码规范作为检索上下文传入 LLM', points: 15 },
          { item: '输出结构化（JSON 格式审查报告）', points: 15 },
        ],
      },
      tradeoff_awareness: {
        weight: 0.20,
        checklist: [
          { item: '大模型用于深度分析', points: 10 },
          { item: '输出过滤减少误报', points: 10 },
        ],
      },
      scalability: {
        weight: 0.15,
        checklist: [
          { item: '支持多语言扩展', points: 15 },
        ],
      },
      observability: {
        weight: 0.10,
        checklist: [
          { item: '有审查结果追踪', points: 10 },
        ],
      },
    },
    hints: [
      '代码审查需要理解项目的编码规范，这就是 RAG 的用武之地',
      '结构化输出（JSON）方便后续集成到 CI/CD 流程',
      '平衡精确度和召回率，过多误报会让开发者忽视所有建议',
    ],
    knowledge_cards: ['D1-01', 'D3-01', 'D4-01'],
  },

  // ===== Scenario 4: Content Generation =====
  {
    id: 'content-l1-blog-writer',
    title: '设计一个 AI 博客写作助手',
    scenario: 4,
    scenario_name: '内容生成平台',
    level: 1,
    mode_support: ['free_design'],
    description: {
      background: '营销团队需要一个 AI 工具来辅助撰写技术博客。系统需要根据给定主题，参考公司已有的技术文档和博客风格，生成高质量的博客草稿。',
      functional_requirements: [
        '用户输入博客主题和大纲',
        '系统参考已有博客风格和技术文档',
        '生成符合品牌风格的博客草稿',
        '支持人工编辑和迭代优化',
      ],
      non_functional_requirements: {
        scale: '日均 20 篇博客生成',
        latency: '生成一篇博客 < 2 分钟',
        quality: '人工编辑率 < 30%',
        cost: '每篇 < $0.50',
      },
      constraints: [
        '需要保持品牌一致性',
        '内容必须基于事实，不能编造技术细节',
        '支持中英文双语',
      ],
    },
    key_dimensions: ['D2', 'D3', 'D4'],
    reference_architecture: {
      components: [
        { id: 'R-01', x: 100, y: 200, config: { type: 'web_chat' } },
        { id: 'K-05', x: 100, y: 50, config: { chunking: 'semantic' } },
        { id: 'K-01', x: 300, y: 50, config: { provider: 'chroma' } },
        { id: 'K-03', x: 500, y: 50, config: { strategy: 'hybrid' } },
        { id: 'G-04', x: 300, y: 200, config: { version: 'versioned' } },
        { id: 'G-01', x: 500, y: 200, config: { model: 'claude-sonnet-4.5', temperature: 0.7 } },
        { id: 'S-02', x: 700, y: 200, config: { checks: ['brand', 'toxicity'] } },
        { id: 'H-04', x: 700, y: 350, config: { sla: 30 } },
      ],
      connections: [
        { from: 'R-01', to: 'G-04' },
        { from: 'G-04', to: 'G-01' },
        { from: 'K-05', to: 'K-01' },
        { from: 'K-01', to: 'K-03' },
        { from: 'K-03', to: 'G-01', label: 'style + facts' },
        { from: 'G-01', to: 'S-02' },
        { from: 'S-02', to: 'H-04' },
      ],
    },
    scoring_rules: {
      functional_completeness: {
        weight: 0.25,
        checklist: [
          { item: '有用户输入入口', points: 7 },
          { item: '有风格参考知识库', points: 8 },
          { item: '有生成和品牌检查', points: 10 },
        ],
      },
      architecture_quality: {
        weight: 0.30,
        checklist: [
          { item: 'Prompt 模板管理', points: 10 },
          { item: '知识检索提供风格和事实参考', points: 10 },
          { item: '品牌合规检查', points: 10 },
        ],
      },
      tradeoff_awareness: {
        weight: 0.20,
        checklist: [
          { item: '创意写作用较高 Temperature', points: 10 },
          { item: '人工审核兜底', points: 10 },
        ],
      },
      scalability: {
        weight: 0.15,
        checklist: [
          { item: '支持多语言生成', points: 15 },
        ],
      },
      observability: {
        weight: 0.10,
        checklist: [
          { item: '有内容质量追踪', points: 10 },
        ],
      },
    },
    hints: [
      '博客写作与客服不同，Temperature 可以适当提高以增加创造性',
      'Prompt 模板管理可以确保品牌一致性',
      '人工审核队列是内容质量的最后一道防线',
    ],
    knowledge_cards: ['D2-01', 'D3-01', 'D4-01'],
  },
];

export function getChallengeById(id: string): Challenge | undefined {
  return challenges.find(c => c.id === id);
}

export function getChallengesByScenario(scenario: number): Challenge[] {
  return challenges.filter(c => c.scenario === scenario);
}

export const scenarios = [
  { id: 1, name: '智能客服系统', nameEn: 'Intelligent Customer Service', icon: '🎧', description: '从简单 FAQ 到企业级全渠道客服' },
  { id: 2, name: 'RAG 知识库', nameEn: 'RAG Knowledge Base', icon: '📚', description: '构建智能文档问答系统' },
  { id: 3, name: 'AI 编程助手', nameEn: 'AI Code Assistant', icon: '💻', description: '自动化代码审查与辅助编程' },
  { id: 4, name: '内容生成平台', nameEn: 'Content Generation', icon: '✍️', description: 'AI 驱动的内容创作平台' },
  { id: 5, name: '数据分析助手', nameEn: 'Data Analysis Agent', icon: '📊', description: '自然语言驱动的数据分析', coming: true },
  { id: 6, name: '多模态 AI 应用', nameEn: 'Multimodal AI App', icon: '🎨', description: '跨模态的 AI 应用设计', coming: true },
];
