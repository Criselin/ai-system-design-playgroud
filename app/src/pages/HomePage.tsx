import { Link } from 'react-router-dom';
import { ArrowRight, Brain, Puzzle, Bug, BookOpen, Trophy } from 'lucide-react';
import { useProgressStore } from '@/stores/gameStore';
import { challenges } from '@/data/challenges';
import { scenarios } from '@/data/challenges';

export default function HomePage() {
  const { progress } = useProgressStore();
  const completedCount = Object.keys(progress.completedChallenges).length;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Hero */}
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-2 mb-4 px-4 py-2 bg-blue-50 rounded-full text-blue-700 text-sm font-medium">
          <Brain className="w-4 h-4" /> AI System Design Practice Platform
        </div>
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          Master AI Application Architecture
        </h1>
        <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
          Like LeetCode for AI system design. Practice building real-world AI architectures
          with drag-and-drop components, get instant feedback, and level up your skills.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link
            to="/challenges"
            className="inline-flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
          >
            Start Playing <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/knowledge"
            className="inline-flex items-center gap-2 px-6 py-3 bg-white text-gray-700 rounded-lg font-medium border border-gray-200 hover:bg-gray-50 transition-colors"
          >
            <BookOpen className="w-4 h-4" /> Browse Knowledge
          </Link>
        </div>
      </div>

      {/* Game Modes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        <GameModeCard
          icon={<Brain className="w-8 h-8 text-blue-500" />}
          title="Free Design"
          titleZh="自由设计"
          description="Build architecture from scratch. Drag components, connect them, configure settings, and get scored."
          color="blue"
        />
        <GameModeCard
          icon={<Puzzle className="w-8 h-8 text-purple-500" />}
          title="Fill the Gap"
          titleZh="补全架构"
          description="A partially complete architecture with missing components. Choose the right pieces to fill the gaps."
          color="purple"
        />
        <GameModeCard
          icon={<Bug className="w-8 h-8 text-red-500" />}
          title="Debug the Architecture"
          titleZh="Debug 架构"
          description="Find and fix bugs in existing architectures: wrong configs, missing components, bad connections."
          color="red"
        />
      </div>

      {/* Scenarios */}
      <div className="mb-12">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Scenarios</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {scenarios.map(s => {
            const scenarioChallenges = challenges.filter(c => c.scenario === s.id);
            const isComing = 'coming' in s && s.coming;
            return (
              <Link
                key={s.id}
                to={isComing ? '#' : '/challenges'}
                className={`p-4 rounded-xl border transition-all ${
                  isComing
                    ? 'bg-gray-50 border-gray-200 cursor-not-allowed opacity-60'
                    : 'bg-white border-gray-200 hover:border-blue-300 hover:shadow-md'
                }`}
              >
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">{s.icon}</span>
                  <div>
                    <h3 className="font-semibold text-gray-900">{s.name}</h3>
                    <p className="text-xs text-gray-500">{s.nameEn}</p>
                  </div>
                </div>
                <p className="text-sm text-gray-600 mb-2">{s.description}</p>
                {!isComing && (
                  <div className="text-xs text-gray-400">
                    {scenarioChallenges.length} challenges · L1-L{Math.max(...scenarioChallenges.map(c => c.level))}
                  </div>
                )}
                {isComing && (
                  <span className="inline-block text-xs bg-gray-200 text-gray-500 px-2 py-0.5 rounded-full">Coming Soon</span>
                )}
              </Link>
            );
          })}
        </div>
      </div>

      {/* Stats */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4">Your Progress</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard label="Level" value={`Lv.${progress.level}`} icon={<Trophy className="w-5 h-5 text-yellow-500" />} />
          <StatCard label="XP" value={`${progress.xp}`} icon={<span className="text-lg">⭐</span>} />
          <StatCard label="Completed" value={`${completedCount}`} icon={<span className="text-lg">✅</span>} />
          <StatCard label="Cards Read" value={`${progress.cardReads.length}`} icon={<BookOpen className="w-5 h-5 text-blue-500" />} />
        </div>
      </div>
    </div>
  );
}

function GameModeCard({ icon, title, titleZh, description, color }: {
  icon: React.ReactNode; title: string; titleZh: string; description: string; color: string;
}) {
  const bgMap: Record<string, string> = { blue: 'bg-blue-50', purple: 'bg-purple-50', red: 'bg-red-50' };
  return (
    <div className={`${bgMap[color]} rounded-xl p-6 border border-transparent`}>
      <div className="mb-3">{icon}</div>
      <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
      <p className="text-xs text-gray-500 mb-2">{titleZh}</p>
      <p className="text-sm text-gray-600">{description}</p>
    </div>
  );
}

function StatCard({ label, value, icon }: { label: string; value: string; icon: React.ReactNode }) {
  return (
    <div className="bg-white rounded-lg p-3 flex items-center gap-3">
      {icon}
      <div>
        <div className="text-lg font-bold text-gray-900">{value}</div>
        <div className="text-xs text-gray-500">{label}</div>
      </div>
    </div>
  );
}
