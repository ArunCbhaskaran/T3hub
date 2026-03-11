import { useState, useEffect } from "react";
import axios from "axios";
import { Users, FileText, UserPlus, Activity, ShieldAlert, TrendingUp } from "lucide-react";

const AdminDashboard = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    suspendedUsers: 0,
    totalPosts: 0,
    totalTournaments: 0,
    activeTournaments: 0,
    newUsersToday: 0
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await axios.get("http://localhost:5000/api/admin/stats", {
          withCredentials: true
        });
        setStats(data?.data || data);
      } catch (error) {
        console.error("Failed to fetch stats", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  const statCards = [
    { title: "Total Users", value: stats.totalUsers, icon: Users, color: "from-blue-500 to-indigo-600", shadow: "shadow-blue-500/20" },
    { title: "Active Users", value: stats.activeUsers, icon: Activity, color: "from-green-500 to-emerald-600", shadow: "shadow-emerald-500/20" },
    { title: "Total Posts", value: stats.totalPosts, icon: FileText, color: "from-purple-500 to-fuchsia-600", shadow: "shadow-purple-500/20" },
    { title: "Total Tournaments", value: stats.totalTournaments, icon: Activity, color: "from-amber-500 to-orange-600", shadow: "shadow-orange-500/20" },
    { title: "Active Hosting", value: stats.activeTournaments, icon: TrendingUp, color: "from-cyan-500 to-blue-600", shadow: "shadow-cyan-500/20" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#7c3aed]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase sm:text-4xl">
          Dashboard <span className="text-[#a78bfa]">Overview</span>
        </h1>
        <p className="text-gray-400 mt-2 font-medium">Welcome back! Here's what's happening today.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6">
        {statCards.map((card) => (
          <div
            key={card.title}
            className={`bg-[#111114] border border-white/5 rounded-3xl p-6 hover:border-white/20 transition-all duration-300 group ${card.shadow} shadow-2xl overflow-hidden relative`}
          >
            <div className={`absolute top-0 right-0 w-24 h-24 bg-gradient-to-br ${card.color} opacity-[0.03] rounded-full -mr-8 -mt-8 group-hover:scale-150 transition-transform duration-500`} />
            <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${card.color} flex items-center justify-center mb-4 shadow-lg group-hover:scale-110 transition-transform`}>
              <card.icon size={24} className="text-white" />
            </div>
            <p className="text-gray-400 text-xs font-black uppercase tracking-widest mb-1">{card.title}</p>
            <h3 className="text-3xl font-bold text-white tabular-nums">{card.value}</h3>
            <div className="mt-4 flex items-center gap-2 text-[10px] text-green-400 font-bold bg-green-400/10 w-fit px-2 py-1 rounded-full">
              <TrendingUp size={12} />
              +12% INCREMENT
            </div>
          </div>
        ))}
      </div>

      {/* Simple Chart Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#111114] border border-white/5 rounded-[2rem] p-8 shadow-2xl">
          <h3 className="text-xl font-bold text-white mb-8 flex items-center gap-3">
            <Activity className="text-[#7c3aed]" />
            User Activity Trends
          </h3>
          <div className="h-64 flex items-end justify-between gap-4">
            {[45, 78, 55, 90, 65, 80, 50].map((height, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-4 group">
                <div className="relative w-full">
                   <div 
                    className="w-full bg-gradient-to-t from-[#7c3aed] to-[#a78bfa] rounded-t-xl transition-all duration-700 ease-out group-hover:brightness-125 cursor-pointer relative"
                    style={{ height: `${height * 2}px` }}
                  >
                    <div className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#7c3aed] text-white text-[10px] font-black px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity">
                      {height}%
                    </div>
                  </div>
                </div>
                <span className="text-[10px] text-gray-500 font-black uppercase tracking-tighter">Day {i + 1}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-[#111114] border border-white/5 rounded-[2rem] p-8 shadow-2xl flex flex-col justify-center">
            <div className="space-y-6">
                <div className="flex items-center justify-between">
                    <h3 className="text-xl font-bold text-white">System Health</h3>
                    <span className="text-xs font-black text-green-400 uppercase tracking-widest flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse" />
                        Operational
                    </span>
                </div>
                
                <div className="space-y-4">
                    {[
                        { label: "Server Load", value: 32, color: "bg-blue-500" },
                        { label: "Memory Usage", value: 64, color: "bg-purple-500" },
                        { label: "Database Latency", value: 12, color: "bg-emerald-500" },
                    ].map((item) => (
                        <div key={item.label} className="space-y-2">
                            <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-gray-400">
                                <span>{item.label}</span>
                                <span>{item.value}%</span>
                            </div>
                            <div className="h-3 bg-white/5 rounded-full overflow-hidden p-0.5">
                                <div 
                                    className={`${item.color} h-full rounded-full transition-all duration-1000`} 
                                    style={{ width: `${item.value}%` }}
                                />
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
