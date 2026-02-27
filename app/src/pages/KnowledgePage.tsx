import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, Search } from 'lucide-react';
import { knowledgeCards, dimensions } from '@/data/knowledgeCards';
import { useProgressStore } from '@/stores/gameStore';

const difficultyColors: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
};

export default function KnowledgePage() {
  const [search, setSearch] = useState('');
  const [selectedDimension, setSelectedDimension] = useState<string | null>(null);
  const { progress, markCardRead } = useProgressStore();

  const filtered = knowledgeCards.filter(card => {
    if (selectedDimension && card.dimension !== selectedDimension) return false;
    if (!search) return true;
    const q = search.toLowerCase();
    return card.title.toLowerCase().includes(q) || card.id.toLowerCase().includes(q);
  });

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-blue-500" /> Knowledge Cards
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {progress.cardReads.length}/{knowledgeCards.length} cards read
          </p>
        </div>
        <div className="relative w-64">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search cards..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-400"
          />
        </div>
      </div>

      {/* Dimension filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        <button
          onClick={() => setSelectedDimension(null)}
          className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
            !selectedDimension ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
          }`}
        >
          All
        </button>
        {dimensions.map(dim => (
          <button
            key={dim.id}
            onClick={() => setSelectedDimension(dim.id === selectedDimension ? null : dim.id)}
            className={`text-xs px-3 py-1.5 rounded-full border transition-colors ${
              dim.id === selectedDimension ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
            }`}
          >
            {dim.name}
          </button>
        ))}
      </div>

      {/* Cards grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(card => {
          const isRead = progress.cardReads.includes(card.id);
          return (
            <Link
              key={card.id}
              to={`/knowledge/${card.id}`}
              onClick={() => markCardRead(card.id)}
              className={`bg-white rounded-xl border p-4 transition-all hover:shadow-md ${
                isRead ? 'border-green-200' : 'border-gray-200 hover:border-blue-300'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full ${difficultyColors[card.difficulty]}`}>
                  {card.difficulty}
                </span>
                <span className="text-[10px] text-gray-400">{card.id}</span>
              </div>
              <h3 className="font-semibold text-sm text-gray-900 mb-2">{card.title}</h3>
              <p className="text-xs text-gray-500 line-clamp-3">{card.content.summary}</p>
              <div className="mt-3 flex items-center justify-between">
                <span className="text-[10px] text-gray-400">
                  {dimensions.find(d => d.id === card.dimension)?.name}
                </span>
                {isRead && <span className="text-[10px] text-green-600 font-medium">Read</span>}
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-12 text-gray-400">
          No cards found matching your criteria
        </div>
      )}
    </div>
  );
}
