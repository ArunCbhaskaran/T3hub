import { useState, useEffect } from "react";
import axios from "axios";
import { CheckCircle, XCircle, Clock, User as UserIcon, Shield } from "lucide-react";

const RoleUpgradeManager = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);

  const fetchRequests = async () => {
    try {
      const { data } = await axios.get("http://localhost:5000/api/admin/role-upgrade-requests", {
        withCredentials: true
      });
      setRequests(data.data.requests);
    } catch (error) {
      console.error("Failed to fetch role upgrade requests", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleAction = async (userId, action) => {
    setProcessingId(userId);
    try {
      let rejectionReason = "";
      if (action === "reject") {
        rejectionReason = prompt("Enter rejection reason:") || "Incomplete information provided";
      }

      await axios.post(`http://localhost:5000/api/admin/role-upgrade-requests/${userId}/handle`, {
        action,
        rejectionReason
      }, {
        withCredentials: true
      });

      alert(`Request ${action}ed successfully`);
      fetchRequests();
    } catch (error) {
      console.error(`Failed to ${action} request`, error);
      alert(`Failed to ${action} request: ` + (error.response?.data?.message || error.message));
    } finally {
      setProcessingId(null);
    }
  };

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
          Role Upgrade <span className="text-[#a78bfa]">Requests</span>
        </h1>
        <p className="text-gray-400 mt-2 font-medium">Review and manage Team Manager requests to become Event Managers.</p>
      </div>

      <div className="bg-[#111114] border border-white/5 rounded-[2rem] overflow-hidden shadow-2xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/5 bg-white/5">
                <th className="px-8 py-5 text-gray-400 text-[10px] font-black uppercase tracking-widest">User</th>
                <th className="px-8 py-5 text-gray-400 text-[10px] font-black uppercase tracking-widest md:table-cell hidden">Organization / Manager</th>
                <th className="px-8 py-5 text-gray-400 text-[10px] font-black uppercase tracking-widest md:table-cell hidden">Requested At</th>
                <th className="px-8 py-5 text-gray-400 text-[10px] font-black uppercase tracking-widest text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length > 0 ? (
                requests.map((user) => (
                  <tr key={user._id} className="border-b border-white/5 hover:bg-white/[0.02] transition-colors group">
                    <td className="px-8 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#1a1a20] to-[#111114] border border-white/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                          <UserIcon size={18} className="text-[#a78bfa]" />
                        </div>
                        <div>
                          <p className="font-bold text-white text-sm">{user.username}</p>
                          <p className="text-xs text-gray-500">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-8 py-6 md:table-cell hidden">
                      <div className="space-y-1">
                        <p className="font-bold text-gray-300 text-xs uppercase tracking-tighter italic flex items-center gap-2">
                           <Shield size={12} className="text-[#a78bfa]" /> {user.esportsName || "N/A"}
                        </p>
                        <p className="text-gray-500 text-[10px] font-black uppercase tracking-widest">{user.fullName || "N/A"}</p>
                      </div>
                    </td>
                    <td className="px-8 py-6 md:table-cell hidden">
                      <div className="flex items-center gap-2 text-gray-500 text-xs font-bold font-mono">
                        <Clock size={14} className="opacity-50" />
                        {new Date(user.roleUpgradeRequest?.requestedAt).toLocaleDateString()}
                      </div>
                    </td>
                    <td className="px-8 py-6">
                      <div className="flex items-center justify-end gap-3 font-sans">
                        <button
                          onClick={() => handleAction(user._id, "approve")}
                          disabled={processingId === user._id}
                          className="flex items-center gap-2 px-4 py-2 bg-green-500/10 hover:bg-green-500 text-green-400 hover:text-white border border-green-500/20 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <CheckCircle size={14} />
                          Approve
                        </button>
                        <button
                          onClick={() => handleAction(user._id, "reject")}
                          disabled={processingId === user._id}
                          className="flex items-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 rounded-xl text-xs font-black uppercase tracking-widest transition-all duration-300 transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <XCircle size={14} />
                          Reject
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className="px-8 py-20 text-center">
                    <div className="flex flex-col items-center gap-4">
                      <div className="w-16 h-16 rounded-3xl bg-white/5 border border-white/5 flex items-center justify-center">
                        <UserIcon size={32} className="text-gray-600" />
                      </div>
                      <div>
                        <p className="text-gray-300 font-bold text-lg">No Pending Requests</p>
                        <p className="text-gray-500 text-sm mt-1 uppercase tracking-widest font-black">All role upgrades have been processed!</p>
                      </div>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default RoleUpgradeManager;
