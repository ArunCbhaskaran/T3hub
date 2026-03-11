import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer style={{
      position: "relative", padding: "2.5rem 5% 2rem",
      background: "var(--bg)", borderTop: "1px solid var(--border)",
      marginTop: "auto", transition: "background 0.3s",
    }}>
      {/* Purple gradient top line */}
      <div style={{
        position: "absolute", top: 0, left: "50%", transform: "translateX(-50%)",
        width: "50%", height: 1,
        background: "linear-gradient(to right, transparent, rgba(124,58,237,0.5), transparent)",
      }} />

      <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 8 }}>
        <Link to={localStorage.getItem("role") === "admin" ? "/admin/dashboard" : "/"} style={{
          display: "flex", alignItems: "center", gap: 4,
          textDecoration: "none",
        }}>
          <span style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: "1.6rem", fontWeight: 700, color: "var(--text)",
            letterSpacing: "-0.01em",
          }}>T3</span>
          <span style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: "1.6rem", fontWeight: 700, color: "#a78bfa",
            letterSpacing: "-0.01em",
          }}>Hub</span>
          <span style={{
            fontSize: "0.48rem", fontWeight: 800, letterSpacing: "0.18em",
            color: "#a78bfa",
            background: "rgba(124,58,237,0.12)",
            border: "1px solid rgba(124,58,237,0.3)",
            padding: "2px 6px", borderRadius: 4,
            alignSelf: "flex-end", marginBottom: 5,
          }}>GAMING</span>
        </Link>
        <p style={{ fontSize: "0.78rem", color: "var(--text-muted)", margin: 0 }}>
          © 2025 T3Hub · Premier Gaming Tournament Platform
        </p>
      </div>
    </footer>
  );
}
