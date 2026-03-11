// ── FilterBar.jsx ──────────────────────────────────────────────────────────────
// Search + filter controls for the tournaments listing page.
// Props:
//   filters  : { search, status, mode, map }
//   onChange : (key, value) => void

export default function FilterBar({ filters, onChange }) {
  const select = (key, value) => () => onChange(key, value);

  const btnStyle = (active) => ({
    padding: "0.35rem 0.9rem",
    borderRadius: 20,
    fontSize: "0.78rem",
    fontWeight: 600,
    border: active
      ? "1px solid var(--accent-border)"
      : "1px solid var(--border)",
    background: active ? "var(--primary)" : "var(--surface)",
    color: active ? "#ffffff" : "var(--text-muted)",
    cursor: "pointer",
    transition: "all 0.15s",
  });

  return (
    <div style={s.wrap}>
      {/* ── Search ── */}
      <div style={s.searchWrap}>
        <span style={s.searchIcon}>🔍</span>
        <input
          style={s.searchInput}
          type="text"
          placeholder="Search tournaments…"
          value={filters.search}
          onChange={(e) => onChange("search", e.target.value)}
        />
        {filters.search && (
          <button style={s.clearBtn} onClick={() => onChange("search", "")}>
            ✕
          </button>
        )}
      </div>

      {/* ── Status ── */}
      <div style={s.group}>
        <span style={s.groupLabel}>Status</span>
        <div style={s.pills}>
          {["all", "upcoming", "ongoing", "completed"].map((v) => (
            <button
              key={v}
              style={btnStyle(filters.status === v)}
              onClick={select("status", v)}
            >
              {v === "all" ? "All" : v.charAt(0).toUpperCase() + v.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* ── Mode ── */}
      <div style={s.group}>
        <span style={s.groupLabel}>Mode</span>
        <div style={s.pills}>
          {["all", "Squad", "Duo", "Solo"].map((v) => (
            <button
              key={v}
              style={btnStyle(filters.mode === v)}
              onClick={select("mode", v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>

      {/* ── Map ── */}
      <div style={s.group}>
        <span style={s.groupLabel}>Map</span>
        <div style={s.pills}>
          {["all", "Erangel", "Miramar", "Sanhok", "Vikendi"].map((v) => (
            <button
              key={v}
              style={btnStyle(filters.map === v)}
              onClick={select("map", v)}
            >
              {v}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Styles ────────────────────────────────────────────────────────────────────
const s = {
  wrap: {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    padding: "1.25rem 1.5rem",
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderRadius: 16,
    marginBottom: "2rem",
    transition: "background 0.3s",
  },
  searchWrap: {
    position: "relative",
    display: "flex",
    alignItems: "center",
  },
  searchIcon: {
    position: "absolute",
    left: "0.9rem",
    fontSize: "0.9rem",
    pointerEvents: "none",
  },
  searchInput: {
    width: "100%",
    padding: "0.65rem 2.5rem",
    borderRadius: 10,
    border: "1px solid var(--border)",
    background: "var(--input-bg)",
    color: "var(--text)",
    fontSize: "0.9rem",
    outline: "none",
  },
  clearBtn: {
    position: "absolute",
    right: "0.9rem",
    background: "none",
    border: "none",
    color: "var(--text-muted)",
    cursor: "pointer",
    fontSize: "0.85rem",
  },
  group: {
    display: "flex",
    alignItems: "center",
    gap: "0.75rem",
    flexWrap: "wrap",
  },
  groupLabel: {
    fontSize: "0.78rem",
    color: "var(--text-muted)",
    fontWeight: 700,
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    minWidth: 44,
  },
  pills: {
    display: "flex",
    gap: "0.45rem",
    flexWrap: "wrap",
  },
};
