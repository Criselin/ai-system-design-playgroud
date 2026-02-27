import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Brain, Puzzle, Bug, Star, Clock, Target, DollarSign } from 'lucide-react';
import { getChallengeById } from '@/data/challenges';
import { useProgressStore } from '@/stores/gameStore';
import type { GameMode, DifficultyLevel } from '@/types';

const levelLabels: Record<DifficultyLevel, string> = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const levelColors: Record<DifficultyLevel, string> = {
  1: 'bg-green-100 text-green-700',
  2: 'bg-yellow-100 text-yellow-700',
  3: 'bg-red-100 text-red-700',
};

const modeInfo: Record<GameMode, { icon: React.ReactNode; label: string; desc: string; color: string }> = {
  free_design: {
    icon: <Brain className="w-5 h-5" />,
    label: 'Free Design',
    desc: 'Build the architecture from scratch',
    color: 'blue',
  },
  fix_the_gap: {
    icon: <Puzzle className="w-5 h-5" />,
    label: 'Fill the Gap',
    desc: 'Complete the partial architecture',
    color: 'purple',
  },
  debug: {
    icon: <Bug className="w-5 h-5" />,
    label: 'Debug',
    desc: 'Find and fix architecture bugs',
    color: 'red',
  },
};

export default function ChallengeDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { progress } = useProgressStore();
  const challenge = getChallengeById(id ?? '');

  if (!challenge) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-8 text-center">
        <p className="text-gray-500">Challenge not found</p>
        <Link to="/challenges" className="text-blue-600 hover:underline text-sm mt-2 block">Back to challenges</Link>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <Link to="/challenges" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4">
        <ArrowLeft className="w-4 h-4" /> Back to Challenges
      </Link>

      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-start justify-between mb-3">
          <div>
            <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${levelColors[challenge.level]}`}>
              L{challenge.level} · {levelLabels[challenge.level]}
            </span>
            <span className="ml-2 text-xs text-gray-400">{challenge.scenario_name}</span>
          </div>
          <div className="flex items-center gap-1">
            {[1, 2, 3].map(star => (
              <Star key={star} className={`w-4 h-4 ${star <= challenge.level ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`} />
            ))}
          </div>
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-3">{challenge.title}</h1>
        <p className="text-gray-600 leading-relaxed">{challenge.description.background}</p>
      </div>

      {/* Requirements */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-blue-500" /> Functional Requirements
          </h2>
          <ul className="space-y-2">
            {challenge.description.functional_requirements.map((req, i) => (
              <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-blue-500 mt-0.5">•</span>
                {req}
              </li>
            ))}
          </ul>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-5">
          <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
            <Clock className="w-4 h-4 text-green-500" /> Non-Functional Requirements
          </h2>
          <div className="space-y-2">
            {Object.entries(challenge.description.non_functional_requirements).map(([key, value]) => (
              <div key={key} className="flex justify-between text-sm">
                <span className="text-gray-500 capitalize">{key.replace(/_/g, ' ')}</span>
                <span className="font-medium text-gray-700">{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Constraints */}
      <div className="bg-white rounded-xl border border-gray-200 p-5 mb-6">
        <h2 className="font-semibold text-gray-900 mb-3">Constraints</h2>
        <ul className="space-y-1.5">
          {challenge.description.constraints.map((c, i) => (
            <li key={i} className="text-sm text-gray-600 flex items-start gap-2">
              <span className="text-amber-500 mt-0.5">⚠</span> {c}
            </li>
          ))}
        </ul>
      </div>

      {/* Mode Selection */}
      <div className="mb-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Select Game Mode</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {challenge.mode_support.map(mode => {
            const info = modeInfo[mode];
            const key = `${challenge.id}-${mode}`;
            const result = progress.completedChallenges[key];
            const colorMap: Record<string, string> = {
              blue: 'border-blue-200 hover:border-blue-400 bg-blue-50/30',
              purple: 'border-purple-200 hover:border-purple-400 bg-purple-50/30',
              red: 'border-red-200 hover:border-red-400 bg-red-50/30',
            };
            const btnMap: Record<string, string> = {
              blue: 'bg-blue-600 hover:bg-blue-700',
              purple: 'bg-purple-600 hover:bg-purple-700',
              red: 'bg-red-600 hover:bg-red-700',
            };

            return (
              <div key={mode} className={`rounded-xl border-2 p-5 transition-all ${colorMap[info.color]}`}>
                <div className="flex items-center gap-2 mb-2">
                  {info.icon}
                  <h3 className="font-semibold text-gray-900">{info.label}</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">{info.desc}</p>
                {result && (
                  <div className="text-xs text-gray-500 mb-3">
                    Best: {result.bestGrade} · {result.bestScore}pts · {result.attempts} attempt(s)
                  </div>
                )}
                <button
                  onClick={() => navigate(`/play/${challenge.id}/${mode}`)}
                  className={`w-full text-white text-sm font-medium py-2 rounded-lg transition-colors ${btnMap[info.color]}`}
                >
                  {result ? 'Play Again' : 'Start'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Scoring Info */}
      <div className="bg-gray-50 rounded-xl border border-gray-200 p-5">
        <h2 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-yellow-500" /> Scoring Dimensions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          {Object.entries(challenge.scoring_rules).map(([key, section]) => (
            <div key={key} className="bg-white rounded-lg p-3 text-center">
              <div className="text-lg font-bold text-blue-600">{section.weight * 100}%</div>
              <div className="text-xs text-gray-500 capitalize">{key.replace(/_/g, ' ')}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
