import type { KnowledgeCard } from '@/types';

export const knowledgeCards: KnowledgeCard[] = [
  {
    id: 'D1-01',
    dimension: 'D1',
    title: '意图识别与路由设计模式',
    difficulty: 'beginner',
    content: {
      summary: '意图识别是 AI 客服系统的第一道关卡，决定了用户请求的处理路径。常见方案有规则匹配、传统 ML 分类器和 LLM 分类器。',
      comparison_table: {
        columns: ['方案', '准确率', '延迟', '成本', '可维护性'],
        rows: [
          ['规则匹配', '60-70%', '<10ms', '免费', '差（规则爆炸）'],
          ['传统 ML（BERT 微调）', '85-90%', '~50ms', '低', '中（需训练数据）'],
          ['LLM 分类器（GPT-4o-mini）', '90-95%', '~200ms', '低', '高（Few-shot）'],
          ['LLM + 微调', '95%+', '~100ms', '中', '中'],
        ],
      },
      decision_guide: '初期用 LLM 分类器（Few-shot）快速上线，积累数据后可切换到微调方案降低延迟和成本。',
      common_mistakes: [
        '只用关键词匹配做意图识别，无法处理语义相似但意图不同的输入',
        '意图分类和后续处理耦合，添加新意图需要大规模重构',
        '忽略了多意图场景（用户一句话包含多个请求）',
      ],
    },
    related_cards: ['D1-02', 'D3-06'],
    related_challenges: ['cs-l1-faq-bot', 'cs-l2-intelligent-customer-service'],
  },
  {
    id: 'D1-02',
    dimension: 'D1',
    title: '多级路由与分发策略',
    difficulty: 'intermediate',
    content: {
      summary: '复杂系统中，单层路由往往不够。多级路由采用"粗分类→细分类"的级联策略，在效率和准确率之间取得平衡。',
      decision_guide: 'L1 粗分类用轻量模型（快速、低成本），L2 细分类用准确率更高的模型。每一级的分类数控制在 5-10 个以内。',
      common_mistakes: [
        '所有意图放在一级路由中，类别过多导致准确率下降',
        '路由层级过深（>3层），增加延迟但边际收益递减',
      ],
    },
    related_cards: ['D1-01'],
    related_challenges: ['cs-l2-intelligent-customer-service', 'cs-l3-enterprise-customer-service'],
  },
  {
    id: 'D2-01',
    dimension: 'D2',
    title: 'RAG 基础架构模式',
    difficulty: 'beginner',
    content: {
      summary: 'RAG（Retrieval-Augmented Generation）的核心思想：先检索相关信息，再让 LLM 基于检索结果生成回答。标准流程：文档分块 → Embedding → 存入向量库 → 查询时检索 → 注入 Context → LLM 生成。',
      decision_guide: '先实现基础 RAG，验证效果后再逐步添加 Query 改写、Re-ranking、混合检索等优化。',
      common_mistakes: [
        '分块太大导致噪声多，分块太小导致上下文不完整',
        '忽略了 Embedding 模型与查询语言的匹配性',
        '直接将向量数据库连接到 LLM，跳过了检索器组件',
      ],
    },
    related_cards: ['D2-03', 'D2-04'],
    related_challenges: ['cs-l1-faq-bot', 'rag-l1-doc-qa'],
  },
  {
    id: 'D2-03',
    dimension: 'D2',
    title: 'Embedding 模型选型指南',
    difficulty: 'intermediate',
    content: {
      summary: '选择 Embedding 模型需要权衡 4 个维度：检索质量、延迟、成本、多语言支持。',
      comparison_table: {
        columns: ['模型', '维度', 'MTEB 排名', '延迟', '成本', '多语言'],
        rows: [
          ['OpenAI text-embedding-3-large', '3072', 'Top 5', '~50ms', '$0.13/M tokens', '优'],
          ['Cohere embed-v3', '1024', 'Top 10', '~30ms', '$0.10/M tokens', '优'],
          ['BGE-M3', '1024', 'Top 10', '自托管', '服务器成本', '优'],
          ['E5-mistral-7b', '4096', 'Top 3', '自托管(GPU)', 'GPU成本', '良'],
        ],
      },
      decision_guide: 'API 快速启动选 OpenAI text-embedding-3-large。需要自托管且重视多语言选 BGE-M3。预算充足且追求极致质量选 E5-mistral-7b（需 GPU）。',
      common_mistakes: [
        '选择了高维度模型但向量数据库未配置对应索引类型',
        '忽略了 Embedding 模型与查询语言的匹配性',
        '没有考虑 Embedding 更新时的全量重建成本',
      ],
    },
    related_cards: ['D2-01', 'D2-04'],
    related_challenges: ['cs-l1-faq-bot', 'cs-l2-intelligent-customer-service'],
  },
  {
    id: 'D3-01',
    dimension: 'D3',
    title: 'LLM 选型与成本优化',
    difficulty: 'beginner',
    content: {
      summary: 'LLM 选型需要根据任务复杂度匹配模型能力。简单任务用小模型，复杂任务用大模型，是最基本的成本优化策略。',
      comparison_table: {
        columns: ['模型', '能力等级', '延迟', '成本/1K tokens', '适用场景'],
        rows: [
          ['GPT-4o', '高', '~1s', '$0.005', '复杂推理、代码生成'],
          ['Claude Sonnet 4.5', '高', '~1.2s', '$0.003', '长文本、分析任务'],
          ['GPT-4o-mini', '中', '~300ms', '$0.00015', '分类、简单问答'],
          ['Claude Haiku', '中', '~200ms', '$0.00025', '快速响应场景'],
        ],
      },
      decision_guide: '路由/分类用小模型，核心生成用大模型。考虑 Fallback 策略：大模型超时时降级到小模型。',
      common_mistakes: [
        '所有任务都用最大模型，成本失控',
        '没有 Fallback 机制，单一模型故障导致整个系统不可用',
        'Temperature 设置不合理（客服场景用高温度导致回复不一致）',
      ],
    },
    related_cards: ['D3-06'],
    related_challenges: ['cs-l1-faq-bot', 'code-l1-simple-review'],
  },
  {
    id: 'D3-06',
    dimension: 'D3',
    title: '编排引擎选型：Chain vs DAG vs Agent',
    difficulty: 'intermediate',
    content: {
      summary: '随着 AI 应用复杂度增加，需要选择合适的编排模式。从简单的线性链到复杂的多 Agent 协作，每种模式有其适用场景。',
      comparison_table: {
        columns: ['编排模式', '复杂度', '灵活性', '可调试性', '适用场景'],
        rows: [
          ['Sequential Chain', '低', '低', '高', '简单 RAG、单一任务'],
          ['DAG（LangGraph）', '中', '高', '中', '多步骤、条件分支'],
          ['ReAct Agent', '高', '最高', '低', '开放式问题解决'],
          ['Multi-Agent', '最高', '最高', '最低', '复杂协作任务'],
        ],
      },
      decision_guide: '优先选择满足需求的最简单模式。大部分生产系统用 DAG 就够了。只有真正需要动态决策的场景才用 Agent。',
      common_mistakes: [
        '过度使用 Agent 模式，增加了不可控性和调试难度',
        '硬编码链路而不用编排引擎，导致修改和扩展困难',
        '忽略了编排引擎的错误处理和超时机制',
      ],
    },
    related_cards: ['D3-01'],
    related_challenges: ['cs-l2-intelligent-customer-service'],
  },
  {
    id: 'D4-01',
    dimension: 'D4',
    title: '输入输出安全防护体系',
    difficulty: 'beginner',
    content: {
      summary: 'AI 应用面临独特的安全威胁：Prompt Injection、PII 泄露、幻觉输出等。需要在输入和输出两端建立防护。',
      decision_guide: '最低要求：输入端加 Prompt Injection 检测，输出端加 PII 过滤。进阶：加入幻觉检测和品牌合规检查。',
      common_mistakes: [
        '只关注输入安全，忽略了输出安全（LLM 可能泄露训练数据中的敏感信息）',
        '安全检查放在链路最末端，已经浪费了 LLM 调用成本',
        '过度拦截导致用户体验下降',
      ],
    },
    related_cards: [],
    related_challenges: ['cs-l2-intelligent-customer-service', 'code-l1-simple-review'],
  },
  {
    id: 'D5-01',
    dimension: 'D5',
    title: '人机协作的分级策略',
    difficulty: 'intermediate',
    content: {
      summary: 'AI 不是要完全替代人工，而是要找到最佳协作模式。分级策略：L1 纯 AI 处理 → L2 AI 辅助人工 → L3 纯人工处理。',
      decision_guide: '关键是置信度阈值的设定。阈值过高→转人工率高→成本省不了。阈值过低→错误回答多→用户不满意。建议从 0.7 开始，基于实际数据逐步调优。',
      common_mistakes: [
        '没有置信度评分，所有回答都直接给用户',
        '冷转人工（不传递上下文），用户需要重新描述问题',
        '没有 AI Copilot 模式，人工客服无法利用 AI 能力',
      ],
    },
    related_cards: [],
    related_challenges: ['cs-l2-intelligent-customer-service'],
  },
  {
    id: 'D6-01',
    dimension: 'D6',
    title: '对话状态与记忆管理',
    difficulty: 'intermediate',
    content: {
      summary: '多轮对话需要管理对话历史和状态。关键挑战：Context Window 有限，需要智能压缩和管理历史信息。',
      decision_guide: '短对话（<10轮）用完整历史。长对话用摘要记忆。Token 预算分配：System 20% + History 25% + Context 40% + Generation 15%。',
      common_mistakes: [
        '把所有对话历史塞进 Context Window，超过 Token 限制',
        '简单截断历史，丢失了关键上下文',
        '没有区分会话状态和长期记忆',
      ],
    },
    related_cards: [],
    related_challenges: ['cs-l3-enterprise-customer-service'],
  },
  {
    id: 'D7-01',
    dimension: 'D7',
    title: 'LLM 应用可观测性基础',
    difficulty: 'beginner',
    content: {
      summary: 'LLM 应用的可观测性比传统应用更重要，因为 LLM 的输出具有不确定性。三大支柱：Tracing（调用链追踪）、Eval（自动评测）、Monitoring（业务指标监控）。',
      decision_guide: '最小可行的观测性：1) LangFuse/LangSmith 追踪每次 LLM 调用。2) 200 条 Golden Set 做每日自动评测。3) 监控解决率、转人工率、用户满意度。',
      common_mistakes: [
        '只监控系统指标（延迟、错误率），忽略了业务指标（解决率、满意度）',
        '没有 Golden Set 做回归测试，模型更新后性能退化无感知',
        '日志只记录输入输出，没有记录中间步骤（检索结果、置信度等）',
      ],
    },
    related_cards: [],
    related_challenges: ['cs-l2-intelligent-customer-service'],
  },
  {
    id: 'D8-01',
    dimension: 'D8',
    title: 'AI 应用的基础设施考量',
    difficulty: 'intermediate',
    content: {
      summary: '生产级 AI 应用需要考虑的基础设施：限流防护、缓存策略、负载均衡、故障切换。特别是 LLM API 调用容易成为瓶颈。',
      decision_guide: '优先实现：1) 限流（防止 LLM API 配额耗尽）。2) 语义缓存（减少重复调用）。3) 负载均衡（多实例部署）。4) 故障切换（主备模型）。',
      common_mistakes: [
        '没有限流，突发流量导致 LLM API 配额耗尽',
        '忽略了语义缓存，重复问题反复调用 LLM',
        '单点故障，LLM 提供商宕机导致整个系统不可用',
      ],
    },
    related_cards: [],
    related_challenges: ['cs-l3-enterprise-customer-service'],
  },
];

export function getCardById(id: string): KnowledgeCard | undefined {
  return knowledgeCards.find(c => c.id === id);
}

export function getCardsByDimension(dimension: string): KnowledgeCard[] {
  return knowledgeCards.filter(c => c.dimension === dimension);
}

export const dimensions = [
  { id: 'D1', name: '入口与路由', description: '意图识别、路由分发、多意图处理' },
  { id: 'D2', name: '知识与检索', description: 'RAG、Embedding、检索策略、文档处理' },
  { id: 'D3', name: '生成与编排', description: 'LLM 选型、编排模式、工具调用' },
  { id: 'D4', name: '安全与质量', description: '输入输出安全、幻觉检测、合规' },
  { id: 'D5', name: '人机协作', description: '转人工策略、AI Copilot、反馈收集' },
  { id: 'D6', name: '状态与记忆', description: '对话历史、Context Window、长期记忆' },
  { id: 'D7', name: '可观测性', description: 'Tracing、评测、监控、告警' },
  { id: 'D8', name: '基础设施', description: '限流、缓存、负载均衡、故障切换' },
];
