import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  User as UserIcon,
  Mail,
  Shield,
  Calendar,
  Activity,
  FileText,
  ShieldCheck,
  UserX,
  ShieldAlert,
  Trash2,
  Phone,
  Gamepad2,
  Search
} from "lucide-react";

const UserDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [postSearch, setPostSearch] = useState("");

  const fetchUserDetails = async () => {
    setLoading(true);
    try {
      // Get user profile (using common profile endpoint or admin specific if needed)
      // Since we need full info, let's assume admin can get any user's profile
      const { data } = await axios.get(`http://localhost:5000/api/admin/users`, {
        params: { search: id },
        withCredentials: true
      });

      const foundUser = data?.data?.users?.find(u => u._id === id);
      setUser(foundUser);

      // Get user's posts
      const postsRes = await axios.get(`http://localhost:5000/api/admin/posts`, {
        params: { author: id },
        withCredentials: true
      });
      setPosts(postsRes?.data?.data?.posts || []);
    } catch (error) {
      console.error("Failed to fetch user details", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [id]);

  const handleAction = async (action) => {
    try {
      if (action === "delete") {
        if (!window.confirm("Are you sure?")) return;
        await axios.delete(`http://localhost:5000/api/admin/users/${id}`, { withCredentials: true });
        navigate("/admin/users");
      } else {
        await axios.patch(`http://localhost:5000/api/admin/users/${id}/${action}`, {}, { withCredentials: true });
        fetchUserDetails();
      }
    } catch (error) {
      alert("Action failed");
    }
  };

  if (loading) return <div className="text-center py-20 animate-pulse text-[#7c3aed] font-black italic">LOADING USER INTEL...</div>;
  if (!user) return <div className="text-center py-20 text-red-500 font-bold">USER NOT FOUND</div>;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <button
        onClick={() => navigate("/admin/users")}
        className="flex items-center gap-2 text-gray-400 hover:text-white transition-colors group font-bold uppercase tracking-widest text-xs"
      >
        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
        Back to Users
      </button>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Left Col: Profile info */}
        <div className="xl:col-span-1 space-y-8">
          <div className="bg-[#111114] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-br from-[#7c3aed] to-[#4c1d95] opacity-20" />

            <div className="relative flex flex-col items-center">
              <div className="w-32 h-32 rounded-[2rem] bg-[#1a1a20] border-4 border-[#0a0a0c] flex items-center justify-center text-[#7c3aed] text-5xl font-black mb-6 shadow-2xl rotate-3">
                {(user?.username || "?").charAt(0).toUpperCase()}
              </div>
              <h2 className="text-2xl font-black text-white italic tracking-tighter uppercase">{user?.username || "N/A"}</h2>
              <span className={`mt-2 text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-full border ${user.status === "Active" ? "border-green-500/30 text-green-400 bg-green-500/5" : "border-red-500/30 text-red-400 bg-red-500/5"
                }`}>
                {user.status}
              </span>
            </div>

            <div className="mt-10 space-y-6">
              {[
                { icon: Mail, label: "Email", value: user.email },
                { icon: Shield, label: "Role", value: user.role, highlight: true },
                { icon: Calendar, label: "Joined", value: new Date(user.createdAt).toLocaleDateString() },
                { icon: Phone, label: "Phone", value: user.phone || "N/A" },
                { icon: Gamepad2, label: "Hosted Game", value: user.hostedGame || "N/A" },
              ].map((item) => (
                <div key={item.label} className="flex items-center gap-4 group">
                  <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-[#a78bfa] transition-colors border border-white/5">
                    <item.icon size={18} />
                  </div>
                  <div>
                    <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest">{item.label}</p>
                    <p className={`font-bold ${item.highlight ? "text-[#a78bfa] uppercase italic tracking-tighter" : "text-white"}`}>{item.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 pt-8 border-t border-white/5 grid grid-cols-2 gap-4">
              {user.status !== "Active" ? (
                <button
                  onClick={() => handleAction("reactivate")}
                  className="col-span-2 py-4 bg-green-500/10 hover:bg-green-500/20 text-green-400 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-green-500/20"
                >
                  Reactivate Account
                </button>
              ) : (
                <>
                  <button
                    onClick={() => handleAction("suspend")}
                    className="py-4 bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-amber-500/20"
                  >
                    Suspend
                  </button>
                  <button
                    onClick={() => handleAction("block")}
                    className="py-4 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all border border-red-500/20"
                  >
                    Block
                  </button>
                </>
              )}
              <button
                onClick={() => handleAction("delete")}
                className="col-span-2 py-4 hover:bg-red-600 text-white rounded-2xl font-black uppercase tracking-widest text-[10px] transition-all bg-red-500 shadow-lg shadow-red-500/20"
              >
                DELETE USER PERMANENTLY
              </button>
            </div>
          </div>
        </div>

        {/* Right Col: Stats and Posts */}
        <div className="xl:col-span-2 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="bg-[#111114] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl flex items-center justify-between group overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#7c3aed] opacity-[0.03] rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
              <div>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Total Posts</p>
                <h3 className="text-4xl font-black text-white italic tracking-tighter">{posts.length}</h3>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-[#7c3aed]/10 flex items-center justify-center text-[#7c3aed] border border-[#7c3aed]/20">
                <FileText size={32} />
              </div>
            </div>

            <div className="bg-[#111114] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl flex items-center justify-between group overflow-hidden relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500 opacity-[0.03] rounded-full -mr-16 -mt-16 group-hover:scale-110 transition-transform" />
              <div>
                <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Account Verif.</p>
                <h3 className="text-4xl font-black text-white italic tracking-tighter">{user.isEmailVerified ? "SAFE" : "PENDING"}</h3>
              </div>
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 border border-blue-500/20">
                <ShieldCheck size={32} />
              </div>
            </div>
          </div>

          <div className="bg-[#111114] border border-white/5 rounded-[2.5rem] p-8 shadow-2xl">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
              <h3 className="text-xl font-black text-white uppercase italic tracking-tighter flex items-center gap-3">
                <FileText className="text-[#7c3aed]" />
                User <span className="text-[#a78bfa]">Activity Log</span>
              </h3>

              <div className="relative w-full sm:w-64">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={16} />
                <input
                  type="text"
                  placeholder="Search activity..."
                  className="w-full bg-[#0a0a0c] border border-white/10 rounded-2xl py-2 pl-12 pr-4 text-xs focus:border-[#7c3aed] focus:ring-1 focus:ring-[#7c3aed] transition-all outline-none"
                  value={postSearch}
                  onChange={(e) => setPostSearch(e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-4">
              {posts.filter(p => p.title.toLowerCase().includes(postSearch.toLowerCase())).length === 0 ? (
                <div className="py-12 text-center border-2 border-dashed border-white/5 rounded-3xl">
                  <p className="text-gray-500 font-bold uppercase tracking-widest text-xs">No activity found matching your search.</p>
                </div>
              ) : (
                posts.filter(p => p.title.toLowerCase().includes(postSearch.toLowerCase())).map(post => (
                  <div key={post._id} className="p-5 bg-white/[0.02] border border-white/5 rounded-2xl hover:border-[#7c3aed]/50 transition-all group flex items-start justify-between">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-500 group-hover:text-white transition-colors">
                        <FileText size={18} />
                      </div>
                      <div>
                        <p className="text-[10px] text-[#a78bfa] font-black uppercase tracking-widest mb-1">Post Created</p>
                        <p className="font-bold text-white group-hover:translate-x-1 transition-transform">{post.title}</p>
                        <p className="text-xs text-gray-500 mt-1">{new Date(post.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-black uppercase bg-green-500/10 text-green-400 px-3 py-1 rounded-full border border-green-500/20">ACTIVE</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserDetail;
