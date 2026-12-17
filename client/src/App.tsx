import { useEffect, useState, useCallback } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Login from "./pages/Login";
import Welcome from "./pages/Welcome";
import Dashboard from "./pages/Dashboard";
import RoadmapDetail from "./pages/RoadmapDetail";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import Guide from "./pages/Guide";
import TutorialDetail from "./pages/TutorialDetail";
import TutorialLesson from "./pages/TutorialLesson";
import LanguageSetup from "./pages/LanguageSetup";
import Practice from "./pages/Practice";
import PracticeQuestion from "./pages/PracticeQuestion";
import Leaderboard from "./pages/Leaderboard";
import Projects from "./pages/Projects";
import ProjectDetail from "./pages/ProjectDetail";
import ProjectStepLesson from "./pages/ProjectStepLesson";
import Forum from "./pages/Forum";
import ForumDetail from "./pages/ForumDetail";
import Landing from "./pages/Landing";
import Career from "./pages/Career";
import CareerDetail from "./pages/CareerDetail";
import Competition from "./pages/Competition";
import CompetitionDetail from "./pages/CompetitionDetail";
import CompetitionQuestions from "./pages/CompetitionQuestions";
import Reports from "./pages/Reports";
import Snippets from "./pages/Snippets";
import WrongBook from "./pages/WrongBook";
import AIAssistant from "./components/AIAssistant";
import GlobalSearch from "./components/GlobalSearch";
import MobileNav from "./components/MobileNav";
import PointsToast from "./components/PointsToast";
import { useAuth } from "./hooks/useAuth";
import { applyTheme, getSavedTheme } from "./theme";
import { getPrimaryLanguage } from "./lib/language";

function AuthedHome() {
  return getPrimaryLanguage() ? <Navigate to="/dashboard" replace /> : <Navigate to="/welcome" replace />;
}

function LoginRedirect() {
  return getPrimaryLanguage() ? <Navigate to="/dashboard" replace /> : <Navigate to="/welcome" replace />;
}

export default function App() {
  const { token } = useAuth();
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    applyTheme(getSavedTheme());
  }, []);

  const handleSearchToggle = useCallback(() => setSearchOpen(v => !v), []);

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen(v => !v);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  return (
    <div className="app-shell">
      <div className="app-content">
        <Routes>
          <Route path="/login" element={token ? <LoginRedirect /> : <Login />} />
          <Route path="/register" element={token ? <LoginRedirect /> : <Login />} />
          <Route path="/" element={token ? <AuthedHome /> : <Welcome />} />
          <Route path="/welcome" element={<Welcome />} />
          <Route path="/landing" element={<Landing />} />
          <Route path="/dashboard" element={token ? <Dashboard /> : <Navigate to="/login" replace />} />
          <Route path="/roadmaps/:id" element={token ? <RoadmapDetail /> : <Navigate to="/login" replace />} />
          <Route path="/profile" element={token ? <Profile /> : <Navigate to="/login" replace />} />
          <Route path="/settings" element={token ? <Settings /> : <Navigate to="/login" replace />} />
          <Route path="/guide" element={token ? <Guide /> : <Navigate to="/login" replace />} />
          <Route path="/language-setup" element={token ? <LanguageSetup /> : <Navigate to="/login" replace />} />
          <Route path="/tutorials/:id" element={token ? <TutorialDetail /> : <Navigate to="/login" replace />} />
          <Route path="/tutorials/:id/:lessonId" element={token ? <TutorialLesson /> : <Navigate to="/login" replace />} />
          <Route path="/practice" element={token ? <Practice /> : <Navigate to="/login" replace />} />
          <Route path="/practice/:id" element={token ? <PracticeQuestion /> : <Navigate to="/login" replace />} />
          <Route path="/leaderboard" element={token ? <Leaderboard /> : <Navigate to="/login" replace />} />
          <Route path="/projects" element={token ? <Projects /> : <Navigate to="/login" replace />} />
          <Route path="/projects/:id" element={token ? <ProjectDetail /> : <Navigate to="/login" replace />} />
          <Route path="/projects/:id/steps/:stepIndex" element={token ? <ProjectStepLesson /> : <Navigate to="/login" replace />} />
          <Route path="/forum" element={token ? <Forum /> : <Navigate to="/login" replace />} />
          <Route path="/forum/:id" element={token ? <ForumDetail /> : <Navigate to="/login" replace />} />
          <Route path="/career" element={token ? <Career /> : <Navigate to="/login" replace />} />
          <Route path="/career/:id" element={token ? <CareerDetail /> : <Navigate to="/login" replace />} />
          <Route path="/competition" element={token ? <Competition /> : <Navigate to="/login" replace />} />
          <Route path="/competition/:id" element={token ? <CompetitionDetail /> : <Navigate to="/login" replace />} />
          <Route path="/competition/:id/questions" element={token ? <CompetitionQuestions /> : <Navigate to="/login" replace />} />
          <Route path="/reports" element={token ? <Reports /> : <Navigate to="/login" replace />} />
          <Route path="/snippets" element={token ? <Snippets /> : <Navigate to="/login" replace />} />
          <Route path="/wrong-book" element={token ? <WrongBook /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {token && <AIAssistant />}
      {token && <MobileNav />}
      <PointsToast />
      <GlobalSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
