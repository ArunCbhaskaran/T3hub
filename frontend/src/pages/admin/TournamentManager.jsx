import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Trophy,
  Search,
  Filter,
  Trash2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Calendar,
  Users as UsersIcon,
  Tag
} from "lucide-react";

const TournamentManager = () => {
  const navigate = useNavigate();
  const [tournaments, setTournaments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [game, setGame] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);

  const fetchTournaments = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("http://localhost:5000/api/admin/tournaments", {
        params: { search, status, game, page, limit },
        withCredentials: true
      });
      setTournaments(data?.data?.tournaments || []);
      setTotalPages(data?.data?.pagination?.pages || 1);
    } catch (error) {
      console.error("Failed to fetch tournaments", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTournaments();
  }, [search, status, game, page]);

  const handleCancel = async (id) => {
    if (!window.confirm("Are you sure you want to cancel this tournament? This will set its status to 'cancelled'.")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/tournaments/${id}`, { withCredentials: true });
      fetchTournaments();
    } catch (error) {
      alert("Action failed: " + (error.response?.data?.message || "Please try again"));
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "upcoming": return "text-blue-400 bg-blue-400/10";
      case "ongoing": return "text-green-400 bg-green-400/10";
      case "completed": return "text-gray-400 bg-gray-400/10";
      case "cancelled": return "text-red-400 bg-red-400/10";
      default: return "text-gray-400 bg-gray-400/10";
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase flex items-center gap-3">
            <Trophy size={32} className="text-[#7c3aed]" />
            Tournaments <span className="text-[#a78bfa]">Management</span>
          </h1>
          <p className="text-gray-400 mt-1 font-medium">Oversee all hosted tournaments on the platform.</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="bg-[#111114] border border-white/5 rounded-3xl p-6 shadow-2xl flex flex-col lg:flex-row items-center gap-6">
        <div className="relative flex-1 w-full">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search tournaments by name..."
            className="w-full bg-[#0a0a0c] border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-[#7c3aed] focus:ring-1 focus:ring-[#7c3aed] transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap items-center gap-4 w-full lg:w-auto">
          <div className="flex items-center gap-2 bg-[#0a0a0c] border border-white/10 rounded-2xl px-4 py-3 min-w-[160px]">
            <Filter size={16} className="text-gray-500" />
            <select
              className="bg-transparent text-white text-sm outline-none w-full font-bold cursor-pointer"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="" className="bg-[#0a0a0c] text-white">All Status</option>
              <option value="upcoming" className="bg-[#0a0a0c] text-white">Upcoming</option>
              <option value="ongoing" className="bg-[#0a0a0c] text-white">Ongoing</option>
              <option value="completed" className="bg-[#0a0a0c] text-white">Completed</option>
              <option value="cancelled" className="bg-[#0a0a0c] text-white">Cancelled</option>
            </select>
          </div>

          <div className="flex items-center gap-2 bg-[#0a0a0c] border border-white/10 rounded-2xl px-4 py-3 min-w-[160px]">
            <Tag size={16} className="text-gray-500" />
            <select
              className="bg-transparent text-white text-sm outline-none w-full font-bold cursor-pointer"
              value={game}
              onChange={(e) => setGame(e.target.value)}
            >
              <option value="" className="bg-[#0a0a0c] text-white">All Games</option>
              <option value="BGMI" className="bg-[#0a0a0c] text-white">BGMI</option>
              <option value="Free Fire" className="bg-[#0a0a0c] text-white">Free Fire</option>
              <option value="Valorant" className="bg-[#0a0a0c] text-white">Valorant</option>
              <option value="EFOOTBALL" className="bg-[#0a0a0c] text-white">EFOOTBALL</option>
              <option value="FIFA" className="bg-[#0a0a0c] text-white">FIFA</option>
              <option value="CS:GO" className="bg-[#0a0a0c] text-white">CS:GO</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tournaments Table */}
      <div className="bg-[#111114] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Tournament</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Organizer</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Teams</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Status</th>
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
              ) : tournaments.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-12 text-center text-gray-500 font-bold">
                    No tournaments found.
                  </td>
                </tr>
              ) : (
                tournaments.map((t) => (
                  <tr key={t._id} className="hover:bg-white/[0.01] transition-colors group">
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-[#7c3aed]/10 border border-[#7c3aed]/20 flex items-center justify-center overflow-hidden">
                          {t.logo ? (
                            <img src={t.logo} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <Trophy size={20} className="text-[#a78bfa]" />
                          )}
                        </div>
                        <div>
                          <p className="font-bold text-white group-hover:text-[#a78bfa] transition-colors">{t.name}</p>
                          <div className="flex items-center gap-2 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                            <Calendar size={10} />
                            {new Date(t.startDate).toLocaleDateString()}
                            <span className="mx-1">•</span>
                            <Tag size={10} />
                            {t.game}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div>
                        <p className="text-sm font-bold text-gray-300">{t.organizer?.username || "Unknown"}</p>
                        <p className="text-[10px] text-gray-500">{t.organizer?.email || ""}</p>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <div className="flex items-center gap-2">
                        <UsersIcon size={14} className="text-gray-500" />
                        <span className="text-sm font-bold text-white">
                          {t.registeredTeams} / {t.maxTeams}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-5">
                      <span className={`text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full ${getStatusColor(t.status)}`}>
                        {t.status}
                      </span>
                    </td>
                    <td className="px-6 py-5 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => navigate(`/tournaments/${t._id}`)}
                          className="p-2 hover:bg-[#7c3aed]/10 text-gray-400 hover:text-[#7c3aed] rounded-lg transition-all"
                          title="View Tournament"
                        >
                          <Eye size={18} />
                        </button>
                        {t.status !== "cancelled" && (
                          <button
                            onClick={() => handleCancel(t._id)}
                            className="p-2 hover:bg-red-500/10 text-gray-400 hover:text-red-500 rounded-lg transition-all"
                            title="Cancel Tournament"
                          >
                            <Trash2 size={18} />
                          </button>
                        )}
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

export default TournamentManager;
