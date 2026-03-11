import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Users,
  Search,
  Filter,
  Eye,
  Trash2,
  ShieldAlert,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  UserRoundX as UserX,
  Activity
} from "lucide-react";

const UserManager = () => {
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("http://localhost:5000/api/admin/users", {
        params: { search, role, status, page, limit },
        withCredentials: true
      });
      setUsers(data?.data?.users || []);
      setTotalPages(data?.data?.pagination?.pages || 1);
    } catch (error) {
      console.error("Failed to fetch users", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search, role, status, page]);

  const handleAction = async (id, action) => {
    try {
      if (action === "delete") {
        if (!window.confirm("Are you sure you want to delete this user?")) return;
        await axios.delete(`http://localhost:5000/api/admin/users/${id}`, { withCredentials: true });
      } else {
        await axios.patch(`http://localhost:5000/api/admin/users/${id}/${action}`, {}, { withCredentials: true });
      }
      fetchUsers();
    } catch (error) {
      alert("Action failed: " + (error.response?.data?.message || "Please try again"));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "Active": return "text-green-400 bg-green-400/10";
      case "Suspended": return "text-amber-400 bg-amber-400/10";
      case "Blocked": return "text-red-400 bg-red-400/10";
      default: return "text-gray-400 bg-gray-400/10";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase flex items-center gap-3">
            <Users size={32} className="text-[#7c3aed]" />
            Users <span className="text-[#a78bfa]">Management</span>
          </h1>
          <p className="text-gray-400 mt-1 font-medium">Oversee and manage system users.</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-[#111114] border border-white/5 rounded-3xl p-6 shadow-2xl flex flex-col lg:flex-row items-center gap-6">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search by username or email..."
            className="w-full bg-[#0a0a0c] border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-[#7c3aed] focus:ring-1 focus:ring-[#7c3aed] transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-[#0a0a0c] border border-white/10 rounded-2xl px-4 py-3 min-w-[140px]">
            <Filter size={16} className="text-gray-500" />
            <select
              className="bg-transparent text-white text-sm outline-none w-full font-bold cursor-pointer"
              value={role}
              onChange={(e) => setRole(e.target.value)}
            >
              <option value="" className="bg-[#0a0a0c] text-white">All Roles</option>
              <option value="admin" className="bg-[#0a0a0c] text-white">Admin</option>
              <option value="team_manager" className="bg-[#0a0a0c] text-white">Team Manager</option>
              <option value="event_manager" className="bg-[#0a0a0c] text-white">Event Manager</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-[#0a0a0c] border border-white/10 rounded-2xl px-4 py-3 min-w-[140px]">
            <Activity size={16} className="text-gray-500" />
            <select
              className="bg-transparent text-white text-sm outline-none w-full font-bold cursor-pointer"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="" className="bg-[#0a0a0c] text-white">All Status</option>
              <option value="Active" className="bg-[#0a0a0c] text-white">Active</option>
              <option value="Suspended" className="bg-[#0a0a0c] text-white">Suspended</option>
              <option value="Blocked" className="bg-[#0a0a0c] text-white">Blocked</option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-[#111114] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">User</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Role</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Joined Date</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#7c3aed] mx-auto"></div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500 font-bold">
                    No users found matching your filters.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user._id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-[#7c3aed]/10 border border-[#7c3aed]/20 flex items-center justify-center text-[#7c3aed] font-bold">
                          {(user?.username || "?").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <p className="font-bold text-white group-hover:text-[#a78bfa] transition-colors">{user?.username || "N/A"}</p>
                          <p className="text-xs text-gray-500">{user?.email || "N/A"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className="text-xs font-black uppercase tracking-widest px-3 py-1 bg-white/5 border border-white/10 rounded-full">
                        {user.role}
                      </span>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${getStatusColor(user.status)}`}>
                        {user.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-sm text-gray-400 font-medium">
                      {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "N/A"}
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => navigate(`/admin/users/${user._id}`)}
                          className="p-2 hover:bg-[#7c3aed]/10 text-gray-400 hover:text-[#7c3aed] rounded-lg transition-all"
                          title="View Profile"
                        >
                          <Eye size={18} />
                        </button>
                        {user.status !== "Active" ? (
                          <button
                            onClick={() => handleAction(user._id, "reactivate")}
                            className="p-2 hover:bg-green-500/10 text-gray-400 hover:text-green-400 rounded-lg transition-all"
                            title="Reactivate"
                          >
                            <ShieldCheck size={18} />
                          </button>
                        ) : (
                          <>
                            <button
                              onClick={() => handleAction(user._id, "suspend")}
                              className="p-2 hover:bg-amber-500/10 text-gray-400 hover:text-amber-400 rounded-lg transition-all"
                              title="Suspend"
                            >
                              <UserX size={18} />
                            </button>
                            <button
                              onClick={() => handleAction(user._id, "block")}
                              className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-400 rounded-lg transition-all"
                              title="Block"
                            >
                              <ShieldAlert size={18} />
                            </button>
                          </>
                        )}
                        <button
                          onClick={() => handleAction(user._id, "delete")}
                          className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-500 rounded-lg transition-all"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="px-8 py-6 bg-white/[0.01] border-t border-white/5 flex items-center justify-between">
          <p className="text-xs text-gray-500 font-bold uppercase tracking-widest">
            Page <span className="text-white">{page}</span> of <span className="text-white">{totalPages}</span>
          </p>
          <div className="flex items-center gap-3">
            <button
              disabled={page === 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
            >
              <ChevronLeft size={20} />
            </button>
            <button
              disabled={page === totalPages}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserManager;
