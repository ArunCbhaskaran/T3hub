import { useState, useEffect } from "react";
import axios from "axios";
import { CheckCircle, XCircle, Eye, AlertCircle } from "lucide-react";
import ConfirmationModal from "../../components/common/ConfirmationModal";

const TournamentRequestManager = () => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  
  // Modal states
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState(null); // 'approve' | 'reject'
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("http://localhost:5000/api/admin/tournament-requests", {
        withCredentials: true
      });
      setRequests(data?.data?.requests || []);
    } catch (err) {
      setError("Failed to fetch tournament requests");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleActionClick = (request, action) => {
    setSelectedRequest(request);
    setConfirmAction(action);
    setIsConfirmOpen(true);
  };

  const handleConfirmAction = async () => {
    if (!selectedRequest || !confirmAction) return;
    
    setActionLoading(true);
    try {
      await axios.put(`http://localhost:5000/api/admin/tournament-requests/${selectedRequest._id}/${confirmAction}`, {}, {
        withCredentials: true
      });
      setIsConfirmOpen(false);
      fetchRequests(); // Refresh list
    } catch (err) {
      console.error(`Failed to ${confirmAction} request`, err);
      // Optional: show error toast here
    } finally {
      setActionLoading(false);
      setSelectedRequest(null);
      setConfirmAction(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#a78bfa]"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div>
        <h2 className="text-2xl font-black italic tracking-tighter text-white uppercase flex items-center gap-3">
          <AlertCircle className="text-amber-500" />
          Pending <span className="text-amber-500">Tournament Requests</span>
        </h2>
        <p className="text-gray-400 mt-1 font-medium text-sm">Review organizers requesting to create or edit tournaments.</p>
      </div>

      {error && (
        <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm font-semibold">
          {error}
        </div>
      )}

      {requests.length === 0 ? (
        <div className="bg-[#111114] border border-white/5 rounded-2xl p-12 text-center shadow-xl">
          <CheckCircle className="mx-auto h-12 w-12 text-emerald-500/50 mb-4" />
          <h3 className="text-lg font-bold text-white mb-1">All caught up!</h3>
          <p className="text-gray-400 text-sm">There are no pending tournament requests to review.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {requests.map((req) => (
            <div key={req._id} className="bg-[#111114] border border-white/5 rounded-2xl p-5 shadow-lg flex flex-col md:flex-row gap-6 md:items-center hover:border-white/10 transition-colors">
              
              {/* Request Info */}
              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-3">
                  <span className={`px-2 py-1 rounded text-[10px] font-black uppercase tracking-wider ${
                    req.action === 'create' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-blue-500/10 text-blue-400'
                  }`}>
                    {req.action === 'create' ? 'NEW CREATION' : 'EDIT EXISTING'}
                  </span>
                  <span className="text-xs text-gray-500 font-bold">
                    Requested on {new Date(req.createdAt).toLocaleDateString()}
                  </span>
                </div>
                
                <h3 className="text-xl font-bold text-white truncate">
                  {req.data?.name || "Unnamed Tournament"}
                </h3>
                
                <div className="flex items-center gap-4 text-sm text-gray-400">
                  <span className="flex items-center gap-1">
                    <span className="font-semibold text-gray-300">Organizer:</span> 
                    {req.organizer?.username || "Unknown"}
                  </span>
                  <span className="flex items-center gap-1">
                    <span className="font-semibold text-gray-300">Game:</span> 
                    {req.data?.game || "Unknown"}
                  </span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 shrink-0">
                {req.status === 'pending' ? (
                  <>
                    <button 
                      onClick={() => handleActionClick(req, 'approve')}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold rounded-xl transition-colors text-sm"
                    >
                      <CheckCircle size={16} />
                      Approve
                    </button>
                    <button 
                      onClick={() => handleActionClick(req, 'reject')}
                      className="flex items-center justify-center gap-2 px-4 py-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 font-bold rounded-xl transition-colors text-sm border border-red-500/20"
                    >
                      <XCircle size={16} />
                      Reject
                    </button>
                  </>
                ) : (
                  <span className={`px-4 py-2 rounded-xl text-sm font-bold border flex items-center gap-2 ${
                    req.status === 'approved' 
                      ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' 
                      : 'bg-red-500/10 text-red-500 border-red-500/20'
                  }`}>
                    {req.status === 'approved' ? <CheckCircle size={16}/> : <XCircle size={16}/>}
                    {req.status === 'approved' ? 'Approved' : 'Rejected'}
                  </span>
                )}
              </div>

            </div>
          ))}
        </div>
      )}

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={isConfirmOpen}
        onClose={() => !actionLoading && setIsConfirmOpen(false)}
        onConfirm={handleConfirmAction}
        title={confirmAction === 'approve' ? "Approve Request?" : "Reject Request?"}
        message={
          confirmAction === 'approve' 
            ? `Are you sure you want to approve "${selectedRequest?.data?.name}"? This will make the changes live immediately.`
            : `Are you sure you want to reject the request for "${selectedRequest?.data?.name}"?`
        }
        confirmText={actionLoading ? "Processing..." : confirmAction === 'approve' ? "Approve" : "Reject"}
      />
    </div>
  );
};

export default TournamentRequestManager;
