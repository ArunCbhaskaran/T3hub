// ── TournamentCard.jsx — Gaming Style ─────────────────────────────────────────
import { Link } from "react-router-dom";
import { useNavigate } from "react-router-dom";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-IN", {
    day: "numeric", month: "short", year: "numeric",
  });

const daysUntil = (d) => {
  const diff = new Date(d) - Date.now();
  const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
  if (days <= 0) return "TODAY";
  if (days === 1) return "TOMORROW";
  return `IN ${days}D`;
};

const statusCfg = {
  upcoming: { label: "OPEN", cls: "slot-badge slot-badge-open" },
  ongoing: { label: "LIVE", cls: "slot-badge slot-badge-live" },
  completed: { label: "COMPLETED", cls: "slot-badge slot-badge-done" },
  cancelled: { label: "CANCELLED", cls: "slot-badge slot-badge-done" },
};

export default function TournamentCard({ t }) {
  const navigate = useNavigate();
  const pct = Math.round((t.registeredTeams / t.maxTeams) * 100);
  const full = pct >= 100;
  const slotsLeft = t.maxTeams - t.registeredTeams;
  const st = statusCfg[t.status] || statusCfg.upcoming;
  const isUpcoming = t.status === "upcoming";

  return (
    <div style={s.card} className="glass-panel-hover">

      {/* ── Background Banner Strip ── */}
      {t.banner && (
        <div style={s.bannerWrapper}>
          <img src={t.banner} alt="Tournament banner" style={s.bannerImg} />
        </div>
      )}

      {/* ── Inner content with padding ── */}
      <div style={{ padding: "0.75rem 1.25rem 1.25rem" }}>
        {/* ── Header row ── */}
        <div style={s.cardTop}>
          <div style={s.badges}>
            <span className={st.cls}>{st.label}</span>
            <span style={s.gameBadge}>{t.game || "BGMI"}</span>
            <span style={s.modeBadge}>{t.mode}</span>
          </div>
          {isUpcoming && (
            <span style={{ ...s.urgency, color: full ? "#f87171" : "#a78bfa" }}>
              {full ? "⛔ FULL" : `⚡ ${daysUntil(t.startDate)}`}
            </span>
          )}
        </div>

        {/* ── Title ── */}
        <h3 style={s.title}>{t.name}</h3>
        <p style={s.meta}>{t.map} · {formatDate(t.startDate)}</p>

        {/* ── Stats ── */}
        <div style={s.stats}>
          <div style={s.statBox}>
            <span style={s.statLabel}>PRIZE POOL</span>
            <span style={s.prizeVal}>₹{t.prizePool.toLocaleString()}</span>
          </div>
          <div style={s.statBox}>
            <span style={s.statLabel}>ENTRY FEE</span>
            <span style={s.statVal}>{t.entryFee === 0 ? "FREE" : `₹${t.entryFee}`}</span>
          </div>
          <div style={s.statBox}>
            <span style={s.statLabel}>SLOTS</span>
            <span style={{ ...s.statVal, color: full ? "#f87171" : "#a78bfa" }}>
              {t.registeredTeams}/{t.maxTeams}
            </span>
          </div>
        </div>

        {/* ── Progress bar ── */}
        <div style={s.progressWrap}>
          <div style={s.progressTrack}>
            <div style={{
              ...s.progressFill,
              width: `${Math.min(pct, 100)}%`,
              background: full
                ? "linear-gradient(90deg, #ef4444, #b91c1c)"
                : pct > 70
                  ? "linear-gradient(90deg, #f59e0b, #d97706)"
                  : "linear-gradient(90deg, #7c3aed, #a78bfa)",
            }} />
          </div>
          <span style={s.slotsLabel}>
            {full ? "FULL" : `${slotsLeft} left`}
          </span>
        </div>

        {/* ── CTAs ── */}
        <div style={s.ctas}>
          <Link to={`/tournaments/${t._id}`} style={s.btnView}>
            View
          </Link>
          <button
            style={full ? s.btnDisabled : s.btnBook}
            disabled={full}
            onClick={(e) => {
              e.preventDefault();
              navigate(`/tournaments/${t._id}`);
            }}
          >
            {full ? "Full" : "Register"}
          </button>
        </div>
      </div> {/* end inner padding */}
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  card: {
    background: "var(--card-bg)",
    border: "1px solid var(--border)",
    borderRadius: 14,
    overflow: "hidden",          // so banner strip clips to card corners
    display: "flex", flexDirection: "column", gap: "0.75rem",
    transition: "border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease, background 0.3s",
    cursor: "default",
  },
  // ── Background banner at top of card ──────────────────────────────────────────
  bannerWrapper: {
    width: "100%", height: 110,
    background: "var(--surface-2)",
    borderBottom: "1px solid var(--border)",
    overflow: "hidden",
  },
  bannerImg: {
    width: "100%", height: "100%",
    objectFit: "cover",
  },
  cardTop: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  badges: { display: "flex", gap: 6, flexWrap: "wrap" },
  gameBadge: {
    padding: "2px 8px", borderRadius: 999, fontSize: "0.68rem", fontWeight: 700,
    background: "rgba(245,158,11,0.1)", color: "var(--gold)",
    border: "1px solid rgba(245,158,11,0.3)", letterSpacing: "0.05em",
    textTransform: "uppercase",
  },
  modeBadge: {
    padding: "2px 8px", borderRadius: 999, fontSize: "0.68rem", fontWeight: 600,
    background: "rgba(139,148,158,0.1)", color: "var(--text-muted)",
    border: "1px solid var(--border)", textTransform: "uppercase",
  },
  urgency: { fontSize: "0.7rem", fontWeight: 800, letterSpacing: "0.06em" },
  title: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: "1.1rem", fontWeight: 700, color: "var(--text)",
    margin: 0, letterSpacing: "-0.01em", lineHeight: 1.3,
  },
  meta: { fontSize: "0.76rem", color: "var(--text-muted)", margin: 0 },
  stats: { display: "flex", gap: 6 },
  statBox: {
    flex: 1, background: "var(--surface-2)", borderRadius: 8,
    padding: "0.45rem 0.5rem", textAlign: "center",
    border: "1px solid var(--border)",
    display: "flex", flexDirection: "column", gap: 2,
  },
  statLabel: { fontSize: "0.58rem", color: "var(--text-muted)", fontWeight: 700, letterSpacing: "0.1em", textTransform: "uppercase" },
  statVal: { fontSize: "0.9rem", fontWeight: 800, color: "var(--text)" },
  prizeVal: { fontSize: "0.88rem", fontWeight: 800, color: "var(--gold)" },
  progressWrap: { display: "flex", alignItems: "center", gap: 8 },
  progressTrack: { flex: 1, height: 4, background: "var(--surface-2)", borderRadius: 999, overflow: "hidden" },
  progressFill: { height: "100%", borderRadius: 999, transition: "width 0.5s ease" },
  slotsLabel: { fontSize: "0.65rem", fontWeight: 700, color: "var(--text-muted)", whiteSpace: "nowrap" },
  ctas: { display: "flex", gap: 8, marginTop: 2 },
  btnView: {
    flex: "0 0 auto", padding: "0.55rem 1rem",
    borderRadius: 8, textAlign: "center", textDecoration: "none",
    border: "1px solid var(--border)", color: "var(--text-muted)",
    fontWeight: 600, fontSize: "0.8rem", transition: "all 0.2s",
  },
  btnBook: {
    flex: 1, padding: "0.55rem 1rem",
    borderRadius: 8, textAlign: "center",
    background: "linear-gradient(135deg, #7c3aed, #5b21b6)", color: "#ffffff",
    fontWeight: 800, fontSize: "0.84rem",
    border: "none", cursor: "pointer",
    letterSpacing: "0.03em", transition: "all 0.2s",
    boxShadow: "0 2px 12px rgba(124,58,237,0.35)",
  },
  btnDisabled: {
    flex: 1, padding: "0.55rem 1rem",
    borderRadius: 8, textAlign: "center",
    background: "rgba(239,68,68,0.1)", color: "#f87171",
    fontWeight: 700, fontSize: "0.84rem",
    border: "1px solid rgba(239,68,68,0.25)", cursor: "not-allowed",
    letterSpacing: "0.03em",
  },
};
