import { useCallback, useRef, useMemo, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  addEdge,
  useNodesState,
  useEdgesState,
  type OnConnect,
  type Node,
  type Edge,
  BackgroundVariant,
} from '@xyflow/react';
import { Lightbulb, Send, ArrowLeft, AlertTriangle, Bug, Flag } from 'lucide-react';
import ComponentPanel from '@/components/canvas/ComponentPanel';
import ConfigPanel from '@/components/canvas/ConfigPanel';
import ComponentNode from '@/components/canvas/ComponentNode';
import { getChallengeById } from '@/data/challenges';
import { getComponentById } from '@/data/components';
import { useGameStore, useProgressStore } from '@/stores/gameStore';
import { evaluateArchitecture, evaluateFixTheGap, evaluateDebugMode } from '@/engine/ruleEngine';
import type { GameMode, BugReport } from '@/types';

const nodeTypes = { component: ComponentNode };

export default function PlayPage() {
  const { id, mode } = useParams<{ id: string; mode: string }>();
  const navigate = useNavigate();
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const challenge = getChallengeById(id ?? '');
  const gameMode = mode as GameMode;

  const {
    setSelectedNodeId,
    hintsUsed,
    useHint,
    setReviewResult,
    gapSlots,
    fillGapSlot,
    bugReports,
    addBugReport,
    removeBugReport,
  } = useGameStore();
  const { updateProgress } = useProgressStore();

  // Initialize nodes/edges based on mode
  const { initialNodes, initialEdges } = useMemo(() => {
    if (!challenge) return { initialNodes: [], initialEdges: [] };

    if (gameMode === 'free_design') {
      return { initialNodes: [], initialEdges: [] };
    }

    if (gameMode === 'fix_the_gap') {
      const removedSlots = challenge.fix_the_gap_config?.removed_slots ?? [];
      const refArch = challenge.reference_architecture;

      const nodes: Node[] = refArch.components.map(comp => {
        const compDef = getComponentById(comp.id);
        const isGap = removedSlots.includes(comp.id);
        return {
          id: `node-${comp.id}`,
          type: 'component',
          position: { x: comp.x, y: comp.y },
          data: {
            componentId: isGap ? '' : comp.id,
            componentDef: isGap ? {
              id: '???',
              name: 'Missing Component',
              icon: '❓',
              category: compDef?.category ?? 'entry_routing',
              description: 'Drop the correct component here',
              inputs: compDef?.inputs ?? [],
              outputs: compDef?.outputs ?? [],
              configs: [],
            } : compDef,
            config: isGap ? {} : comp.config,
            isGapSlot: isGap,
            slotId: isGap ? comp.id : undefined,
          },
          draggable: false,
        };
      });

      const edges: Edge[] = refArch.connections.map((conn, i) => ({
        id: `edge-${i}`,
        source: `node-${conn.from}`,
        target: `node-${conn.to}`,
        label: conn.label,
        animated: true,
        style: { stroke: '#94a3b8' },
      }));

      return { initialNodes: nodes, initialEdges: edges };
    }

    if (gameMode === 'debug') {
      const refArch = challenge.reference_architecture;
      const bugs = challenge.debug_config?.bugs ?? [];

      const nodes: Node[] = refArch.components.map(comp => {
        const compDef = getComponentById(comp.id);
        const bug = bugs.find(b => b.component === comp.id);
        // Apply buggy config if applicable
        let config = comp.config;
        if (bug && bug.category === 'config_error') {
          // Modify config to be buggy
          if (comp.id === 'G-01') {
            config = { ...config, temperature: 0.9 };
          } else if (comp.id === 'S-05') {
            config = { ...config, threshold: 0.3 };
          } else if (comp.id === 'K-03') {
            config = { ...config, vector_weight: 1.0 };
          }
        }
        return {
          id: `node-${comp.id}`,
          type: 'component',
          position: { x: comp.x, y: comp.y },
          data: {
            componentId: comp.id,
            componentDef: compDef,
            config,
            isDebugMode: true,
          },
          draggable: false,
        };
      });

      const edges: Edge[] = refArch.connections.map((conn, i) => ({
        id: `edge-${i}`,
        source: `node-${conn.from}`,
        target: `node-${conn.to}`,
        label: conn.label,
        animated: true,
        style: { stroke: '#94a3b8' },
      }));

      return { initialNodes: nodes, initialEdges: edges };
    }

    return { initialNodes: [], initialEdges: [] };
  }, [challenge, gameMode]);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const [showBugDialog, setShowBugDialog] = useState(false);
  const [bugTarget, setBugTarget] = useState<string | null>(null);

  const onConnect: OnConnect = useCallback(
    (params) => setEdges((eds) => addEdge({ ...params, animated: true, style: { stroke: '#94a3b8' } }, eds)),
    [setEdges],
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      const componentId = event.dataTransfer.getData('application/component-id');
      if (!componentId) return;

      const compDef = getComponentById(componentId);
      if (!compDef) return;

      if (gameMode === 'fix_the_gap') {
        // In fill-the-gap mode, check if dropping on a gap slot
        const gapNode = nodes.find(n => n.data.isGapSlot && !n.data.componentId);
        if (gapNode) {
          const slotId = gapNode.data.slotId as string;
          fillGapSlot(slotId, componentId);
          setNodes(nds => nds.map(n =>
            n.id === gapNode.id
              ? {
                ...n,
                data: {
                  ...n.data,
                  componentId,
                  componentDef: compDef,
                  config: {},
                  isGapSlot: false,
                },
              }
              : n
          ));
        }
        return;
      }

      const wrapper = reactFlowWrapper.current;
      if (!wrapper) return;

      const bounds = wrapper.getBoundingClientRect();
      const position = {
        x: event.clientX - bounds.left - 70,
        y: event.clientY - bounds.top - 25,
      };

      const newNode: Node = {
        id: `node-${Date.now()}`,
        type: 'component',
        position,
        data: {
          componentId,
          componentDef: compDef,
          config: Object.fromEntries(compDef.configs.map(c => [c.key, c.defaultValue])),
        },
      };

      setNodes((nds) => [...nds, newNode]);
    },
    [gameMode, nodes, setNodes, fillGapSlot],
  );

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNodeId(node.id);
    useGameStore.setState({
      nodes,
      edges,
    });

    if (gameMode === 'debug') {
      setBugTarget(node.id);
      setShowBugDialog(true);
    }
  }, [setSelectedNodeId, gameMode, nodes, edges]);

  const handleSubmit = useCallback(() => {
    if (!challenge) return;

    // Store current state
    useGameStore.setState({ nodes, edges });

    let result;
    if (gameMode === 'free_design') {
      result = evaluateArchitecture(nodes, edges, challenge);
    } else if (gameMode === 'fix_the_gap') {
      result = evaluateFixTheGap(gapSlots, challenge);
    } else if (gameMode === 'debug') {
      result = evaluateDebugMode(bugReports, challenge);
    } else {
      result = evaluateArchitecture(nodes, edges, challenge);
    }

    setReviewResult(result);
    updateProgress(challenge.id, gameMode, result.totalScore, result.grade);
    navigate(`/play/${challenge.id}/${gameMode}/review`);
  }, [challenge, gameMode, nodes, edges, gapSlots, bugReports, setReviewResult, updateProgress, navigate]);

  const handleBugReport = useCallback((issueType: string) => {
    if (!bugTarget) return;
    const node = nodes.find(n => n.id === bugTarget);
    const compId = node?.data.componentId as string ?? '';
    addBugReport({
      componentNodeId: compId || null,
      issueType: issueType as BugReport['issueType'],
      description: '',
      fix: '',
    });
    setShowBugDialog(false);
  }, [bugTarget, nodes, addBugReport]);

  if (!challenge) {
    return <div className="flex items-center justify-center h-screen text-gray-500">Challenge not found</div>;
  }

  const availableComponentsForGap = challenge.fix_the_gap_config
    ? [...challenge.fix_the_gap_config.removed_slots, ...challenge.fix_the_gap_config.distractors]
    : undefined;

  return (
    <div className="h-screen flex flex-col">
      {/* Top bar */}
      <div className="h-12 bg-white border-b border-gray-200 flex items-center justify-between px-4 shrink-0">
        <div className="flex items-center gap-3">
          <button onClick={() => navigate(`/challenges/${challenge.id}`)} className="p-1 hover:bg-gray-100 rounded">
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="font-semibold text-sm text-gray-800">{challenge.title}</span>
          <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">
            {gameMode === 'free_design' ? '🧠 Free Design' : gameMode === 'fix_the_gap' ? '🧩 Fill Gap' : '🐛 Debug'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          {/* Hints */}
          {challenge.hints.length > 0 && (
            <button
              onClick={useHint}
              disabled={hintsUsed >= challenge.hints.length}
              className="inline-flex items-center gap-1 text-xs text-amber-600 hover:bg-amber-50 px-2 py-1 rounded disabled:opacity-50"
            >
              <Lightbulb className="w-3 h-3" /> Hint ({hintsUsed}/{challenge.hints.length})
            </button>
          )}
          <button
            onClick={handleSubmit}
            className="inline-flex items-center gap-1 text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 font-medium"
          >
            <Send className="w-3 h-3" /> Submit
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left: Component Panel */}
        <ComponentPanel
          availableComponents={gameMode === 'fix_the_gap' ? availableComponentsForGap : undefined}
        />

        {/* Center: Canvas */}
        <div className="flex-1 flex flex-col">
          {/* Hints bar */}
          {hintsUsed > 0 && (
            <div className="bg-amber-50 border-b border-amber-200 px-4 py-2">
              {challenge.hints.slice(0, hintsUsed).map((hint, i) => (
                <div key={i} className="text-xs text-amber-700 flex items-start gap-1.5 mb-1">
                  <Lightbulb className="w-3 h-3 mt-0.5 shrink-0" />
                  <span>{hint}</span>
                </div>
              ))}
            </div>
          )}

          {/* Bug reports bar (debug mode) */}
          {gameMode === 'debug' && bugReports.length > 0 && (
            <div className="bg-red-50 border-b border-red-200 px-4 py-2">
              <div className="text-xs font-semibold text-red-700 mb-1">Bug Reports ({bugReports.length})</div>
              {bugReports.map((report, i) => (
                <div key={i} className="text-xs text-red-600 flex items-center gap-1.5 mb-0.5">
                  <Bug className="w-3 h-3" />
                  <span>{report.componentNodeId ?? 'Architecture'}: {report.issueType}</span>
                  <button
                    onClick={() => removeBugReport(report.componentNodeId)}
                    className="ml-auto text-red-400 hover:text-red-600"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>
          )}

          <div ref={reactFlowWrapper} className="flex-1">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onDragOver={onDragOver}
              onDrop={onDrop}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
              snapToGrid
              snapGrid={[15, 15]}
              deleteKeyCode="Delete"
            >
              <Background variant={BackgroundVariant.Dots} gap={15} size={1} />
              <Controls />
              <MiniMap
                nodeColor={(n) => {
                  const compDef = n.data.componentDef as { category?: string } | undefined;
                  if (!compDef?.category) return '#ddd';
                  const colors: Record<string, string> = {
                    entry_routing: '#3b82f6',
                    knowledge_retrieval: '#8b5cf6',
                    generation_orchestration: '#f59e0b',
                    safety_quality: '#ef4444',
                    human_ai: '#10b981',
                    state_memory: '#06b6d4',
                    observability: '#6366f1',
                    infrastructure: '#64748b',
                  };
                  return colors[compDef.category] ?? '#ddd';
                }}
                zoomable
                pannable
              />
            </ReactFlow>
          </div>

          {/* Bottom bar: requirements */}
          <div className="h-32 bg-white border-t border-gray-200 overflow-y-auto px-4 py-2">
            <div className="text-xs font-semibold text-gray-600 mb-1.5 flex items-center gap-1">
              <AlertTriangle className="w-3 h-3" /> Requirements
            </div>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1">
              {challenge.description.functional_requirements.map((req, i) => (
                <div key={i} className="text-[11px] text-gray-500 flex items-start gap-1">
                  <span className="text-blue-400 mt-0.5">•</span> {req}
                </div>
              ))}
            </div>
            {Object.entries(challenge.description.non_functional_requirements).length > 0 && (
              <div className="mt-2 flex flex-wrap gap-3">
                {Object.entries(challenge.description.non_functional_requirements).map(([k, v]) => (
                  <span key={k} className="text-[10px] bg-gray-50 text-gray-500 px-2 py-0.5 rounded">
                    {k}: {v}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right: Config Panel */}
        <ConfigPanel />
      </div>

      {/* Bug report dialog (debug mode) */}
      {showBugDialog && gameMode === 'debug' && (
        <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl p-5 w-80">
            <h3 className="font-semibold text-sm mb-3 flex items-center gap-2">
              <Flag className="w-4 h-4 text-red-500" /> Report Bug
            </h3>
            <p className="text-xs text-gray-500 mb-3">What type of issue did you find?</p>
            <div className="space-y-2">
              <button
                onClick={() => handleBugReport('config_error')}
                className="w-full text-left text-sm px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                🔧 Config Error — Wrong configuration value
              </button>
              <button
                onClick={() => handleBugReport('missing_component')}
                className="w-full text-left text-sm px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                ➕ Missing Component — A necessary component is absent
              </button>
              <button
                onClick={() => handleBugReport('wrong_connection')}
                className="w-full text-left text-sm px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                🔗 Wrong Connection — Incorrect data flow
              </button>
              <button
                onClick={() => handleBugReport('normal')}
                className="w-full text-left text-sm px-3 py-2 rounded-lg border border-gray-200 hover:bg-gray-50"
              >
                ✅ No Bug — This component looks correct
              </button>
            </div>
            <button
              onClick={() => setShowBugDialog(false)}
              className="w-full mt-3 text-xs text-gray-500 hover:text-gray-700"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
