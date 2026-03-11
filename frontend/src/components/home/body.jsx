import { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import TournamentCard from "../tournaments/TournamentCard";

const GAMES = [
  { name: "All",       label: "All Games",    icon: "⚔️",  img: null,                   imgBg: "transparent" },
  { name: "BGMI",      label: "Battle Royale", icon: "🪖",  img: "/games/bgmi.png",       imgBg: "transparent" },
  { name: "Valorant",  label: "Tactical FPS",  icon: "🎯",  img: "/games/valorant.png",   imgBg: "transparent" },
  { name: "eFootball", label: "Football Sim",  icon: "⚽",  img: "/games/efootball.png",  imgBg: "#ffffff" },
];

export default function Body() {
  const [tournaments,  setTournaments]  = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [error,        setError]        = useState("");
  const [selectedGame, setSelectedGame] = useState("All");
  const [hoveredGame,  setHoveredGame]  = useState(null);
  const cardsRef = useRef(null);
  const isLogged = !!localStorage.getItem("username");
  const currentGame = GAMES.find(g => g.name === selectedGame) || GAMES[0];

  // Fetch tournaments
  useEffect(() => {
    setLoading(true);
    axios.get(`http://localhost:5000/api/tournaments/upcoming?game=${selectedGame}`)
      .then(({ data }) => setTournaments(data.data.tournaments))
      .catch(() => setError("Failed to load tournaments."))
      .finally(() => setLoading(false));
  }, [selectedGame]);

  // Horizontal scroll on wheel hover
  const handleWheel = (e) => {
    if (!cardsRef.current) return;
    e.preventDefault();
    cardsRef.current.scrollLeft += e.deltaY * 0.8;
  };

  return (
    <>
      {/* ── HERO ────────────────────────────────────────────────────────────── */}
      <section style={s.hero}>
        <div style={s.heroGlow1} />
        <div style={s.heroGlow2} />

        <div style={s.heroInner}>
          {/* Live badge */}
          <div style={s.platformTag}>
            <span style={{ color: "#4ade80", fontSize: "0.6rem" }}>●</span>
            LIVE TOURNAMENTS
          </div>

          {/* Heading — solid colors, no clip tricks */}
          <h1 style={s.heroH1}>
            <span style={s.heroLine1}>Compete. Dominate.</span>
            <br />
            <span style={s.heroAccent}>Rise to the Top.</span>
          </h1>

          <p style={s.heroParagraph}>
            {currentGame.label} · Register your squad, secure your slot,
            and claim the prize pool before it's gone.
          </p>

          {/* ── Game Cards — horizontal, scroll with wheel on hover ── */}
          <div
            ref={cardsRef}
            onWheel={handleWheel}
            data-hide-scroll=""
            style={s.gameCardsOuter}
          >
            <div style={s.gameCardsInner}>
              {GAMES.map(g => {
                const isActive  = selectedGame === g.name;
                const isHovered = hoveredGame === g.name;
                return (
                  <div
                    key={g.name}
                    onClick={() => setSelectedGame(g.name)}
                    onMouseEnter={() => setHoveredGame(g.name)}
                    onMouseLeave={() => setHoveredGame(null)}
                    style={{
                      ...s.gameCard,
                      ...(isActive  ? s.gameCardActive  : {}),
                      ...(isHovered && !isActive ? s.gameCardHover : {}),
                      transform: isActive
                        ? "translateY(-8px) scale(1.07)"
                        : isHovered
                        ? "translateY(-4px) scale(1.03)"
                        : "translateY(0) scale(1)",
                    }}
                  >
                    {/* Icon / Image */}
                    {g.img ? (
                      <div style={{ ...s.gameCardImgWrap, background: g.imgBg }}>
                        <img src={g.img} alt={g.name} style={s.gameCardImg} />
                      </div>
                    ) : (
                      <div style={s.gameCardIcon}>{g.icon}</div>
                    )}

                    {/* Name — always visible, clean */}
                    <span style={{
                      ...s.gameCardLabel,
                      color: isActive ? "#a78bfa" : "var(--text-muted)",
                      borderTop: isActive
                        ? "1px solid rgba(167,139,250,0.3)"
                        : "1px solid transparent",
                      paddingTop: 8,
                      marginTop: 4,
                      width: "100%",
                      textAlign: "center",
                    }}>
                      {g.name === "All" ? "ALL" : g.name.toUpperCase()}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* CTAs */}
          <div style={s.ctaRow}>
            <Link to="/tournaments" style={s.ctaPrimary}>
              Browse All Tournaments →
            </Link>
            {!isLogged && (
              <Link to="/register" style={s.ctaSecondary}>
                Create Account
              </Link>
            )}
          </div>

          {/* Stats */}
          <div style={s.statsRow}>
            {[["500+", "Tournaments"], ["10K+", "Players"], ["₹10L+", "Prize Pool"], ["24/7", "Live Events"]].map(([val, lbl]) => (
              <div key={lbl} style={s.statItem}>
                <span style={s.statVal}>{val}</span>
                <span style={s.statLbl}>{lbl}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TOURNAMENT SLOTS ─────────────────────────────────────────────── */}
      <section style={s.slotsSection}>
        <div style={s.slotsInner}>
          <div style={s.slotsHeader}>
            <div>
              <h2 style={s.slotsTitle}>
                <span style={{ color: "#a78bfa" }}>⚡</span> Open Slots — {currentGame.name}
              </h2>
              <p style={s.slotsSub}>Secure your spot before slots run out</p>
            </div>
            <Link to="/tournaments" style={s.viewAll}>View All Slots →</Link>
          </div>

          {loading && <div style={s.msg}>Loading slots…</div>}
          {error   && <div style={{ ...s.msg, color: "#f87171" }}>{error}</div>}

          {!loading && !error && (
            <div style={s.grid}>
              {tournaments.map(t => <TournamentCard key={t._id} t={t} />)}
            </div>
          )}

          {!loading && !error && tournaments.length === 0 && (
            <div style={s.empty}>
              <span style={{ fontSize: "2.5rem" }}>🎮</span>
              <p style={{ color: "var(--text-muted)", margin: 0 }}>No open slots right now. Check back soon!</p>
            </div>
          )}
        </div>
      </section>
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  hero: {
    position: "relative", overflow: "hidden",
    minHeight: "92vh", display: "flex", alignItems: "center",
    padding: "6rem 5% 5rem",
    background: "var(--bg)",
    transition: "background 0.3s",
  },
  heroGlow1: {
    position: "absolute", top: "-20%", left: "-5%",
    width: 700, height: 700, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 65%)",
    pointerEvents: "none",
  },
  heroGlow2: {
    position: "absolute", bottom: "-10%", right: "-5%",
    width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(124,58,237,0.06) 0%, transparent 65%)",
    pointerEvents: "none",
  },
  heroInner: {
    position: "relative", zIndex: 1,
    maxWidth: 780, margin: "0 auto", textAlign: "center",
  },
  platformTag: {
    display: "inline-flex", alignItems: "center", gap: 8,
    padding: "0.3rem 1rem", borderRadius: 999,
    background: "rgba(124,58,237,0.1)", border: "1px solid rgba(124,58,237,0.25)",
    color: "#a78bfa", fontSize: "0.68rem", fontWeight: 800,
    letterSpacing: "0.14em", marginBottom: "1.8rem", textTransform: "uppercase",
  },
  heroH1: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: "clamp(2.6rem, 6vw, 4.8rem)", fontWeight: 700,
    lineHeight: 1.1, letterSpacing: "-0.01em",
    margin: "0 0 1.2rem",
    // No overflow clipping
    overflowWrap: "break-word",
    wordBreak: "normal",
  },
  // First line: plain white — always visible
  heroLine1: {
    display: "inline",
    color: "var(--text)",
  },
  heroAccent: {
    display: "inline",
    color: "#a78bfa",
    textShadow: "0 0 40px rgba(167,139,250,0.45)",
    WebkitTextFillColor: "#a78bfa",
  },
  heroParagraph: {
    fontSize: "1rem", color: "var(--text-muted)",
    margin: "0 0 2.5rem", lineHeight: 1.7,
  },

  // ── Game cards — horizontal, scroll on wheel hover ────────────────────
  gameCardsOuter: {
    overflowX: "auto",
    overflowY: "hidden",
    scrollBehavior: "smooth",
    marginBottom: "2.8rem",
    padding: "0.5rem 0 1.2rem",
    // Hide scrollbar but keep functionality
    msOverflowStyle: "none",
    scrollbarWidth: "none",
  },
  gameCardsInner: {
    display: "flex",
    justifyContent: "center",
    gap: 20,
    flexWrap: "nowrap",
    padding: "0 1rem",
    width: "max-content",
    margin: "0 auto",
  },

  gameCard: {
    display: "flex", flexDirection: "column", alignItems: "center",
    padding: "1.2rem 1.4rem 1rem",
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 20, cursor: "pointer",
    transition: "all 0.3s cubic-bezier(0.34,1.56,0.64,1)",
    minWidth: 140, flexShrink: 0,   // don't shrink
  },
  gameCardActive: {
    border: "1px solid rgba(124,58,237,0.7)",
    background: "rgba(124,58,237,0.08)",
    boxShadow: "0 0 30px rgba(124,58,237,0.25), 0 8px 32px rgba(0,0,0,0.3)",
  },
  gameCardHover: {
    border: "1px solid rgba(124,58,237,0.4)",
    background: "rgba(124,58,237,0.04)",
    boxShadow: "0 0 16px rgba(124,58,237,0.12), 0 6px 20px rgba(0,0,0,0.2)",
  },
  gameCardImg: { width: 80, height: 80, objectFit: "contain" },
  gameCardImgWrap: {
    width: 100, height: 100, borderRadius: 16,
    display: "flex", alignItems: "center", justifyContent: "center",
    overflow: "hidden", padding: 8,
  },
  gameCardIcon: {
    width: 100, height: 100, display: "flex", alignItems: "center",
    justifyContent: "center", fontSize: "3.5rem",
    background: "var(--surface-2)", borderRadius: 16,
  },
  gameCardLabel: {
    fontSize: "0.75rem", fontWeight: 800,
    letterSpacing: "0.1em", textTransform: "uppercase",
    transition: "color 0.2s",
  },

  // ── CTAs ──────────────────────────────────────────────────────────────
  ctaRow: {
    display: "flex", justifyContent: "center", gap: 12,
    flexWrap: "wrap", marginBottom: "3rem",
  },
  ctaPrimary: {
    padding: "0.9rem 2rem", borderRadius: 10,
    background: "linear-gradient(135deg, #7c3aed, #5b21b6)", color: "#fff",
    fontWeight: 800, fontSize: "1rem", textDecoration: "none",
    letterSpacing: "0.02em", transition: "all 0.2s",
    boxShadow: "0 4px 18px rgba(124,58,237,0.4)",
  },
  ctaSecondary: {
    padding: "0.9rem 2rem", borderRadius: 10,
    background: "var(--surface)", color: "#a78bfa",
    fontWeight: 700, fontSize: "1rem", textDecoration: "none",
    border: "1px solid rgba(124,58,237,0.3)", transition: "all 0.2s",
  },

  // ── Stats ─────────────────────────────────────────────────────────────
  statsRow: {
    display: "flex", justifyContent: "center", gap: 0,
    background: "var(--surface)", border: "1px solid var(--border)",
    borderRadius: 14, overflow: "hidden", maxWidth: 500, margin: "0 auto",
  },
  statItem: {
    flex: 1, display: "flex", flexDirection: "column", alignItems: "center",
    padding: "1rem 0.5rem", borderRight: "1px solid var(--border)",
  },
  statVal: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: "1.4rem", fontWeight: 700, color: "#a78bfa",
  },
  statLbl: {
    fontSize: "0.62rem", color: "var(--text-muted)",
    fontWeight: 600, letterSpacing: "0.08em", textTransform: "uppercase",
  },

  // ── Slots section ─────────────────────────────────────────────────────
  slotsSection: {
    padding: "4rem 5% 6rem",
    background: "var(--surface-2)",
    borderTop: "1px solid var(--border)",
    transition: "background 0.3s",
  },
  slotsInner:  { maxWidth: 1200, margin: "0 auto" },
  slotsHeader: {
    display: "flex", justifyContent: "space-between",
    alignItems: "flex-end", marginBottom: "2rem",
    flexWrap: "wrap", gap: 12,
  },
  slotsTitle: {
    fontFamily: "'Rajdhani', sans-serif",
    fontSize: "1.8rem", fontWeight: 700, color: "var(--text)",
    margin: 0, letterSpacing: "-0.01em",
  },
  slotsSub:   { fontSize: "0.85rem", color: "var(--text-muted)", margin: "4px 0 0" },
  viewAll: {
    padding: "0.5rem 1.2rem", borderRadius: 8,
    border: "1px solid rgba(124,58,237,0.3)", color: "#a78bfa",
    fontWeight: 700, fontSize: "0.85rem", textDecoration: "none",
    background: "rgba(124,58,237,0.05)", transition: "all 0.2s",
  },
  grid:  { display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(270px,1fr))", gap: "1.2rem" },
  msg:   { color: "var(--text-muted)", textAlign: "center", padding: "4rem 0", fontSize: "1rem" },
  empty: { display: "flex", flexDirection: "column", alignItems: "center", gap: 12, padding: "5rem 0" },
};
