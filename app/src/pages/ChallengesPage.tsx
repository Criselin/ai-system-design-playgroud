import { Link } from 'react-router-dom';
import { Star } from 'lucide-react';
import { challenges, scenarios } from '@/data/challenges';
import { useProgressStore } from '@/stores/gameStore';
import type { DifficultyLevel } from '@/types';

const levelLabels: Record<DifficultyLevel, string> = { 1: 'Easy', 2: 'Medium', 3: 'Hard' };
const levelColors: Record<DifficultyLevel, string> = {
  1: 'bg-green-100 text-green-700',
  2: 'bg-yellow-100 text-yellow-700',
  3: 'bg-red-100 text-red-700',
};

export default function ChallengesPage() {
  const { progress } = useProgressStore();

  return (
    <div className="max-w-5xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Challenges</h1>
      <p className="text-gray-500 mb-8">Select a scenario and difficulty level to start practicing</p>

      {scenarios.map(scenario => {
        const scenarioChallenges = challenges.filter(c => c.scenario === scenario.id);
        if (scenarioChallenges.length === 0 && 'coming' in scenario && scenario.coming) {
          return (
            <div key={scenario.id} className="mb-8 opacity-60">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-2xl">{scenario.icon}</span>
                <div>
                  <h2 className="text-lg font-bold text-gray-900">{scenario.name}</h2>
                  <p className="text-sm text-gray-500">{scenario.nameEn}</p>
                </div>
                <span className="ml-2 text-xs bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">Coming Soon</span>
              </div>
            </div>
          );
        }

        return (
          <div key={scenario.id} className="mb-8">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-2xl">{scenario.icon}</span>
              <div>
                <h2 className="text-lg font-bold text-gray-900">{scenario.name}</h2>
                <p className="text-sm text-gray-500">{scenario.nameEn}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {scenarioChallenges.map(challenge => {
                const bestResult = Object.entries(progress.completedChallenges)
                  .filter(([key]) => key.startsWith(challenge.id))
                  .sort(([, a], [, b]) => b.bestScore - a.bestScore)[0];

                return (
                  <Link
                    key={challenge.id}
                    to={`/challenges/${challenge.id}`}
                    className="bg-white rounded-xl border border-gray-200 p-4 hover:border-blue-300 hover:shadow-md transition-all"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${levelColors[challenge.level]}`}>
                        L{challenge.level} · {levelLabels[challenge.level]}
                      </span>
                      {bestResult && (
                        <span className="text-xs font-bold text-blue-600">
                          {bestResult[1].bestGrade} · {bestResult[1].bestScore}pts
                        </span>
                      )}
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-1 text-sm">{challenge.title}</h3>
                    <p className="text-xs text-gray-500 mb-3 line-clamp-2">{challenge.description.background}</p>
                    <div className="flex items-center gap-2 flex-wrap">
                      {challenge.mode_support.map(mode => (
                        <span key={mode} className="text-[10px] bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">
                          {mode === 'free_design' ? '🧠 Free Design' : mode === 'fix_the_gap' ? '🧩 Fill Gap' : '🐛 Debug'}
                        </span>
                      ))}
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      {[1, 2, 3].map(star => (
                        <Star
                          key={star}
                          className={`w-3 h-3 ${star <= challenge.level ? 'text-yellow-400 fill-yellow-400' : 'text-gray-200'}`}
                        />
                      ))}
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
