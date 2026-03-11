import { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../api";
import Header from "../components/home/header";
import Footer from "../components/home/footer";
import ConfirmationModal from "../components/common/ConfirmationModal";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

const modeIcon = { Squad: "Squad", Duo: "Duo", Solo: "Solo" };
// Colored badges removed to fit the black/white/silver theme. Map name alone is sufficient.
const statusBadge = {
  upcoming: { bg: "rgba(255,255,255,0.08)", color: "#e2e8f0", label: "Upcoming" },
  ongoing: { bg: "rgba(255,255,255,0.15)", color: "#ffffff", label: "Live" },
  completed: { bg: "rgba(255,255,255,0.04)", color: "#64748b", label: "Completed" },
  cancelled: { bg: "rgba(255,255,255,0.04)", color: "#64748b", label: "Cancelled" },
};

export default function TournamentDetailPage() {
  const { id } = useParams();
  const [tournament, setTournament] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const currentUserId = localStorage.getItem("userId"); // Assume userId is stored upon login

  useEffect(() => {
    api
      .get(`/tournaments/${id}`)
      .then(({ data }) => setTournament(data.data.tournament))
      .catch(() => setError(true))
      .finally(() => setLoading(false));
  }, [id]);

  const handleCancelTournament = async () => {
    setIsCancelling(true);
    try {
      await api.delete(`/tournaments/${id}`);
      // Update local state to reflect cancellation immediately
      setTournament(prev => ({ ...prev, status: "cancelled" }));
      setIsCancelModalOpen(false);
    } catch (err) {
      console.error("Failed to cancel tournament:", err);
      // Could add a toast or error message state here if desired
    } finally {
      setIsCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col text-slate-200 bg-black relative">
        <div className="absolute inset-0 bg-black/85 pointer-events-none z-0 backdrop-blur-[2px]"></div>
        <div className="relative z-10 flex flex-col min-h-screen">
          <Header />
          <div style={s.centerBox}>
            <div style={s.loader}></div>
            <p style={s.msgText}>Loading tournament data...</p>
          </div>
          <Footer />
        </div>
      </div>
    );
  }

  if (error || !tournament) {
    return (
      <div className="min-h-screen flex flex-col text-slate-200 bg-black relative">
        <div className="absolute inset-0 bg-black/85 pointer-events-none z-0 backdrop-blur-[2px]"></div>
        <div className="relative z-10 flex flex-col min-h-screen">
          <Header />
          <div style={s.centerBox}>
            <h1 style={s.errTitle}>404</h1>
            <p style={s.msgText}>Tournament not found or has been deleted.</p>
            <Link to="/tournaments" style={s.btnBack}>
              ← Back to Tournaments
            </Link>
          </div>
          <Footer />
        </div>
      </div>
    );
  }


  const st = statusBadge[tournament.status] || statusBadge.upcoming;
  const pct = Math.round((tournament.registeredTeams / tournament.maxTeams) * 100);
  const full = pct >= 100 || tournament.status === "cancelled";
  const isCancelled = tournament.status === "cancelled";

  return (
    <div
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)", color: "var(--text)", position: "relative", fontFamily: "'Segoe UI', Inter, sans-serif", transition: "background 0.3s" }}
    >
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(circle at 50% 0%, rgba(59,130,246,0.06) 0%, transparent 60%)", pointerEvents: "none", zIndex: 0 }} />
      <div style={{ position: "relative", zIndex: 1, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Header />

        {/* ── Banner / Hero ────────────────────────────────────────────── */}
        <div style={{
          ...s.heroBanner,
          backgroundImage: tournament.banner ? `url(${tournament.banner})` : "none",
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}>
          <div style={{
            ...s.heroOverlay,
            background: tournament.banner
              ? "linear-gradient(180deg, rgba(0,0,0,0.3) 0%, rgba(0,0,0,0.8) 100%)"
              : s.heroOverlay.background
          }} />
          <div style={s.heroContent}>
            <div style={s.badgesWrap}>
              <span style={s.badgeMap}>
                {tournament.map}
              </span>
              <span style={s.badgeMode}>{tournament.mode}</span>
              <span style={{ ...s.badgeStatus, color: st.color, background: st.bg }}>{st.label}</span>
            </div>

            {/* Logo + Title */}
            <div style={{ display: "flex", alignItems: "center", gap: "1.25rem", flexWrap: "wrap", marginBottom: "0.25rem" }}>
              {tournament.logo && (
                <img
                  src={tournament.logo}
                  alt="Tournament logo"
                  style={{
                    width: 80, height: 80, objectFit: "contain",
                    borderRadius: 16, border: "2px solid rgba(124,58,237,0.45)",
                    background: "rgba(15,15,26,0.85)",
                    boxShadow: "0 0 20px rgba(124,58,237,0.25)",
                    flexShrink: 0,
                  }}
                />
              )}
              <div>
                <h1 style={s.title}>{tournament.name}</h1>
                <p style={s.subtitle}>{tournament.game} • {formatDate(tournament.startDate)}</p>
              </div>
            </div>

            {currentUserId && tournament.organizer === currentUserId && !isCancelled && (
              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <Link to={`/tournaments/${tournament._id}/edit`} style={s.btnEdit}>
                  Edit Tournament
                </Link>
                <button onClick={() => setIsCancelModalOpen(true)} style={s.btnCancel}>
                  Cancel Tournament
                </button>
              </div>
            )}
          </div>
        </div>

        <main className="mainBody" style={s.mainBody}>
          {/* ── Left Column: Details ───────────────────────────────────── */}
          <div style={s.leftCol}>
            <section style={s.cardSection}>
              <h2 style={s.sectionTitle}>Prize Pool & Rewards</h2>
              <div style={s.prizeBig}>
                Total Pool: <span style={s.prizeAmt}>₹{tournament.prizePool.toLocaleString()}</span>
              </div>
              <p style={s.descText}>
                The prize distribution will be announced soon. Top performers may also be featured on the T3Hub leaderboards.
              </p>
            </section>

            <section style={s.cardSection}>
              <h2 style={s.sectionTitle}>Rules & Format</h2>
              <div style={s.descText}>
                <p style={{ marginBottom: "1rem" }}><strong>Format:</strong> {tournament.map} / {tournament.mode}</p>
                <div style={{ whiteSpace: "pre-wrap" }}>
                  {tournament.rules || "No specific rules provided for this tournament."}
                </div>
              </div>
            </section>
          </div>

          {/* ── Right Column: Registration Card ────────────────────────── */}
          <aside className="rightCol" style={s.rightCol}>
            <div style={s.regCard}>
              <div style={s.regHeader}>
                <span style={s.regFeeLabel}>Entry Fee</span>
                <span style={s.regFeeVal}>{tournament.entryFee === 0 ? "FREE" : `₹${tournament.entryFee}`}</span>
              </div>

              <div style={s.spotsInfo}>
                <span style={s.spotsText}>
                  <strong style={{ color: "#f8fafc" }}>{tournament.registeredTeams}</strong> / {tournament.maxTeams} Teams Registered
                </span>
                <span style={s.spotsText}>{full ? "Full" : `${tournament.maxTeams - tournament.registeredTeams} Left`}</span>
              </div>

              <div style={s.progressWrap}>
                <div style={s.progressTrack}>
                  <div style={{ ...s.progressBar, width: `${Math.min(pct, 100)}%`, background: full ? "#ef4444" : "#38bdf8" }} />
                </div>
              </div>

              <hr style={s.divider} />

              <div style={s.eventTimeBox}>
                <div style={s.timeRow}>
                  <div>
                    <span style={s.timeLabel}>Starts At</span>
                    <span style={s.timeVal}>{formatDate(tournament.startDate)}</span>
                  </div>
                </div>
              </div>

              {full || isCancelled ? (
                <button style={s.btnDisabled} disabled>
                  {isCancelled ? "Tournament Cancelled" : "Registrations Closed"}
                </button>
              ) : (
                <Link to={`/tournaments/${tournament._id}/register`} style={{ ...s.btnPrimary, display: "block", textAlign: "center", textDecoration: "none" }}>
                  Register Team
                </Link>
              )}

              <p style={s.secureNote}>🔒 Secure registration via T3Hub</p>
            </div>
          </aside>
        </main>

        <Footer />
      </div>

      <ConfirmationModal
        isOpen={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={handleCancelTournament}
        title="Cancel Tournament"
        message="Are you sure you want to cancel this tournament? This action will disable registrations and notify all participants. This cannot be undone."
        confirmText={isCancelling ? "Cancelling..." : "Yes, Cancel It"}
      />
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  centerBox: {
    flex: 1, display: "flex", flexDirection: "column",
    alignItems: "center", justifyContent: "center", minHeight: "60vh",
  },
  loader: {
    width: 40, height: 40, border: "4px solid rgba(255,255,255,0.1)",
    borderTopColor: "#38bdf8", borderRadius: "50%", animation: "spin 1s linear infinite",
    marginBottom: "1rem",
  },
  msgText: { color: "#64748b", fontSize: "1.1rem" },
  errTitle: { fontSize: "5rem", fontWeight: 900, color: "#f87171", margin: "0 0 1rem" },
  btnBack: {
    marginTop: "1.5rem", padding: "0.75rem 1.5rem", background: "rgba(255,255,255,0.05)",
    color: "#e2e8f0", textDecoration: "none", borderRadius: 8, fontWeight: 600,
    border: "1px solid rgba(255,255,255,0.1)",
  },
  btnEdit: {
    display: "inline-block",
    padding: "0.6rem 1.2rem",
    background: "rgba(56,189,248,0.1)",
    border: "1px solid rgba(56,189,248,0.3)",
    borderRadius: 8,
    color: "#38bdf8",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "0.9rem",
    transition: "background 0.2s",
  },
  btnCancel: {
    display: "inline-block",
    padding: "0.6rem 1.2rem",
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.3)",
    borderRadius: 8,
    color: "#ef4444",
    textDecoration: "none",
    fontWeight: 600,
    fontSize: "0.9rem",
    transition: "background 0.2s",
    cursor: "pointer",
  },

  heroBanner: {
    position: "relative", minHeight: 320, display: "flex", alignItems: "flex-end",
    background: "transparent", borderBottom: "1px solid rgba(255,255,255,0.05)",
    overflow: "hidden",
  },
  heroOverlay: {
    position: "absolute", inset: 0,
    background: "linear-gradient(180deg, transparent 0%, rgba(0,0,0,0.6) 100%)",
  },
  heroContent: {
    position: "relative", zIndex: 1, padding: "3rem 5%", width: "100%", maxWidth: 1200, margin: "0 auto",
  },
  badgesWrap: { display: "flex", gap: "0.75rem", marginBottom: "1.25rem", flexWrap: "wrap", justifyContent: "center", "@media (min-width: 900px)": { justifyContent: "flex-start" } },
  badgeMap: {
    padding: "0.35rem 0.85rem", borderRadius: 20, fontSize: "0.8rem", fontWeight: 700,
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.1)", color: "#e2e8f0"
  },
  badgeMode: {
    padding: "0.35rem 0.85rem", borderRadius: 20, fontSize: "0.8rem", fontWeight: 600,
    background: "rgba(255,255,255,0.06)", border: "1px solid rgba(255,255,255,0.12)", color: "#e2e8f0",
  },
  badgeStatus: { padding: "0.35rem 0.85rem", borderRadius: 20, fontSize: "0.8rem", fontWeight: 700 },
  title: { fontSize: "clamp(2rem, 4vw, 3rem)", fontWeight: 900, color: "#f8fafc", margin: "0 0 0.5rem" },
  subtitle: { fontSize: "1.1rem", color: "#94a3b8", margin: 0 },

  mainBody: {
    maxWidth: 1200, margin: "0 auto", padding: "3rem 5% 5rem", width: "100%",
    display: "grid", gridTemplateColumns: "1fr 380px", gap: "2rem",
    alignItems: "start",
  },

  leftCol: { display: "flex", flexDirection: "column", gap: "2rem" },
  cardSection: {
    background: "var(--surface)", backdropFilter: "blur(12px)", border: "1px solid var(--border)",
    borderRadius: 16, padding: "2rem", transition: "background 0.3s",
  },
  sectionTitle: { fontSize: "1.3rem", fontWeight: 800, color: "var(--text)", margin: "0 0 1.25rem" },
  descText: { fontSize: "0.95rem", color: "var(--text-muted)", lineHeight: 1.7, margin: 0 },
  prizeBig: {
    fontSize: "1.2rem", color: "var(--text)", fontWeight: 600, marginBottom: "1rem",
    padding: "1rem", background: "rgba(124,58,237,0.06)", borderRadius: 12, border: "1px solid rgba(124,58,237,0.2)",
  },
  prizeAmt: { fontSize: "1.8rem", fontWeight: 900, color: "#a78bfa", marginLeft: "0.5rem" },
  rulesList: { margin: 0, paddingLeft: "1.25rem", color: "#94a3b8", lineHeight: 1.8, fontSize: "0.95rem" },

  rightCol: { position: "sticky", top: "6rem" },
  regCard: {
    background: "var(--surface)",
    backdropFilter: "blur(12px)",
    border: "1px solid var(--border)", borderRadius: 20, padding: "2rem",
    boxShadow: "0 20px 40px rgba(0,0,0,0.15)", transition: "background 0.3s",
  },
  regHeader: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1.5rem" },
  regFeeLabel: { fontSize: "1rem", color: "var(--text-muted)", fontWeight: 600 },
  regFeeVal: { fontSize: "1.75rem", color: "var(--text)", fontWeight: 900 },

  spotsInfo: { display: "flex", justifyContent: "space-between", marginBottom: "0.75rem" },
  spotsText: { fontSize: "0.85rem", color: "var(--text-muted)" },
  progressWrap: { marginBottom: "1.5rem" },
  progressTrack: { height: 8, background: "var(--surface-2)", borderRadius: 4, overflow: "hidden" },
  progressBar: { height: "100%", borderRadius: 4, transition: "width 0.4s" },
  divider: { border: "none", borderTop: "1px solid var(--border)", margin: "1.5rem 0" },
  eventTimeBox: { background: "var(--surface-2)", borderRadius: 12, padding: "1rem", marginBottom: "1.5rem" },
  timeRow: { display: "flex", gap: "1rem", alignItems: "center" },
  timeIcon: { fontSize: "1.5rem" },
  timeLabel: { display: "block", fontSize: "0.75rem", color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em", fontWeight: 700, marginBottom: "0.2rem" },
  timeVal: { display: "block", fontSize: "0.95rem", color: "var(--text)", fontWeight: 600 },
  btnPrimary: {
    width: "100%", padding: "1.1rem", borderRadius: 12,
    background: "var(--primary)", color: "#ffffff",
    fontSize: "1.05rem", fontWeight: 800, border: "none", cursor: "pointer",
    transition: "transform 0.2s, box-shadow 0.2s",
  },
  btnDisabled: {
    width: "100%", padding: "1.1rem", borderRadius: 12,
    background: "var(--surface-2)", color: "var(--text-muted)",
    fontSize: "1.05rem", fontWeight: 800, border: "1px solid var(--border)", cursor: "not-allowed",
  },
  secureNote: { textAlign: "center", fontSize: "0.75rem", color: "var(--text-muted)", marginTop: "1rem", display: "block" },
};

// CSS for the loader spin
if (typeof document !== "undefined") {
  const style = document.createElement("style");
  style.innerHTML = `
    @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    @media (max-width: 900px) {
      .mainBody { grid-template-columns: 1fr !important; padding: 2rem 1.5rem 4rem !important; }
      .rightCol { position: static !important; }
      .heroContent { text-align: center !important; }
      .badgesWrap { justify-content: center !important; }
    }
  `;
  document.head.appendChild(style);
}
