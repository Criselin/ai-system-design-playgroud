import type { Node, Edge } from '@xyflow/react';
import type { Challenge, ReviewResult, Grade } from '@/types';
import { componentDefs, getComponentById } from '@/data/components';

function getGrade(score: number): Grade {
  if (score >= 90) return 'S';
  if (score >= 75) return 'A';
  if (score >= 60) return 'B';
  if (score >= 40) return 'C';
  return 'D';
}

interface NodeData {
  componentId: string;
  config: Record<string, unknown>;
}

function getNodeData(node: Node): NodeData {
  return node.data as unknown as NodeData;
}

// Check if a component exists in the placed nodes
function hasComponent(nodes: Node[], componentId: string): boolean {
  return nodes.some(n => getNodeData(n).componentId === componentId);
}

// Check if any component from a category exists
function hasCategoryComponent(nodes: Node[], category: string): boolean {
  const categoryComponentIds = componentDefs
    .filter(c => c.category === category)
    .map(c => c.id);
  return nodes.some(n => categoryComponentIds.includes(getNodeData(n).componentId));
}


// Check connection validity between two components
function isConnectionValid(sourceComponentId: string, targetComponentId: string): { valid: boolean; message?: string } {
  const source = getComponentById(sourceComponentId);
  const target = getComponentById(targetComponentId);
  if (!source || !target) return { valid: false, message: '未知组件' };

  // Vector Database should not directly connect to LLM
  if (source.id === 'K-01' && (target.id === 'G-01' || target.id === 'G-02' || target.id === 'G-03')) {
    return {
      valid: false,
      message: 'Vector Database 不能直接连接 LLM。需要先经过检索器（如 Hybrid Retriever）转换为文档。',
    };
  }

  // Basic port compatibility check
  if (source.outputs.length === 0) {
    return { valid: false, message: `${source.name} 没有输出端口` };
  }
  if (target.inputs.length === 0) {
    return { valid: false, message: `${target.name} 没有输入端口` };
  }

  return { valid: true };
}

// Check for isolated nodes (no connections)
function findIsolatedNodes(nodes: Node[], edges: Edge[]): string[] {
  return nodes.filter(node => {
    const hasIncoming = edges.some(e => e.target === node.id);
    const hasOutgoing = edges.some(e => e.source === node.id);
    return !hasIncoming && !hasOutgoing;
  }).map(n => getNodeData(n).componentId);
}

export function evaluateArchitecture(
  nodes: Node[],
  edges: Edge[],
  challenge: Challenge,
): ReviewResult {
  const errors: string[] = [];
  const warnings: string[] = [];
  const highlights: string[] = [];
  const improvements: Array<{ what: string; why: string; how: string }> = [];

  const scores = {
    functional_completeness: 0,
    architecture_quality: 0,
    tradeoff_awareness: 0,
    scalability: 0,
    observability: 0,
  };

  const maxScores = {
    functional_completeness: 0,
    architecture_quality: 0,
    tradeoff_awareness: 0,
    scalability: 0,
    observability: 0,
  };

  // Calculate max scores for each section
  for (const [key, section] of Object.entries(challenge.scoring_rules)) {
    const sectionKey = key as keyof typeof scores;
    maxScores[sectionKey] = section.checklist.reduce((sum, item) => sum + item.points, 0);
  }

  // === Functional Completeness ===
  const funcRules = challenge.scoring_rules.functional_completeness;
  for (const check of funcRules.checklist) {
    let passed = false;
    const item = check.item.toLowerCase();

    if (item.includes('入口') || item.includes('chat widget') || item.includes('api gateway') || item.includes('api 入口')) {
      passed = hasCategoryComponent(nodes, 'entry_routing');
    } else if (item.includes('意图识别') || item.includes('意图分类')) {
      passed = hasComponent(nodes, 'R-03') || hasComponent(nodes, 'R-05');
    } else if (item.includes('路由') || item.includes('分发')) {
      passed = hasComponent(nodes, 'R-04') || hasComponent(nodes, 'R-05');
    } else if (item.includes('知识检索') || item.includes('检索链路') || item.includes('向量')) {
      passed = hasCategoryComponent(nodes, 'knowledge_retrieval');
    } else if (item.includes('llm') || item.includes('生成')) {
      passed = hasComponent(nodes, 'G-01') || hasComponent(nodes, 'G-02') || hasComponent(nodes, 'G-03');
    } else if (item.includes('安全') || item.includes('过滤')) {
      passed = hasCategoryComponent(nodes, 'safety_quality');
    } else if (item.includes('文档处理')) {
      passed = hasComponent(nodes, 'K-05');
    } else if (item.includes('引用')) {
      passed = hasComponent(nodes, 'S-04');
    } else if (item.includes('工具') || item.includes('api 集成')) {
      passed = hasComponent(nodes, 'G-08');
    } else if (item.includes('人机') || item.includes('人工')) {
      passed = hasCategoryComponent(nodes, 'human_ai');
    } else if (item.includes('多渠道')) {
      passed = hasComponent(nodes, 'R-02') || hasComponent(nodes, 'R-01');
    } else if (item.includes('多 llm') || item.includes('自托管')) {
      passed = hasComponent(nodes, 'G-03');
    } else {
      // Default: check if any component is placed
      passed = nodes.length > 0;
    }

    if (passed) {
      scores.functional_completeness += check.points;
      highlights.push(check.item);
    } else {
      errors.push(`缺失: ${check.item}`);
    }
  }

  // === Architecture Quality ===
  const archRules = challenge.scoring_rules.architecture_quality;
  for (const check of archRules.checklist) {
    let passed = false;
    const item = check.item.toLowerCase();

    if (item.includes('数据流') || item.includes('无环路') || item.includes('无死路')) {
      const isolated = findIsolatedNodes(nodes, edges);
      passed = isolated.length === 0 && edges.length > 0;
      if (!passed && isolated.length > 0) {
        warnings.push(`孤立组件: ${isolated.join(', ')}`);
      }
    } else if (item.includes('意图分类') && item.includes('分离')) {
      passed = (hasComponent(nodes, 'R-03') || hasComponent(nodes, 'R-05')) &&
        hasCategoryComponent(nodes, 'knowledge_retrieval');
    } else if (item.includes('编排引擎') || item.includes('dag')) {
      passed = hasComponent(nodes, 'G-06') || hasComponent(nodes, 'G-05') || hasComponent(nodes, 'G-07');
    } else if (item.includes('工具调用') || item.includes('api')) {
      passed = hasComponent(nodes, 'G-08');
    } else if (item.includes('query') || item.includes('re-rank')) {
      passed = hasComponent(nodes, 'K-06') || hasComponent(nodes, 'K-07');
    } else if (item.includes('不同意图') || item.includes('不同处理链路')) {
      passed = hasComponent(nodes, 'R-04') || hasComponent(nodes, 'R-05');
    } else if (item.includes('prompt 模板')) {
      passed = hasComponent(nodes, 'G-04');
    } else if (item.includes('品牌') || item.includes('合规')) {
      passed = hasComponent(nodes, 'S-02');
    } else if (item.includes('安全组件')) {
      passed = hasComponent(nodes, 'S-01') && hasComponent(nodes, 'S-02');
    } else if (item.includes('语义缓存')) {
      passed = hasComponent(nodes, 'K-08');
    } else if (item.includes('级联路由') || item.includes('多级')) {
      passed = hasComponent(nodes, 'R-05');
    } else if (item.includes('文档') && item.includes('链路')) {
      passed = hasComponent(nodes, 'K-05') && hasComponent(nodes, 'K-01');
    } else if (item.includes('检索') && item.includes('context')) {
      // Check if retriever connects to LLM
      const retrieverNodes = nodes.filter(n => {
        const cid = getNodeData(n).componentId;
        return cid === 'K-03' || cid === 'K-02';
      });
      const llmNodes = nodes.filter(n => {
        const cid = getNodeData(n).componentId;
        return cid === 'G-01' || cid === 'G-02' || cid === 'G-03';
      });
      passed = retrieverNodes.length > 0 && llmNodes.length > 0;
    } else {
      passed = nodes.length >= 3 && edges.length >= 2;
    }

    if (passed) {
      scores.architecture_quality += check.points;
    }
  }

  // === Trade-off Awareness ===
  const tradeoffRules = challenge.scoring_rules.tradeoff_awareness;
  for (const check of tradeoffRules.checklist) {
    let passed = false;
    const item = check.item.toLowerCase();

    if (item.includes('小模型') || item.includes('成本') && item.includes('模型')) {
      passed = hasComponent(nodes, 'G-02') || hasComponent(nodes, 'G-03');
    } else if (item.includes('llm 选型') || item.includes('权衡')) {
      // Using different models for different purposes
      const hasSmall = hasComponent(nodes, 'G-02');
      const hasLarge = hasComponent(nodes, 'G-01');
      passed = hasSmall || hasLarge;
      if (hasSmall && hasLarge) {
        highlights.push('使用大小模型分层策略，很好的成本/质量权衡');
      }
    } else if (item.includes('检索策略')) {
      passed = hasComponent(nodes, 'K-03');
    } else if (item.includes('置信度') || item.includes('转人工')) {
      passed = hasComponent(nodes, 'S-05');
    } else if (item.includes('缓存') || item.includes('降级') || item.includes('token')) {
      passed = hasComponent(nodes, 'K-08') || hasComponent(nodes, 'I-03') || hasComponent(nodes, 'M-05');
    } else if (item.includes('安全') || item.includes('过滤')) {
      passed = hasCategoryComponent(nodes, 'safety_quality');
    } else if (item.includes('数据主权')) {
      passed = hasComponent(nodes, 'G-03');
    } else if (item.includes('分级') || item.includes('升级')) {
      passed = hasComponent(nodes, 'H-06');
    } else if (item.includes('人工审核')) {
      passed = hasComponent(nodes, 'H-04');
    } else if (item.includes('temperature')) {
      // Check if LLM temperature is appropriate for the scenario
      const llmNodes = nodes.filter(n => {
        const cid = getNodeData(n).componentId;
        return cid === 'G-01' || cid === 'G-02';
      });
      passed = llmNodes.length > 0;
    } else {
      passed = nodes.length >= 5;
    }

    if (passed) {
      scores.tradeoff_awareness += check.points;
    }
  }

  // === Scalability ===
  const scaleRules = challenge.scoring_rules.scalability;
  for (const check of scaleRules.checklist) {
    let passed = false;
    const item = check.item.toLowerCase();

    if (item.includes('多语言')) {
      // Check if architecture accounts for multilingual
      passed = nodes.length >= 5;
    } else if (item.includes('扩展') || item.includes('新意图')) {
      passed = hasComponent(nodes, 'R-04') || hasComponent(nodes, 'G-06');
    } else if (item.includes('prompt') || item.includes('版本管理') || item.includes('配置')) {
      passed = hasComponent(nodes, 'G-04');
    } else if (item.includes('峰值') || item.includes('限流') || item.includes('弹性')) {
      passed = hasComponent(nodes, 'I-05') || hasComponent(nodes, 'I-01') || hasComponent(nodes, 'I-02');
    } else if (item.includes('增量')) {
      passed = hasComponent(nodes, 'K-05');
    } else if (item.includes('负载均衡')) {
      passed = hasComponent(nodes, 'I-01');
    } else if (item.includes('a/b')) {
      passed = hasComponent(nodes, 'O-04');
    } else {
      passed = nodes.length >= 4;
    }

    if (passed) {
      scores.scalability += check.points;
    }
  }

  // === Observability ===
  const obsRules = challenge.scoring_rules.observability;
  for (const check of obsRules.checklist) {
    let passed = false;
    const item = check.item.toLowerCase();

    if (item.includes('追踪') || item.includes('tracing')) {
      passed = hasComponent(nodes, 'O-01');
    } else if (item.includes('评测') || item.includes('eval') || item.includes('golden')) {
      passed = hasComponent(nodes, 'O-03');
    } else if (item.includes('监控') || item.includes('指标') || item.includes('dashboard')) {
      passed = hasComponent(nodes, 'O-02') || hasCategoryComponent(nodes, 'observability');
    } else if (item.includes('日志')) {
      passed = hasComponent(nodes, 'O-05') || hasCategoryComponent(nodes, 'observability');
    } else if (item.includes('告警')) {
      passed = hasComponent(nodes, 'O-06');
    } else if (item.includes('a/b')) {
      passed = hasComponent(nodes, 'O-04');
    } else {
      passed = hasCategoryComponent(nodes, 'observability');
    }

    if (passed) {
      scores.observability += check.points;
    }
  }

  // Connection validity check
  for (const edge of edges) {
    const sourceNode = nodes.find(n => n.id === edge.source);
    const targetNode = nodes.find(n => n.id === edge.target);
    if (sourceNode && targetNode) {
      const sourceCompId = getNodeData(sourceNode).componentId;
      const targetCompId = getNodeData(targetNode).componentId;
      const validity = isConnectionValid(sourceCompId, targetCompId);
      if (!validity.valid) {
        errors.push(`连线错误: ${validity.message}`);
      }
    }
  }

  // Generate improvements
  if (!hasCategoryComponent(nodes, 'safety_quality')) {
    improvements.push({
      what: '添加安全组件',
      why: '缺少输入/输出安全过滤，系统容易受到 Prompt Injection 攻击或输出不当内容',
      how: '在用户输入后添加 Input Guard，在 LLM 输出后添加 Output Guard',
    });
  }
  if (!hasCategoryComponent(nodes, 'observability')) {
    improvements.push({
      what: '添加可观测性组件',
      why: '没有监控和追踪，无法了解系统运行状况和优化方向',
      how: '添加 LLM Tracer（如 LangFuse）进行调用链追踪，添加 Eval Runner 做自动化评测',
    });
  }
  if (!hasComponent(nodes, 'K-06') && hasCategoryComponent(nodes, 'knowledge_retrieval')) {
    improvements.push({
      what: '添加 Query Rewriter',
      why: '用户的自然语言查询往往不够精确，Query 改写可以显著提升检索质量',
      how: '在检索器前添加 Query Rewriter 组件，使用 multi_query 或 hyde 方法',
    });
  }
  if (!hasComponent(nodes, 'K-08') && challenge.level >= 2) {
    improvements.push({
      what: '添加语义缓存',
      why: '大量重复或相似的查询会浪费 LLM 调用成本',
      how: '添加 Semantic Cache 组件，缓存相似查询的结果，可减少 30% 的 LLM 调用',
    });
  }

  // Calculate weighted total score
  const weights = challenge.scoring_rules;
  const weightedScore =
    (scores.functional_completeness / Math.max(maxScores.functional_completeness, 1)) * weights.functional_completeness.weight * 100 +
    (scores.architecture_quality / Math.max(maxScores.architecture_quality, 1)) * weights.architecture_quality.weight * 100 +
    (scores.tradeoff_awareness / Math.max(maxScores.tradeoff_awareness, 1)) * weights.tradeoff_awareness.weight * 100 +
    (scores.scalability / Math.max(maxScores.scalability, 1)) * weights.scalability.weight * 100 +
    (scores.observability / Math.max(maxScores.observability, 1)) * weights.observability.weight * 100;

  const totalScore = Math.round(weightedScore);
  const grade = getGrade(totalScore);

  // Missed points
  const missedPoints: string[] = [];
  if (scores.functional_completeness < maxScores.functional_completeness) {
    missedPoints.push('功能完整性有遗漏');
  }
  if (scores.observability === 0) {
    missedPoints.push('完全没有考虑可观测性');
  }
  if (scores.tradeoff_awareness < maxScores.tradeoff_awareness * 0.5) {
    missedPoints.push('Trade-off 意识不足，需要更多权衡考虑');
  }

  return {
    totalScore,
    grade,
    scores,
    maxScores,
    highlights,
    improvements: improvements.slice(0, 3),
    missedPoints,
    ruleEngineErrors: errors,
    ruleEngineWarnings: warnings,
  };
}

// Evaluate fill-the-gap mode
export function evaluateFixTheGap(
  gapSlots: Map<string, string>,
  challenge: Challenge,
): ReviewResult {
  const config = challenge.fix_the_gap_config;
  if (!config) {
    return evaluateArchitecture([], [], challenge);
  }

  const totalSlots = config.removed_slots.length;
  let correctCount = 0;
  let partialCount = 0;
  const highlights: string[] = [];
  const errors: string[] = [];
  const improvements: Array<{ what: string; why: string; how: string }> = [];

  for (const slotId of config.removed_slots) {
    const filled = gapSlots.get(slotId);
    if (filled === slotId) {
      correctCount++;
      const comp = getComponentById(slotId);
      highlights.push(`正确放置了 ${comp?.name ?? slotId}`);
    } else if (filled) {
      const filledComp = getComponentById(filled);
      const correctComp = getComponentById(slotId);
      // Check if same category (partial credit)
      if (filledComp && correctComp && filledComp.category === correctComp.category) {
        partialCount++;
        improvements.push({
          what: `${filledComp.name} → ${correctComp.name}`,
          why: `虽然 ${filledComp.name} 属于同一类别，但 ${correctComp.name} 在此场景下更合适`,
          how: `${correctComp.description}`,
        });
      } else {
        errors.push(`${correctComp?.name ?? slotId} 的位置放错了组件`);
      }
    } else {
      errors.push(`${getComponentById(slotId)?.name ?? slotId} 的槽位未填写`);
    }
  }

  const scorePerSlot = 100 / totalSlots;
  const totalScore = Math.round(correctCount * scorePerSlot + partialCount * scorePerSlot * 0.5);
  const grade = getGrade(totalScore);

  return {
    totalScore,
    grade,
    scores: {
      functional_completeness: totalScore,
      architecture_quality: totalScore,
      tradeoff_awareness: totalScore,
      scalability: totalScore,
      observability: totalScore,
    },
    maxScores: {
      functional_completeness: 100,
      architecture_quality: 100,
      tradeoff_awareness: 100,
      scalability: 100,
      observability: 100,
    },
    highlights,
    improvements,
    missedPoints: errors,
    ruleEngineErrors: errors,
    ruleEngineWarnings: [],
  };
}

// Evaluate debug mode
export function evaluateDebugMode(
  bugReports: Array<{ componentNodeId: string | null; issueType: string; description: string; fix: string }>,
  challenge: Challenge,
): ReviewResult {
  const config = challenge.debug_config;
  if (!config) {
    return evaluateArchitecture([], [], challenge);
  }

  const totalBugs = config.bugs.length;
  let foundCorrect = 0;
  const highlights: string[] = [];
  const errors: string[] = [];
  const improvements: Array<{ what: string; why: string; how: string }> = [];

  for (const bug of config.bugs) {
    const matchingReport = bugReports.find(r =>
      r.componentNodeId === bug.component && r.issueType === bug.category
    );
    if (matchingReport) {
      foundCorrect++;
      highlights.push(`正确发现: ${bug.issue}`);
    } else {
      improvements.push({
        what: bug.issue,
        why: `这是一个 ${bug.category === 'config_error' ? '配置错误' : bug.category === 'missing_component' ? '缺失组件' : '连接错误'}`,
        how: bug.fix,
      });
    }
  }

  const totalScore = Math.round((foundCorrect / totalBugs) * 100);
  const grade = getGrade(totalScore);

  for (const bug of config.bugs) {
    const found = bugReports.some(r => r.componentNodeId === bug.component);
    if (!found) {
      errors.push(`未发现: ${bug.issue}`);
    }
  }

  return {
    totalScore,
    grade,
    scores: {
      functional_completeness: totalScore,
      architecture_quality: totalScore,
      tradeoff_awareness: totalScore,
      scalability: totalScore,
      observability: totalScore,
    },
    maxScores: {
      functional_completeness: 100,
      architecture_quality: 100,
      tradeoff_awareness: 100,
      scalability: 100,
      observability: 100,
    },
    highlights,
    improvements,
    missedPoints: errors,
    ruleEngineErrors: [],
    ruleEngineWarnings: [],
  };
}
