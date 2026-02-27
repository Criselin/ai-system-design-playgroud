import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Trophy, AlertCircle, Lightbulb, ChevronRight, RotateCcw } from 'lucide-react';
import { useGameStore } from '@/stores/gameStore';
import { getChallengeById } from '@/data/challenges';
import type { Grade } from '@/types';

const gradeColors: Record<Grade, string> = {
  S: 'text-yellow-500 bg-yellow-50 border-yellow-200',
  A: 'text-green-500 bg-green-50 border-green-200',
  B: 'text-blue-500 bg-blue-50 border-blue-200',
  C: 'text-orange-500 bg-orange-50 border-orange-200',
  D: 'text-red-500 bg-red-50 border-red-200',
};

const dimensionLabels: Record<string, string> = {
  functional_completeness: 'Functional Completeness',
  architecture_quality: 'Architecture Quality',
  tradeoff_awareness: 'Trade-off Awareness',
  scalability: 'Scalability',
  observability: 'Observability',
};

const dimensionWeights: Record<string, number> = {
  functional_completeness: 25,
  architecture_quality: 30,
  tradeoff_awareness: 20,
  scalability: 15,
  observability: 10,
};

export default function ReviewPage() {
  const { id, mode } = useParams<{ id: string; mode: string }>();
  const navigate = useNavigate();
  const { reviewResult } = useGameStore();
  const challenge = getChallengeById(id ?? '');

  if (!reviewResult || !challenge) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">No review result available</p>
        <Link to="/challenges" className="text-blue-600 hover:underline text-sm mt-2 block">Back to challenges</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to={`/challenges/${id}`} className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to Challenge
      </Link>

      {/* Score Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-8 mb-6 text-center">
        <div className={`inline-flex items-center justify-center w-20 h-20 rounded-full border-4 text-3xl font-bold mb-4 ${gradeColors[reviewResult.grade]}`}>
          {reviewResult.grade}
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-1">{challenge.title}</h1>
        <p className="text-gray-500 text-sm mb-4">
          {mode === 'free_design' ? '🧠 Free Design' : mode === 'fix_the_gap' ? '🧩 Fill the Gap' : '🐛 Debug'}
        </p>
        <div className="text-4xl font-bold text-gray-900">{reviewResult.totalScore}<span className="text-lg text-gray-400">/100</span></div>
      </div>

      {/* Score Breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Trophy className="w-4 h-4 text-yellow-500" /> Score Breakdown
        </h2>
        <div className="space-y-4">
          {Object.entries(reviewResult.scores).map(([key, score]) => {
            const maxScore = reviewResult.maxScores[key as keyof typeof reviewResult.maxScores];
            const weight = dimensionWeights[key] ?? 0;
            const percentage = maxScore > 0 ? Math.round((score / maxScore) * 100) : 0;

            return (
              <div key={key}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-700">
                    {dimensionLabels[key] ?? key} <span className="text-gray-400 font-normal">({weight}%)</span>
                  </span>
                  <span className="text-sm font-semibold text-gray-900">{score}/{maxScore}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all ${
                      percentage >= 80 ? 'bg-green-500' : percentage >= 50 ? 'bg-blue-500' : percentage >= 30 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${percentage}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Highlights */}
      {reviewResult.highlights.length > 0 && (
        <div className="bg-green-50 rounded-xl border border-green-200 p-6 mb-6">
          <h2 className="font-semibold text-green-800 mb-3 flex items-center gap-2">
            <span className="text-green-500">✓</span> What You Did Well
          </h2>
          <ul className="space-y-1.5">
            {reviewResult.highlights.map((h, i) => (
              <li key={i} className="text-sm text-green-700 flex items-start gap-2">
                <span className="text-green-400 mt-0.5">•</span> {h}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Errors */}
      {(reviewResult.ruleEngineErrors.length > 0 || reviewResult.missedPoints.length > 0) && (
        <div className="bg-red-50 rounded-xl border border-red-200 p-6 mb-6">
          <h2 className="font-semibold text-red-800 mb-3 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-red-500" /> Issues Found
          </h2>
          <ul className="space-y-1.5">
            {[...reviewResult.ruleEngineErrors, ...reviewResult.missedPoints].map((e, i) => (
              <li key={i} className="text-sm text-red-700 flex items-start gap-2">
                <span className="text-red-400 mt-0.5">✕</span> {e}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Improvements */}
      {reviewResult.improvements.length > 0 && (
        <div className="bg-blue-50 rounded-xl border border-blue-200 p-6 mb-6">
          <h2 className="font-semibold text-blue-800 mb-3 flex items-center gap-2">
            <Lightbulb className="w-4 h-4 text-blue-500" /> Improvement Suggestions
          </h2>
          <div className="space-y-4">
            {reviewResult.improvements.map((imp, i) => (
              <div key={i} className="bg-white rounded-lg p-4 border border-blue-100">
                <h3 className="font-medium text-sm text-gray-900 mb-1">{imp.what}</h3>
                <p className="text-xs text-gray-600 mb-1"><span className="font-medium">Why:</span> {imp.why}</p>
                <p className="text-xs text-gray-600"><span className="font-medium">How:</span> {imp.how}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Warnings */}
      {reviewResult.ruleEngineWarnings.length > 0 && (
        <div className="bg-amber-50 rounded-xl border border-amber-200 p-6 mb-6">
          <h2 className="font-semibold text-amber-800 mb-3">Warnings</h2>
          <ul className="space-y-1.5">
            {reviewResult.ruleEngineWarnings.map((w, i) => (
              <li key={i} className="text-sm text-amber-700 flex items-start gap-2">
                <span className="text-amber-400 mt-0.5">⚠</span> {w}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-4">
        <button
          onClick={() => navigate(`/play/${id}/${mode}`)}
          className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700"
        >
          <RotateCcw className="w-4 h-4" /> Try Again
        </button>
        <Link
          to={`/challenges/${id}`}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50"
        >
          Try Different Mode <ChevronRight className="w-4 h-4" />
        </Link>
        <Link
          to="/challenges"
          className="inline-flex items-center gap-2 px-4 py-2 bg-white text-gray-700 rounded-lg text-sm font-medium border border-gray-200 hover:bg-gray-50"
        >
          All Challenges
        </Link>
      </div>

      {/* Related Knowledge Cards */}
      {challenge.knowledge_cards.length > 0 && (
        <div className="mt-8 bg-white rounded-xl border border-gray-200 p-6">
          <h2 className="font-semibold text-gray-900 mb-3">Related Knowledge Cards</h2>
          <div className="flex flex-wrap gap-2">
            {challenge.knowledge_cards.map(cardId => (
              <Link
                key={cardId}
                to={`/knowledge/${cardId}`}
                className="text-xs bg-gray-100 text-gray-700 px-3 py-1.5 rounded-full hover:bg-blue-50 hover:text-blue-700 transition-colors"
              >
                📖 {cardId}
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
