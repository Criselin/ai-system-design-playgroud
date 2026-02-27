import { X } from 'lucide-react';
import { useGameStore, getNodeComponentDef } from '@/stores/gameStore';

export default function ConfigPanel() {
  const { nodes, selectedNodeId, updateNodeConfig, setSelectedNodeId, removeNode } = useGameStore();
  const selectedNode = nodes.find(n => n.id === selectedNodeId);
  const componentDef = selectedNode ? getNodeComponentDef(selectedNode) : null;

  if (!selectedNode || !componentDef) {
    return (
      <div className="w-64 bg-white border-l border-gray-200 p-4 flex items-center justify-center">
        <p className="text-sm text-gray-400 text-center">Click a component on the canvas to configure it</p>
      </div>
    );
  }

  const config = (selectedNode.data.config ?? {}) as Record<string, unknown>;

  return (
    <div className="w-64 bg-white border-l border-gray-200 flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-gray-200 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-sm text-gray-700">{componentDef.icon} {componentDef.name}</h3>
          <p className="text-[10px] text-gray-400">{componentDef.id}</p>
        </div>
        <button onClick={() => setSelectedNodeId(null)} className="p-1 hover:bg-gray-100 rounded">
          <X className="w-4 h-4 text-gray-400" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 space-y-3">
        <div className="text-xs text-gray-500 leading-relaxed">{componentDef.description}</div>

        {componentDef.impactHints && (
          <div className="bg-amber-50 rounded-md p-2 space-y-1">
            <div className="text-[10px] font-semibold text-amber-700">Impact Hints</div>
            {componentDef.impactHints.latency && (
              <div className="text-[10px] text-amber-600">⏱ Latency: {componentDef.impactHints.latency}</div>
            )}
            {componentDef.impactHints.cost && (
              <div className="text-[10px] text-amber-600">💰 Cost: {componentDef.impactHints.cost}</div>
            )}
            {componentDef.impactHints.quality && (
              <div className="text-[10px] text-amber-600">📈 Quality: {componentDef.impactHints.quality}</div>
            )}
          </div>
        )}

        <div className="border-t border-gray-100 pt-3">
          <h4 className="text-xs font-semibold text-gray-600 mb-2">Configuration</h4>
          {componentDef.configs.map(cfg => (
            <div key={cfg.key} className="mb-3">
              <label className="block text-[11px] font-medium text-gray-500 mb-1">{cfg.label}</label>
              {cfg.type === 'select' && (
                <select
                  value={String(config[cfg.key] ?? cfg.defaultValue)}
                  onChange={(e) => updateNodeConfig(selectedNode.id, { [cfg.key]: e.target.value })}
                  className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
                >
                  {cfg.options?.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              )}
              {cfg.type === 'slider' && (
                <div className="flex items-center gap-2">
                  <input
                    type="range"
                    min={cfg.min}
                    max={cfg.max}
                    step={cfg.step}
                    value={Number(config[cfg.key] ?? cfg.defaultValue)}
                    onChange={(e) => updateNodeConfig(selectedNode.id, { [cfg.key]: parseFloat(e.target.value) })}
                    className="flex-1"
                  />
                  <span className="text-xs text-gray-600 w-10 text-right">
                    {Number(config[cfg.key] ?? cfg.defaultValue)}
                  </span>
                </div>
              )}
              {cfg.type === 'number' && (
                <input
                  type="number"
                  min={cfg.min}
                  max={cfg.max}
                  value={Number(config[cfg.key] ?? cfg.defaultValue)}
                  onChange={(e) => updateNodeConfig(selectedNode.id, { [cfg.key]: parseInt(e.target.value) })}
                  className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
                />
              )}
              {cfg.type === 'toggle' && (
                <button
                  onClick={() => updateNodeConfig(selectedNode.id, { [cfg.key]: !(config[cfg.key] ?? cfg.defaultValue) })}
                  className={`w-10 h-5 rounded-full transition-colors ${
                    (config[cfg.key] ?? cfg.defaultValue) ? 'bg-blue-500' : 'bg-gray-300'
                  }`}
                >
                  <div className={`w-4 h-4 bg-white rounded-full shadow transform transition-transform ${
                    (config[cfg.key] ?? cfg.defaultValue) ? 'translate-x-5' : 'translate-x-0.5'
                  }`} />
                </button>
              )}
              {cfg.type === 'text' && (
                <input
                  type="text"
                  value={String(config[cfg.key] ?? cfg.defaultValue)}
                  onChange={(e) => updateNodeConfig(selectedNode.id, { [cfg.key]: e.target.value })}
                  className="w-full text-xs border border-gray-200 rounded px-2 py-1.5 focus:outline-none focus:ring-1 focus:ring-blue-400"
                />
              )}
              {cfg.hint && <p className="text-[10px] text-gray-400 mt-0.5">{cfg.hint}</p>}
            </div>
          ))}
        </div>

        <div className="border-t border-gray-100 pt-3">
          <h4 className="text-xs font-semibold text-gray-600 mb-2">Ports</h4>
          {componentDef.inputs.length > 0 && (
            <div className="mb-2">
              <div className="text-[10px] text-gray-400 mb-1">Inputs</div>
              {componentDef.inputs.map(p => (
                <div key={p.id} className="text-[10px] text-gray-600">← {p.label} ({p.type})</div>
              ))}
            </div>
          )}
          {componentDef.outputs.length > 0 && (
            <div>
              <div className="text-[10px] text-gray-400 mb-1">Outputs</div>
              {componentDef.outputs.map(p => (
                <div key={p.id} className="text-[10px] text-gray-600">→ {p.label} ({p.type})</div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-3 border-t border-gray-200">
        <button
          onClick={() => { removeNode(selectedNode.id); setSelectedNodeId(null); }}
          className="w-full text-xs text-red-600 hover:bg-red-50 rounded py-1.5 transition-colors"
        >
          Remove Component
        </button>
      </div>
    </div>
  );
}
