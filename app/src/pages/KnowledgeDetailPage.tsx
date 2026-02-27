import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { getCardById, dimensions } from '@/data/knowledgeCards';
import { useProgressStore } from '@/stores/gameStore';

const difficultyColors: Record<string, string> = {
  beginner: 'bg-green-100 text-green-700',
  intermediate: 'bg-yellow-100 text-yellow-700',
  advanced: 'bg-red-100 text-red-700',
};

export default function KnowledgeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { markCardRead } = useProgressStore();
  const card = getCardById(id ?? '');

  if (!card) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Card not found</p>
        <Link to="/knowledge" className="text-blue-600 hover:underline text-sm mt-2 block">Back to Knowledge</Link>
      </div>
    );
  }

  // Mark as read on view
  markCardRead(card.id);

  const dimension = dimensions.find(d => d.id === card.dimension);

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <Link to="/knowledge" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Knowledge
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center gap-3 mb-3">
          <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${difficultyColors[card.difficulty]}`}>
            {card.difficulty}
          </span>
          <span className="text-xs text-gray-400">{card.id}</span>
          {dimension && <span className="text-xs text-gray-400">· {dimension.name}</span>}
        </div>
        <h1 className="text-xl font-bold text-gray-900 mb-3 flex items-center gap-2">
          <BookOpen className="w-5 h-5 text-blue-500" /> {card.title}
        </h1>
        <p className="text-gray-600 leading-relaxed">{card.content.summary}</p>
      </div>

      {/* Comparison Table */}
      {card.content.comparison_table && (
        <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6 overflow-x-auto">
          <h2 className="font-semibold text-gray-900 mb-4">Comparison</h2>
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-200">
                {card.content.comparison_table.columns.map((col, i) => (
                  <th key={i} className="text-left py-2 px-3 text-xs font-semibold text-gray-500 uppercase">{col}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {card.content.comparison_table.rows.map((row, i) => (
                <tr key={i} className="border-b border-gray-100 hover:bg-gray-50">
                  {row.map((cell, j) => (
                    <td key={j} className={`py-2 px-3 text-xs ${j === 0 ? 'font-medium text-gray-900' : 'text-gray-600'}`}>
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Decision Guide */}
      {card.content.decision_guide && (
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-6 mb-6">
          <h2 className="font-semibold text-blue-800 mb-2">Decision Guide</h2>
          <p className="text-sm text-blue-700 leading-relaxed">{card.content.decision_guide}</p>
        </div>
      )}

      {/* Common Mistakes */}
      {card.content.common_mistakes && card.content.common_mistakes.length > 0 && (
        <div className="bg-red-50 rounded-xl border border-red-200 p-6 mb-6">
          <h2 className="font-semibold text-red-800 mb-3">Common Mistakes</h2>
          <ul className="space-y-2">
            {card.content.common_mistakes.map((mistake, i) => (
              <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                <span className="text-red-400 mt-0.5">✕</span> {mistake}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Related */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {card.related_cards.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-3 text-sm">Related Cards</h2>
            <div className="flex flex-wrap gap-2">
              {card.related_cards.map(cid => (
                <Link
                  key={cid}
                  to={`/knowledge/${cid}`}
                  className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full hover:bg-blue-50 hover:text-blue-700"
                >
                  📖 {cid}
                </Link>
              ))}
            </div>
          </div>
        )}
        {card.related_challenges.length > 0 && (
          <div className="bg-white rounded-xl border border-gray-200 p-5">
            <h2 className="font-semibold text-gray-900 mb-3 text-sm">Related Challenges</h2>
            <div className="flex flex-wrap gap-2">
              {card.related_challenges.map(cid => (
                <Link
                  key={cid}
                  to={`/challenges/${cid}`}
                  className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full hover:bg-blue-50 hover:text-blue-700"
                >
                  🏆 {cid}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
