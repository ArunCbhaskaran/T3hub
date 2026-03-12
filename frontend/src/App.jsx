import { Routes, Route } from 'react-router-dom'
import HomePage from "./pages/HomePage"
import LoginPage from "./pages/loginPage"
import RegisterPage from "./pages/register"
import TournamentsPage from "./pages/TournamentsPage"
import TournamentDetailPage from "./pages/TournamentDetailPage"
import CreateTournamentPage from "./pages/CreateTournamentPage"
import EditTournamentPage from "./pages/EditTournamentPage"
import TeamRegistrationPage from "./pages/TeamRegistrationPage"
import ProfilePage from "./pages/ProfilePage"
import ProtectedRoute from "./components/ProtectedRoute"
import GuestRoute from "./components/GuestRoute"
import ForgotPasswordPage from "./pages/auth/ForgotPassword"

// Admin Components
import AdminLayout from "./layouts/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import UserManager from "./pages/admin/UserManager";
import UserDetail from "./pages/admin/UserDetail";
import PostManager from "./pages/admin/PostManager";
import TournamentManager from "./pages/admin/TournamentManager";
import TournamentRequestManager from "./pages/admin/TournamentRequestManager";
import RoleUpgradeManager from "./pages/admin/RoleUpgradeManager";


// ── Placeholder dashboards (replaced in later modules) ────────────────────────
// ── Placeholder dashboards ────────────────────────
const Dashboard = ({ role }) => {
  const username = localStorage.getItem("username") || "User";
  return (
    <div className="min-h-screen bg-[#0a0a0c] p-10 text-white flex flex-col items-center justify-center text-center">
      <h1 className="text-5xl font-black italic tracking-tighter uppercase mb-4">Welcome, <span className="text-[#a78bfa]">{username}</span>!</h1>
      <p className="text-gray-400 font-bold uppercase tracking-widest text-sm">Accessing <span className="text-white bg-[#7c3aed] px-3 py-1 rounded-lg ml-2">{role}</span> Terminal</p>
    </div>
  );
};

function App() {
  return (
    <>
      <Routes>
        {/* ──  Home page ──────────────────────────────────────────── */}
        <Route path="/" element={<HomePage />} />

        {/* ── Tournament listing & Details (Day 5 & 6) ───────────────────── */}
        <Route path="/tournaments" element={
          <ProtectedRoute>
            <TournamentsPage />
          </ProtectedRoute>
        } />
        <Route path="/tournaments/:id" element={
          <ProtectedRoute>
            <TournamentDetailPage />
          </ProtectedRoute>
        } />
        <Route path="/tournaments/create" element={
          <ProtectedRoute>
            <CreateTournamentPage />
          </ProtectedRoute>
        } />
        <Route path="/tournaments/:id/edit" element={
          <ProtectedRoute>
            <EditTournamentPage />
          </ProtectedRoute>
        } />
        <Route path="/tournaments/:id/register" element={
          <ProtectedRoute>
            <TeamRegistrationPage />
          </ProtectedRoute>
        } />

        {/* ── Auth pages ─────────────────────────────────────────────────── */}
        <Route path="/login" element={
          <GuestRoute>
            <LoginPage />
          </GuestRoute>
        } />
        <Route path="/register" element={
          <GuestRoute>
            <RegisterPage />
          </GuestRoute>
        } />
        <Route path="/forgot-password" element={
          <GuestRoute>
            <ForgotPasswordPage />
          </GuestRoute>
        } />

        {/* ── User Profile ───────────────────────────────────────────────── */}
        <Route path="/profile" element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        } />

        <Route path="/home" element={<HomePage />} />

        {/* ── Admin Dashboard Routes ──────────────────────────────────────── */}
        <Route path="/admin" element={
          <ProtectedRoute allowedRoles={["admin"]}>
            <AdminLayout />
          </ProtectedRoute>
        }>
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<UserManager />} />
          <Route path="users/:id" element={<UserDetail />} />
          <Route path="posts" element={<PostManager />} />
          <Route path="tournaments" element={<TournamentManager />} />
          <Route path="requests" element={<TournamentRequestManager />} />
          <Route path="role-upgrades" element={<RoleUpgradeManager />} />
          <Route path="reports" element={<Dashboard role="Reports" />} />
          <Route path="settings" element={<Dashboard role="Settings" />} />
        </Route>

        {/* ── Role-based dashboards ──── */}
        <Route path="/manager/dashboard" element={
          <ProtectedRoute allowedRoles={["event_manager"]}>
            <Dashboard role="Event Manager" />
          </ProtectedRoute>
        } />
        <Route path="/team-manager/dashboard" element={<Dashboard role="Team Manager" />} />
      </Routes>
    </>
  );
}

export default App
