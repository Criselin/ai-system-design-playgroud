import { Link, Outlet, useLocation } from 'react-router-dom';
import { Brain, BookOpen, User, Home, Trophy } from 'lucide-react';
import { useProgressStore } from '@/stores/gameStore';

const levelNames = ['', 'Prompt Rookie', 'RAG Explorer', 'Pipeline Builder', 'System Thinker', 'Design Master'];

export default function Layout() {
  const location = useLocation();
  const { progress } = useProgressStore();

  // Hide header in play mode for more canvas space
  const isPlayMode = location.pathname.startsWith('/play/');

  if (isPlayMode) {
    return <Outlet />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <Link to="/" className="flex items-center gap-2">
              <Brain className="w-7 h-7 text-blue-600" />
              <span className="font-bold text-lg text-gray-900">AI System Design Game</span>
            </Link>

            <nav className="flex items-center gap-1">
              <NavLink to="/" icon={<Home className="w-4 h-4" />} label="Home" current={location.pathname === '/'} />
              <NavLink to="/challenges" icon={<Trophy className="w-4 h-4" />} label="Challenges" current={location.pathname.startsWith('/challenges')} />
              <NavLink to="/knowledge" icon={<BookOpen className="w-4 h-4" />} label="Knowledge" current={location.pathname.startsWith('/knowledge')} />
              <NavLink to="/profile" icon={<User className="w-4 h-4" />} label="Profile" current={location.pathname === '/profile'} />
            </nav>

            <div className="flex items-center gap-2 text-sm">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                Lv.{progress.level} {levelNames[progress.level]}
              </span>
              <span className="text-gray-500">{progress.xp} XP</span>
            </div>
          </div>
        </div>
      </header>

      <main>
        <Outlet />
      </main>
    </div>
  );
}

function NavLink({ to, icon, label, current }: { to: string; icon: React.ReactNode; label: string; current: boolean }) {
  return (
    <Link
      to={to}
      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
        current
          ? 'bg-blue-50 text-blue-700'
          : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
