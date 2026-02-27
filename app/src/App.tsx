import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import HomePage from '@/pages/HomePage';
import ChallengesPage from '@/pages/ChallengesPage';
import ChallengeDetailPage from '@/pages/ChallengeDetailPage';
import PlayPage from '@/pages/PlayPage';
import ReviewPage from '@/pages/ReviewPage';
import KnowledgePage from '@/pages/KnowledgePage';
import KnowledgeDetailPage from '@/pages/KnowledgeDetailPage';
import ProfilePage from '@/pages/ProfilePage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/challenges" element={<ChallengesPage />} />
          <Route path="/challenges/:id" element={<ChallengeDetailPage />} />
          <Route path="/knowledge" element={<KnowledgePage />} />
          <Route path="/knowledge/:id" element={<KnowledgeDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
        <Route path="/play/:id/:mode" element={<PlayPage />} />
        <Route path="/play/:id/:mode/review" element={<ReviewPage />} />
      </Routes>
    </BrowserRouter>
  );
}
