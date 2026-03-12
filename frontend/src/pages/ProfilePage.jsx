import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";
import Header from "../components/home/header";
import UpgradeFormModal from "../components/common/UpgradeFormModal";
import { User, ShieldUser, Phone, Mail, Calendar, MapPin, Users, Trophy, PlayCircle, AlertCircle } from "lucide-react";

export default function ProfilePage() {
  const navigate = useNavigate();
  const username = localStorage.getItem("username") || "User";
  const [role, setRole] = useState(localStorage.getItem("role") || "team_manager");

  const [userData, setUserData] = useState(null);
  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const [isUpgradeModalOpen, setIsUpgradeModalOpen] = useState(false);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [upgradeError, setUpgradeError] = useState("");

  useEffect(() => {
    if (localStorage.getItem("role") === "admin") {
      navigate("/admin/dashboard", { replace: true });
      return;
    }

    const fetchData = async () => {
      try {
        const [meRes, dashRes] = await Promise.all([
          api.get("/auth/me"),
          api.get("/auth/dashboard")
        ]);
        setUserData(meRes.data.data.user);
        setRole(meRes.data.data.user.role);
        localStorage.setItem("role", meRes.data.data.user.role);
        setDashboardData(dashRes.data.data);
      } catch (err) {
        console.error("Failed to fetch data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const formatRole = (r) => {
    if (r === "event_manager") return "Event Manager";
    if (r === "team_manager") return "Team Manager";
    return r;
  };

  const handleUpgrade = async (formData) => {
    setIsUpgrading(true);
    setUpgradeError("");
    try {
      const res = await api.put("/auth/upgrade", formData);

      const updatedUser = res.data.data.user;
      // Role hasn't changed yet, just the request status
      setUserData(prev => ({ 
        ...prev, 
        roleUpgradeRequest: updatedUser.roleUpgradeRequest 
      }));
      setIsUpgradeModalOpen(false);
      // Optional: alert or toast for success
      alert("Role upgrade request sent to Admin successfully.");
    } catch (err) {
      setUpgradeError(err.response?.data?.message || "Failed to upgrade role");
      throw err; // Rethrow so the modal can display the error
    } finally {
      setIsUpgrading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "upcoming": return "text-silver bg-silver/10 border border-silver/20";
      case "ongoing": return "text-white bg-white/10 border border-white/20";
      case "completed": return "text-slate-400 bg-slate-400/10 border border-slate-400/20";
      default: return "text-slate-400 bg-slate-400/10 border border-slate-400/20";
    }
  };

  const getPositionBadge = (pos) => {
    if (pos === 1) return <span className="ml-3 px-3 py-0.5 rounded-full bg-white/10 text-white text-xs font-bold border border-white/20 tracking-wider">1st Place</span>;
    if (pos === 2) return <span className="ml-3 px-3 py-0.5 rounded-full bg-slate-300/10 text-slate-300 text-xs font-bold border border-slate-300/20 tracking-wider">2nd Place</span>;
    if (pos === 3) return <span className="ml-3 px-3 py-0.5 rounded-full bg-slate-400/10 text-slate-400 text-xs font-bold border border-slate-400/20 tracking-wider">3rd Place</span>;
    if (pos) return <span className="ml-3 px-3 py-0.5 rounded-full bg-white/10 text-slate-300 text-xs font-bold border border-white/10 tracking-wider">#{pos} Place</span>;
    return <span className="ml-3 px-3 py-0.5 rounded-full bg-white/5 text-slate-400 text-xs border border-white/5 tracking-wider">N/A</span>;
  };

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)", color: "var(--text)", position: "relative", transition: "background 0.3s" }}>
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 0%, rgba(59,130,246,0.06) 0%, transparent 60%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Header />

        <div className="max-w-[1200px] w-full mx-auto my-12 px-6 flex flex-col lg:flex-row gap-8 items-start">

          {/* LEFT PANEL: PROFILE INFO */}
          <div style={{ width: "100%", maxWidth: 380, flexShrink: 0 }}>
            <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "2rem", display: "flex", flexDirection: "column", alignItems: "center", textAlign: "center", transition: "background 0.3s" }}>

              <div style={{ width: 96, height: 96, borderRadius: "50%", background: "linear-gradient(135deg, var(--primary), var(--accent))", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "2.5rem", fontWeight: 900, color: "#fff", marginBottom: "1rem", boxShadow: "0 0 20px rgba(59,130,246,0.3)" }}>
                {username.charAt(0).toUpperCase()}
              </div>
              <h1 style={{ fontSize: "1.5rem", fontWeight: 900, marginBottom: "0.25rem", color: "var(--text)" }}>{username}</h1>

              <div style={{ display: "inline-block", padding: "0.35rem 1rem", background: "rgba(34,211,238,0.1)", color: "var(--accent)", borderRadius: 999, fontSize: "0.72rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: "2rem", border: "1px solid rgba(34,211,238,0.2)" }}>
                {formatRole(role)}
              </div>

              {!isLoading && (role === "Event Manager" || role === "event_manager") ? (
                <>
                  {userData && (
                    <div style={{ width: "100%", background: "var(--surface-2)", borderRadius: 12, padding: "1.25rem", border: "1px solid var(--border)", textAlign: "left", marginBottom: "1.5rem" }}>
                      <h3 style={{ color: "var(--text-muted)", fontSize: "0.78rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: "1rem", display: "flex", alignItems: "center", gap: 8 }}>
                        <ShieldUser size={16} /> Manager Details
                      </h3>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Organization</span>
                          <strong style={{ fontSize: "0.85rem", color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{userData.esportsName || "N/A"}</strong>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Manager</span>
                          <strong style={{ fontSize: "0.85rem", color: "var(--text)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{userData.fullName || "N/A"}</strong>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: 4 }}><Mail size={10} /> Email</span>
                          <strong style={{ fontSize: "0.85rem", color: "var(--text)", wordBreak: "break-all" }}>{userData.email || "N/A"}</strong>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                          <span style={{ fontSize: "0.72rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", display: "flex", alignItems: "center", gap: 4 }}><Phone size={10} /> Phone</span>
                          <strong style={{ fontSize: "0.85rem", color: "var(--text)" }}>{userData.phone || "N/A"}</strong>
                        </div>
                      </div>
                    </div>
                  )}

                  <div style={{ width: "100%", background: "var(--surface-2)", borderRadius: 12, padding: "1.25rem", border: "1px solid var(--border)" }}>
                    <h3 style={{ color: "var(--text)", fontWeight: 700, marginBottom: "0.25rem" }}>Manager Actions</h3>
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1rem" }}>Host and manage your own tournaments.</p>
                    <button
                      onClick={() => navigate("/tournaments/create")}
                      style={{ width: "100%", padding: "0.75rem", borderRadius: 10, background: "var(--primary)", color: "#fff", fontWeight: 700, border: "none", cursor: "pointer", transition: "all 0.2s" }}
                    >
                      + Create Tournament
                    </button>
                  </div>
                </>
              ) : !isLoading && (
                <div style={{ width: "100%", background: "var(--surface-2)", borderRadius: 12, padding: "1.25rem", border: "1px solid var(--border)" }}>
                  <h3 style={{ color: "var(--text)", fontWeight: 700, marginBottom: "0.25rem" }}>
                    {userData?.roleUpgradeRequest?.status === "pending" 
                      ? "Request Pending" 
                      : userData?.roleUpgradeRequest?.status === "rejected"
                      ? "Request Rejected"
                      : "Want to host events?"}
                  </h3>
                  
                  {userData?.roleUpgradeRequest?.status === "pending" ? (
                    <div style={{ padding: "0.75rem", borderRadius: 10, background: "rgba(245,158,11,0.1)", border: "1px solid rgba(245,158,11,0.2)", color: "#f59e0b", fontSize: "0.85rem", marginBottom: "1rem", textAlign: "left", display: "flex", alignItems: "center", gap: 10 }}>
                      <AlertCircle size={20} />
                      <span>Admin Review (within 24h)</span>
                    </div>
                  ) : userData?.roleUpgradeRequest?.status === "rejected" ? (
                    <div style={{ padding: "0.75rem", borderRadius: 10, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#ef4444", fontSize: "0.85rem", marginBottom: "1rem", textAlign: "left" }}>
                      <p style={{ fontWeight: 700, marginBottom: 4 }}>Request Rejected by Admin</p>
                      <p style={{ fontSize: "0.75rem", opacity: 0.8 }}>Reason: {userData.roleUpgradeRequest.rejectionReason || "No reason provided"}</p>
                    </div>
                  ) : (
                    <p style={{ color: "var(--text-muted)", fontSize: "0.85rem", marginBottom: "1rem" }}>Upgrade your account to become an Event Manager today!</p>
                  )}

                  {upgradeError && <p style={{ color: "#f87171", fontSize: "0.78rem", marginBottom: "0.75rem" }}>{upgradeError}</p>}
                  
                  <button
                    onClick={() => setIsUpgradeModalOpen(true)}
                    disabled={isUpgrading || userData?.roleUpgradeRequest?.status === "pending"}
                    style={{ 
                      width: "100%", 
                      padding: "0.75rem", 
                      borderRadius: 10, 
                      background: userData?.roleUpgradeRequest?.status === "pending" ? "var(--border)" : "transparent",
                      color: userData?.roleUpgradeRequest?.status === "pending" ? "var(--text-muted)" : "var(--accent)", 
                      border: userData?.roleUpgradeRequest?.status === "pending" ? "1px solid var(--border)" : "2px solid var(--accent)", 
                      fontWeight: 700, 
                      cursor: userData?.roleUpgradeRequest?.status === "pending" ? "not-allowed" : "pointer", 
                      transition: "all 0.2s" 
                    }}
                  >
                    {userData?.roleUpgradeRequest?.status === "pending" 
                      ? "Pending Admin Review" 
                      : userData?.roleUpgradeRequest?.status === "rejected"
                      ? "Try Again"
                      : "Become Event Manager"}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT PANEL: DASHBOARD */}
          <div style={{ flex: 1, width: "100%", minWidth: 0 }}>
            {!isLoading && (role === "Event Manager" || role === "event_manager") ? (
              <>
                {dashboardData && (
                  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "2rem", display: "flex", flexDirection: "column", gap: "2rem", transition: "background 0.3s" }}>

                    {/* Currently Hosting */}
                    <div>
                      <h3 style={{ fontSize: "1.2rem", fontWeight: 900, color: "var(--text)", marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
                        <PlayCircle style={{ color: "var(--accent)" }} /> Currently Hosting
                      </h3>
                      {dashboardData.currentlyHosting?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                          {dashboardData.currentlyHosting.map(t => (
                            <div key={t._id} onClick={() => navigate(`/tournaments/${t._id}`)} style={{ padding: "1rem", borderRadius: 12, cursor: "pointer", display: "flex", flexDirection: "column", gap: 12, background: "var(--surface-2)", border: "1px solid var(--border)", transition: "border-color 0.2s" }}>
                              <div>
                                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>{t.name}</h4>
                                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={14} /> {new Date(t.startDate).toLocaleDateString()}</span>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={14} /> {t.game}</span>
                                </div>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 12, justifyContent: "flex-end" }}>
                                <span style={{ textTransform: "uppercase", fontSize: "0.72rem", fontWeight: 700, padding: "2px 10px", borderRadius: 999, background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>{t.status}</span>
                                {t.status !== "cancelled" && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); navigate(`/tournaments/${t._id}/edit`); }}
                                    style={{ padding: "0.35rem 0.6rem", background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-muted)", borderRadius: 8, cursor: "pointer" }}
                                    title="Edit Tournament"
                                  >
                                    ✏️
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : <p style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: "0.9rem" }}>No active tournaments right now.</p>}
                    </div>

                    {/* Pending Approvals */}
                    <div>
                      <h3 style={{ fontSize: "1.2rem", fontWeight: 900, color: "var(--text)", marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
                        <AlertCircle style={{ color: "var(--amber-500)" }} /> Pending Approvals
                      </h3>
                      {dashboardData.pendingRequests?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                          {dashboardData.pendingRequests.map(req => (
                            <div key={req._id} style={{ padding: "1rem", borderRadius: 12, cursor: "default", display: "flex", flexDirection: "column", gap: 12, background: "var(--surface-2)", border: "1px dashed var(--amber-500)", opacity: 0.8 }}>
                              <div>
                                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>{req.data?.name || "Unnamed Tournament"}</h4>
                                <div style={{ fontSize: "0.85rem", color: "var(--amber-400)", marginTop: 4, display: "flex", alignItems: "center", gap: 8 }}>
                                  <AlertCircle size={14} /> <span>Waiting for admin approval to {req.action}</span>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : <p style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: "0.9rem" }}>No requests waiting for approval.</p>}
                    </div>

                    {/* Hosted History */}
                    <div>
                      <h3 style={{ fontSize: "1.2rem", fontWeight: 900, color: "var(--text)", marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
                        <Trophy style={{ color: "var(--gold)" }} /> Hosted History
                      </h3>
                      {dashboardData.hosted?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                          {dashboardData.hosted.map(t => (
                            <div key={t._id} onClick={() => navigate(`/tournaments/${t._id}`)} style={{ padding: "1rem", borderRadius: 12, cursor: "pointer", background: "var(--surface-2)", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                              <div>
                                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>{t.name}</h4>
                                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={14} /> {new Date(t.startDate).toLocaleDateString()}</span>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><MapPin size={14} /> {t.game}</span>
                                </div>
                              </div>
                              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                                <span style={{ textTransform: "uppercase", fontSize: "0.72rem", fontWeight: 700, padding: "2px 10px", borderRadius: 999, background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>{t.status}</span>
                                {t.status !== "cancelled" && (
                                  <button
                                    onClick={(e) => { e.stopPropagation(); navigate(`/tournaments/${t._id}/edit`); }}
                                    style={{ padding: "0.35rem 0.6rem", background: "var(--surface)", border: "1px solid var(--border)", color: "var(--text-muted)", borderRadius: 8, cursor: "pointer" }}
                                    title="Edit Tournament"
                                  >
                                    ✏️
                                  </button>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : <p style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: "0.9rem" }}>You haven't completed any tracked tournaments yet.</p>}
                    </div>

                  </div>
                )}
              </>
            ) : !isLoading && (
              <>
                {dashboardData && (
                  <div style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "2rem", display: "flex", flexDirection: "column", gap: "2rem", transition: "background 0.3s" }}>

                    {/* Ongoing Registered */}
                    <div>
                      <h3 style={{ fontSize: "1.2rem", fontWeight: 900, color: "var(--text)", marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
                        <PlayCircle style={{ color: "var(--accent)" }} /> Ongoing Registered Tournaments
                      </h3>
                      {dashboardData.registered?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                          {dashboardData.registered.map(team => (
                            <div key={team._id} onClick={() => navigate(`/tournaments/${team.tournament._id}`)} style={{ padding: "1rem", borderRadius: 12, cursor: "pointer", background: "var(--surface-2)", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                              <div>
                                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>{team.tournament.name}</h4>
                                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4, display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--text)", fontWeight: 600 }}><Users size={14} style={{ color: "var(--accent)" }} /> {team.name}</span>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4 }}><Calendar size={14} /> {new Date(team.tournament.startDate).toLocaleDateString()}</span>
                                </div>
                              </div>
                              <span style={{ textTransform: "uppercase", fontSize: "0.72rem", fontWeight: 700, padding: "2px 10px", borderRadius: 999, background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>{team.tournament.status}</span>
                            </div>
                          ))}
                        </div>
                      ) : <p style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: "0.9rem" }}>You are not currently participating in any active tournaments.</p>}
                    </div>

                    {/* Played Tournaments */}
                    <div>
                      <h3 style={{ fontSize: "1.2rem", fontWeight: 900, color: "var(--text)", marginBottom: "1rem", paddingBottom: "0.5rem", borderBottom: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 12 }}>
                        <Trophy style={{ color: "var(--gold)" }} /> Played Tournaments
                      </h3>
                      {dashboardData.played?.length > 0 ? (
                        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                          {dashboardData.played.map(team => (
                            <div key={team._id} onClick={() => navigate(`/tournaments/${team.tournament._id}`)} style={{ padding: "1rem", borderRadius: 12, cursor: "pointer", background: "var(--surface-2)", border: "1px solid var(--border)", display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                              <div>
                                <h4 style={{ fontSize: "1.05rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>{team.tournament.name}</h4>
                                <div style={{ fontSize: "0.85rem", color: "var(--text-muted)", marginTop: 4, display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
                                  <span style={{ display: "flex", alignItems: "center", gap: 4, color: "var(--text)", fontWeight: 500 }}><Users size={14} style={{ color: "var(--text-muted)" }} /> {team.name}</span>
                                  {getPositionBadge(team.position)}
                                </div>
                              </div>
                              <span style={{ textTransform: "uppercase", fontSize: "0.72rem", fontWeight: 700, padding: "2px 10px", borderRadius: 999, background: "var(--surface)", color: "var(--text-muted)", border: "1px solid var(--border)" }}>{team.tournament.status}</span>
                            </div>
                          ))}
                        </div>
                      ) : <p style={{ color: "var(--text-muted)", fontStyle: "italic", fontSize: "0.9rem" }}>Your tournament history is empty.</p>}
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      <UpgradeFormModal
        isOpen={isUpgradeModalOpen}
        onClose={() => setIsUpgradeModalOpen(false)}
        onSubmit={handleUpgrade}
        isUpgrading={isUpgrading}
        initialManagerName={username}
      />
    </div>
  );
}
