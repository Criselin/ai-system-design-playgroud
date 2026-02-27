import { useState } from 'react';
import { Search, ChevronDown, ChevronRight } from 'lucide-react';
import { categories, componentDefs, categoryColorMap } from '@/data/components';
import type { ComponentCategory } from '@/types';

interface ComponentPanelProps {
  onDragStart?: (componentId: string) => void;
  availableComponents?: string[]; // For fix-the-gap mode: only show these
}

export default function ComponentPanel({ onDragStart, availableComponents }: ComponentPanelProps) {
  const [search, setSearch] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Set<ComponentCategory>>(
    new Set(categories.map(c => c.id))
  );

  const toggleCategory = (id: ComponentCategory) => {
    setExpandedCategories(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredComponents = componentDefs.filter(comp => {
    if (availableComponents && !availableComponents.includes(comp.id)) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      comp.name.toLowerCase().includes(q) ||
      comp.id.toLowerCase().includes(q) ||
      comp.description.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-64 bg-white border-r border-gray-200 flex flex-col h-full overflow-hidden">
      <div className="p-3 border-b border-gray-200">
        <h3 className="font-semibold text-sm text-gray-700 mb-2">Components</h3>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search components..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-sm border border-gray-200 rounded-md focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-2">
        {categories.map(cat => {
          const catComponents = filteredComponents.filter(c => c.category === cat.id);
          if (catComponents.length === 0) return null;
          const isExpanded = expandedCategories.has(cat.id);

          return (
            <div key={cat.id} className="mb-1">
              <button
                onClick={() => toggleCategory(cat.id)}
                className="flex items-center gap-1.5 w-full px-2 py-1.5 text-xs font-semibold text-gray-600 hover:bg-gray-50 rounded"
              >
                {isExpanded ? <ChevronDown className="w-3 h-3" /> : <ChevronRight className="w-3 h-3" />}
                <span>{cat.icon}</span>
                <span>{cat.label}</span>
                <span className="ml-auto text-gray-400">{catComponents.length}</span>
              </button>

              {isExpanded && (
                <div className="ml-2 space-y-0.5">
                  {catComponents.map(comp => (
                    <div
                      key={comp.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData('application/component-id', comp.id);
                        e.dataTransfer.effectAllowed = 'move';
                        onDragStart?.(comp.id);
                      }}
                      className="flex items-center gap-2 px-2 py-1.5 rounded cursor-grab hover:bg-gray-50 active:cursor-grabbing border border-transparent hover:border-gray-200 transition-colors"
                      style={{
                        borderLeftColor: categoryColorMap[comp.category],
                        borderLeftWidth: 3,
                      }}
                    >
                      <span className="text-sm">{comp.icon}</span>
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-medium text-gray-700 truncate">{comp.name}</div>
                        <div className="text-[10px] text-gray-400">{comp.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
