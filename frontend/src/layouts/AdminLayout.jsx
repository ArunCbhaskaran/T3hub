import { useState } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import ConfirmationModal from "../components/common/ConfirmationModal";
import {
  LayoutDashboard,
  Users,
  FileText,
  AlertCircle as AlertTriangle,
  Settings,
  LogOut,
  Menu,
  X,
  User as UserIcon,
  Trophy,
  ChevronRight,
  ShieldCheck as ShieldUser
} from "lucide-react";

const AdminLayout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "Admin";
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  const menuItems = [
    { name: "Dashboard", path: "/admin/dashboard", icon: LayoutDashboard },
    { name: "Users", path: "/admin/users", icon: Users },
    { name: "Tournaments", path: "/admin/tournaments", icon: Trophy },
    { name: "Requests", path: "/admin/requests", icon: AlertTriangle },
    { name: "Role Upgrades", path: "/admin/role-upgrades", icon: ShieldUser },
    { name: "Reports", path: "/admin/reports", icon: AlertTriangle },
    { name: "Settings", path: "/admin/settings", icon: Settings },
  ];

  const handleLogout = () => {
    localStorage.clear();
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-[#0a0a0c] text-white flex font-sans">
      {/* Sidebar */}
      <aside
        className={`${isSidebarOpen ? "w-64" : "w-20"
          } bg-[#111114] border-r border-white/10 transition-all duration-300 flex flex-col fixed inset-y-0 z-50`}
      >
        {/* Admin Profile Area - Toggles Sidebar */}
        <div
          onClick={() => setIsSidebarOpen(!isSidebarOpen)}
          className={`h-24 flex items-center ${isSidebarOpen ? "px-6" : "justify-center"} border-b border-white/5 bg-gradient-to-r from-[#1a1a20] to-[#111114] cursor-pointer hover:bg-white/5 transition-all group`}
        >
          <div className="relative">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#7c3aed] to-[#4c1d95] flex items-center justify-center border-2 border-white/10 shadow-lg group-hover:scale-105 transition-transform overflow-hidden">
              <UserIcon size={24} className="text-white" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-[#111114] rounded-full shadow-lg" />
          </div>

          {isSidebarOpen && (
            <div className="ml-4 animate-in fade-in slide-in-from-left-2 duration-300">
              <p className="text-sm font-black text-white italic tracking-tighter uppercase leading-none">{username}</p>
              <p className="text-[10px] text-[#a78bfa] font-black tracking-widest uppercase mt-1">Super Admin</p>
            </div>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 py-8 px-3 space-y-2 overflow-y-auto custom-scrollbar">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-200 group relative ${isActive
                  ? "bg-[#7c3aed] text-white shadow-[0_8px_20px_rgba(124,58,237,0.25)]"
                  : "text-gray-400 hover:bg-white/5 hover:text-white"
                  }`}
              >
                <Icon size={20} className={isActive ? "" : "group-hover:text-[#a78bfa] transition-colors"} />
                {isSidebarOpen && (
                  <>
                    <span className="font-semibold text-sm">{item.name}</span>
                    {isActive && (
                      <ChevronRight size={14} className="ml-auto opacity-60" />
                    )}
                  </>
                )}
                {!isSidebarOpen && isActive && (
                  <div className="absolute left-0 w-1 h-8 bg-white rounded-r-full" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-white/5 bg-[#0a0a0c]/50">
          <button
            onClick={() => setIsLogoutModalOpen(true)}
            className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-red-400 hover:bg-red-500/10 transition-all duration-200 group ${!isSidebarOpen && "justify-center"
              }`}
          >
            <LogOut size={20} className="group-hover:scale-110 transition-transform" />
            {isSidebarOpen && <span className="font-bold text-sm uppercase tracking-wider">Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ${isSidebarOpen ? "ml-64" : "ml-20"
          }`}
      >


        {/* Dynamic Content */}
        <main className="flex-1 p-8 bg-gradient-to-b from-[#0a0a0c] to-[#0d0d12]">
          <Outlet />
        </main>
      </div>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Logout"
        message="Are you sure you want to sign out?"
        confirmText="Logout"
      />
    </div>
  );
};

export default AdminLayout;
