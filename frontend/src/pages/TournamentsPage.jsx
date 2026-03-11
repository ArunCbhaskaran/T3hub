// ── TournamentsPage.jsx ───────────────────────────────────────────────────────
// Dedicated full-page tournament listing with search + filters.
import { useState, useEffect, useMemo } from "react";
import api from "../api";
import Header from "../components/home/header";
import Footer from "../components/home/footer";
import FilterBar from "../components/tournaments/FilterBar";
import TournamentCard from "../components/tournaments/TournamentCard";

const DEFAULT_FILTERS = { search: "", status: "all", mode: "all", map: "all" };

export default function TournamentsPage() {
  const [all,      setAll]      = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState("");
  const [filters,  setFilters]  = useState(DEFAULT_FILTERS);

  // ── Fetch all tournaments ──────────────────────────────────────────────────
  useEffect(() => {
    api
      .get("/tournaments")
      .then(({ data }) => setAll(data.data.tournaments))
      .catch(() => setError("Failed to load tournaments. Is the server running?"))
      .finally(() => setLoading(false));
  }, []);

  // ── Client-side filtering ──────────────────────────────────────────────────
  const filtered = useMemo(() => {
    const q = filters.search.toLowerCase();
    return all.filter((t) => {
      if (filters.status !== "all" && t.status !== filters.status) return false;
      if (filters.mode   !== "all" && t.mode   !== filters.mode)   return false;
      if (filters.map    !== "all" && t.map    !== filters.map)     return false;
      if (q && !t.name.toLowerCase().includes(q) &&
               !(t.description || "").toLowerCase().includes(q))   return false;
      return true;
    });
  }, [all, filters]);

  const handleFilter = (key, value) =>
    setFilters((prev) => ({ ...prev, [key]: value }));

  const resetFilters = () => setFilters(DEFAULT_FILTERS);

  const hasActiveFilter =
    filters.search || filters.status !== "all" ||
    filters.mode   !== "all" || filters.map !== "all";

  return (
    <div 
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)", color: "var(--text)", fontFamily: "'Inter','Segoe UI',sans-serif", transition: "background 0.3s" }}
    >
      {/* Subtle neon glow at top */}
      <div style={{ position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)", width: "60%", height: 1, background: "linear-gradient(to right, transparent, rgba(34,211,238,0.3), transparent)", zIndex: 1 }} />
      <div style={{ position: "relative", zIndex: 10, display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Header />

        <main style={s.main}>
        {/* ── Page heading ─────────────────────────────────────────────── */}
        <div style={s.pageHead}>
          <div>
            <h1 style={s.pageTitle}>🏆 All Tournaments</h1>
            <p style={s.pageSub}>
              {loading
                ? "Loading…"
                : `${filtered.length} tournament${filtered.length !== 1 ? "s" : ""} found`}
            </p>
          </div>
          {hasActiveFilter && (
            <button style={s.resetBtn} onClick={resetFilters}>
              ✕ Clear filters
            </button>
          )}
        </div>

        {/* ── Filters ──────────────────────────────────────────────────── */}
        <FilterBar filters={filters} onChange={handleFilter} />

        {/* ── States ───────────────────────────────────────────────────── */}
        {loading && <div style={s.stateMsg}>Loading tournaments…</div>}
        {error   && <div style={{ ...s.stateMsg, color: "#f87171" }}>{error}</div>}

        {/* ── Grid ─────────────────────────────────────────────────────── */}
        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {filtered.map((t) => (
              <TournamentCard key={t._id} t={t} />
            ))}
          </div>
        )}

        {/* ── Empty state ───────────────────────────────────────────────── */}
        {!loading && !error && filtered.length === 0 && (
          <div style={s.empty}>
            <span style={s.emptyIcon}>🔎</span>
            <p style={s.emptyTitle}>No tournaments match your filters</p>
            <p style={s.emptySub}>Try adjusting the search or filter options</p>
            <button style={s.resetBtn} onClick={resetFilters}>Clear all filters</button>
          </div>
        )}
      </main>

      <Footer />
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  main: {
    maxWidth: 1200,
    margin: "0 auto",
    padding: "3rem 5% 5rem",
  },
  pageHead: {
    display: "flex",
    alignItems: "flex-start",
    justifyContent: "space-between",
    marginBottom: "2rem",
    flexWrap: "wrap",
    gap: "1rem",
  },
  pageTitle: {
    fontSize: "clamp(1.6rem, 3vw, 2.2rem)",
    fontWeight: 900,
    color: "var(--text)",
    margin: 0,
    letterSpacing: "-0.02em",
  },
  pageSub: {
    fontSize: "0.88rem",
    color: "var(--text-muted)",
    marginTop: "0.4rem", // changed from "margin-top" mapping just in case
  },
  resetBtn: {
    padding: "0.45rem 1.1rem",
    borderRadius: 6,
    border: "1px solid rgba(34,211,238,0.3)",
    background: "rgba(34,211,238,0.07)",
    color: "var(--accent)",
    fontSize: "0.82rem",
    fontWeight: 700,
    cursor: "pointer",
    alignSelf: "center",
  },
  stateMsg: {
    color: "var(--text-muted)",
    textAlign: "center",
    padding: "4rem 0",
    fontSize: "1rem",
  },
  empty: {
    textAlign: "center",
    padding: "5rem 0",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "0.75rem",
  },
  emptyIcon:  { fontSize: "3rem" },
  emptyTitle: { fontSize: "1.1rem", fontWeight: 700, color: "var(--text)", margin: 0 },
  emptySub:   { fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 },
};
