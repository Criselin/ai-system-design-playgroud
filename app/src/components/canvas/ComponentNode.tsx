import { memo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { ComponentDef } from '@/types';
import { categoryColorMap } from '@/data/components';

interface ComponentNodeData {
  componentId: string;
  componentDef: ComponentDef;
  config: Record<string, unknown>;
  isGapSlot?: boolean;
  isBuggy?: boolean;
  isDebugMode?: boolean;
  [key: string]: unknown;
}

function ComponentNode({ data, selected }: NodeProps) {
  const { componentDef, isGapSlot, isBuggy, isDebugMode } = data as ComponentNodeData;

  if (!componentDef) {
    return <div className="bg-gray-200 rounded-lg p-3 text-gray-500">Unknown</div>;
  }

  const borderColor = categoryColorMap[componentDef.category] ?? '#6b7280';

  return (
    <div
      className={`bg-white rounded-lg shadow-md border-2 min-w-[140px] transition-all ${
        selected ? 'ring-2 ring-blue-400 shadow-lg' : ''
      } ${isGapSlot ? 'border-dashed border-gray-400 bg-gray-50' : ''} ${
        isBuggy && isDebugMode ? 'ring-2 ring-red-400' : ''
      }`}
      style={{ borderColor: isGapSlot ? undefined : borderColor }}
    >
      {/* Input handles */}
      {componentDef.inputs.map((port, i) => {
        const total = componentDef.inputs.length;
        const topOffset = total === 1 ? 50 : (i / (total - 1)) * 80 + 10;
        return (
          <Handle
            key={port.id}
            type="target"
            position={port.position === 'top' ? Position.Top : Position.Left}
            id={port.id}
            style={{
              background: getPortColor(port.type),
              top: port.position === 'left' ? `${topOffset}%` : undefined,
              width: 10,
              height: 10,
              border: '2px solid white',
            }}
            title={`${port.label} (${port.type})`}
          />
        );
      })}

      {/* Node content */}
      <div className="px-3 py-2">
        <div className="flex items-center gap-1.5 mb-0.5">
          <span className="text-base">{componentDef.icon}</span>
          <span className="font-semibold text-xs text-gray-800 leading-tight">{componentDef.name}</span>
        </div>
        <div className="text-[10px] text-gray-500 leading-tight">{componentDef.id}</div>
        {isGapSlot && (
          <div className="mt-1 text-[10px] text-orange-500 font-medium">Drop component here</div>
        )}
      </div>

      {/* Output handles */}
      {componentDef.outputs.map((port, i) => {
        const total = componentDef.outputs.length;
        const topOffset = total === 1 ? 50 : (i / (total - 1)) * 80 + 10;
        return (
          <Handle
            key={port.id}
            type="source"
            position={port.position === 'bottom' ? Position.Bottom : Position.Right}
            id={port.id}
            style={{
              background: getPortColor(port.type),
              top: port.position === 'right' ? `${topOffset}%` : undefined,
              width: 10,
              height: 10,
              border: '2px solid white',
            }}
            title={`${port.label} (${port.type})`}
          />
        );
      })}
    </div>
  );
}

function getPortColor(type: string): string {
  const colors: Record<string, string> = {
    text: '#3b82f6',
    embedding: '#8b5cf6',
    structured: '#f59e0b',
    stream: '#06b6d4',
    signal: '#10b981',
    documents: '#ec4899',
    metrics: '#6366f1',
  };
  return colors[type] ?? '#6b7280';
}

export default memo(ComponentNode);
