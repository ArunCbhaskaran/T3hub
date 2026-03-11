import { useState, useEffect } from "react";
import axios from "axios";
import { 
  FileText, 
  Search, 
  Trash2, 
  Eye, 
  User as UserIcon,
  ChevronLeft,
  ChevronRight,
  Filter
} from "lucide-react";

const PostManager = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [limit] = useState(10);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const { data } = await axios.get("http://localhost:5000/api/admin/posts", {
        params: { search, page, limit },
        withCredentials: true
      });
      setPosts(data?.data?.posts || []);
      setTotalPages(data?.data?.pagination?.pages || 1);
    } catch (error) {
      console.error("Failed to fetch posts", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [search, page]);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to remove this post?")) return;
    try {
      await axios.delete(`http://localhost:5000/api/admin/posts/${id}`, { withCredentials: true });
      fetchPosts();
    } catch (error) {
      alert("Failed to delete post");
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h1 className="text-3xl font-black italic tracking-tighter text-white uppercase flex items-center gap-3">
          <FileText size={32} className="text-[#7c3aed]" />
          Posts <span className="text-[#a78bfa]">Moderation</span>
        </h1>
        <p className="text-gray-400 mt-1 font-medium">Manage and moderate user generated content.</p>
      </div>

       {/* Search */}
       <div className="bg-[#111114] border border-white/5 rounded-3xl p-6 shadow-2xl">
        <div className="relative w-full max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
          <input
            type="text"
            placeholder="Search by title..."
            className="w-full bg-[#0a0a0c] border border-white/10 rounded-2xl py-3 pl-12 pr-4 text-sm focus:border-[#7c3aed] focus:ring-1 focus:ring-[#7c3aed] transition-all outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {/* Posts Grid */}
      <div className="bg-[#111114] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/[0.02]">
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Post Insight</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Author</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400">Date</th>
                <th className="px-6 py-5 text-xs font-black uppercase tracking-widest text-gray-400 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {loading ? (
                <tr>
                    <td colSpan="4" className="px-6 py-12 text-center">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#7c3aed] mx-auto"></div>
                    </td>
                </tr>
              ) : posts.length === 0 ? (
                <tr>
                    <td colSpan="4" className="px-6 py-12 text-center text-gray-500 font-bold uppercase tracking-widest text-xs">
                        No intel found in the database.
                    </td>
                </tr>
              ) : (
                posts.map(post => (
                  <tr key={post._id} className="group hover:bg-white/[0.01] transition-colors">
                    <td className="px-6 py-5">
                        <div className="max-w-md">
                            <p className="font-bold text-white group-hover:text-[#a78bfa] transition-colors line-clamp-1">{post.title}</p>
                            <p className="text-xs text-gray-500 mt-1 line-clamp-1">{post.content}</p>
                        </div>
                    </td>
                    <td className="px-6 py-5">
                        <div className="flex items-center gap-2">
                             <div className="w-6 h-6 rounded-md bg-white/5 flex items-center justify-center text-[10px] font-bold text-gray-400">
                                {post?.author?.username?.charAt(0).toUpperCase() || "?"}
                            </div>
                            <span className="text-xs font-bold text-gray-300">{post?.author?.username || "Unknown"}</span>
                        </div>
                    </td>
                    <td className="px-6 py-5 text-xs text-gray-500 font-bold">
                        {new Date(post.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-5 text-right">
                        <button 
                            onClick={() => handleDelete(post._id)}
                            className="p-2.5 bg-red-500/10 hover:bg-red-500 text-red-500 hover:text-white rounded-xl transition-all border border-red-500/20 opacity-0 group-hover:opacity-100"
                        >
                            <Trash2 size={16} />
                        </button>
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
               className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all font-bold"
            >
              <ChevronLeft size={20} />
            </button>
            <button
               disabled={page === totalPages}
               onClick={() => setPage(page + 1)}
               className="p-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 disabled:opacity-30 transition-all font-bold"
            >
              <ChevronRight size={20} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostManager;
