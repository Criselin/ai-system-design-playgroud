import { Trophy, BookOpen, Star, Target, RotateCcw } from 'lucide-react';
import { useProgressStore } from '@/stores/gameStore';
import { challenges } from '@/data/challenges';
import { knowledgeCards } from '@/data/knowledgeCards';
import { Link } from 'react-router-dom';

const levelNames = ['', 'Prompt Rookie', 'RAG Explorer', 'Pipeline Builder', 'System Thinker', 'Design Master'];
const levelXp = [0, 0, 200, 600, 1200, 2000];

export default function ProfilePage() {
  const { progress } = useProgressStore();
  const completedEntries = Object.entries(progress.completedChallenges);
  const nextLevelXp = levelXp[Math.min(progress.level + 1, 5)];
  const currentLevelXp = levelXp[progress.level];
  const xpProgress = nextLevelXp > currentLevelXp
    ? ((progress.xp - currentLevelXp) / (nextLevelXp - currentLevelXp)) * 100
    : 100;

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all progress? This cannot be undone.')) {
      localStorage.removeItem('ai-design-game-progress');
      window.location.reload();
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Profile</h1>

      {/* Level Card */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <div className="text-3xl font-bold mb-1">Lv.{progress.level}</div>
            <div className="text-blue-200 text-sm">{levelNames[progress.level]}</div>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold">{progress.xp} XP</div>
            {progress.level < 5 && (
              <div className="text-blue-200 text-xs">{nextLevelXp - progress.xp} XP to next level</div>
            )}
          </div>
        </div>
        {progress.level < 5 && (
          <div className="w-full bg-blue-800/50 rounded-full h-2">
            <div
              className="h-2 rounded-full bg-white/80 transition-all"
              style={{ width: `${Math.min(xpProgress, 100)}%` }}
            />
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={<Trophy className="w-5 h-5 text-yellow-500" />}
          label="Challenges Completed"
          value={completedEntries.length}
          total={challenges.length * 3}
        />
        <StatCard
          icon={<Star className="w-5 h-5 text-yellow-400" />}
          label="Best Grades"
          value={completedEntries.filter(([, v]) => v.bestGrade === 'S' || v.bestGrade === 'A').length}
          total={completedEntries.length}
        />
        <StatCard
          icon={<BookOpen className="w-5 h-5 text-blue-500" />}
          label="Cards Read"
          value={progress.cardReads.length}
          total={knowledgeCards.length}
        />
        <StatCard
          icon={<Target className="w-5 h-5 text-green-500" />}
          label="Total Attempts"
          value={completedEntries.reduce((sum, [, v]) => sum + v.attempts, 0)}
        />
      </div>

      {/* Completed Challenges */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Challenge History</h2>
        {completedEntries.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-gray-400 text-sm mb-3">No challenges completed yet</p>
            <Link
              to="/challenges"
              className="text-blue-600 hover:underline text-sm"
            >
              Start your first challenge →
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {completedEntries.map(([key, result]) => {
              const [challengeId] = key.split(/-(?=[^-]+$)/);
              const challenge = challenges.find(c => key.startsWith(c.id));
              return (
                <div key={key} className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
                  <div>
                    <div className="text-sm font-medium text-gray-900">
                      {challenge?.title ?? challengeId}
                    </div>
                    <div className="text-xs text-gray-500">
                      {result.mode === 'free_design' ? '🧠 Free Design' : result.mode === 'fix_the_gap' ? '🧩 Fill Gap' : '🐛 Debug'}
                      {' · '}{result.attempts} attempt(s)
                    </div>
                  </div>
                  <div className="text-right">
                    <span className={`text-sm font-bold ${
                      result.bestGrade === 'S' ? 'text-yellow-500' :
                      result.bestGrade === 'A' ? 'text-green-500' :
                      result.bestGrade === 'B' ? 'text-blue-500' :
                      'text-gray-500'
                    }`}>
                      {result.bestGrade}
                    </span>
                    <span className="text-xs text-gray-400 ml-2">{result.bestScore}pts</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Level Progression */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="font-semibold text-gray-900 mb-4">Level Progression</h2>
        <div className="space-y-3">
          {[1, 2, 3, 4, 5].map(level => (
            <div key={level} className={`flex items-center gap-4 p-3 rounded-lg ${
              level === progress.level ? 'bg-blue-50 border border-blue-200' : level < progress.level ? 'bg-gray-50' : ''
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                level <= progress.level ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-400'
              }`}>
                {level}
              </div>
              <div className="flex-1">
                <div className="text-sm font-medium text-gray-900">{levelNames[level]}</div>
                <div className="text-xs text-gray-500">{levelXp[level]} XP required</div>
              </div>
              {level <= progress.level && (
                <span className="text-xs text-green-600 font-medium">Unlocked</span>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Reset */}
      <div className="text-center">
        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 text-sm text-red-500 hover:text-red-700"
        >
          <RotateCcw className="w-4 h-4" /> Reset All Progress
        </button>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, total }: { icon: React.ReactNode; label: string; value: number; total?: number }) {
  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4">
      <div className="flex items-center gap-2 mb-2">{icon}</div>
      <div className="text-2xl font-bold text-gray-900">
        {value}
        {total !== undefined && <span className="text-sm text-gray-400 font-normal">/{total}</span>}
      </div>
      <div className="text-xs text-gray-500">{label}</div>
    </div>
  );
}
