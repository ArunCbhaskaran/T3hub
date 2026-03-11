import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useTheme } from "../../context/ThemeContext";
import ConfirmationModal from "../common/ConfirmationModal";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();
  const { theme, toggleTheme } = useTheme();
  const username = localStorage.getItem("username");
  const role = localStorage.getItem("role");
  const isLogged = !!username;
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [hoverLogin, setHoverLogin] = useState(false);
  const [hoverLogout, setHoverLogout] = useState(false);

  const handleLogout = () => {
    localStorage.clear();
    navigate("/");
  };

  const logoTarget = role === "admin" ? "/admin/dashboard" : (location.pathname === "/" && isLogged) ? "/profile" : "/";
  const isDark = theme === "dark";
  const initials = username ? username.slice(0, 2).toUpperCase() : "";

  return (
    <>
      <nav style={{
        position: "sticky", top: 0, zIndex: 50,
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "0 5%", height: 68,
        background: "var(--nav-bg)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid var(--border)",
        transition: "background 0.3s, border-color 0.3s",
      }}>
        {/* Gradient line at bottom of nav */}
        <div style={{
          position: "absolute", bottom: -1, left: "50%", transform: "translateX(-50%)",
          width: "60%", height: 1,
          background: "linear-gradient(to right, transparent, rgba(124,58,237,0.5), transparent)",
          pointerEvents: "none",
        }} />

        {/* Logo */}
        <Link to={logoTarget} style={{ display: "flex", alignItems: "center", gap: 4, textDecoration: "none" }}>
          <span style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: "1.75rem", fontWeight: 700, color: "var(--text)",
            letterSpacing: "-0.01em", lineHeight: 1,
          }}>T3</span>
          <span style={{
            fontFamily: "'Rajdhani', sans-serif",
            fontSize: "1.75rem", fontWeight: 700, color: "#a78bfa",
            letterSpacing: "-0.01em", lineHeight: 1,
            textShadow: isDark ? "0 0 18px rgba(167,139,250,0.6)" : "none",
          }}>Hub</span>
          <span style={{
            fontSize: "0.52rem", fontWeight: 800, letterSpacing: "0.18em",
            color: "#a78bfa",
            background: "rgba(124,58,237,0.12)",
            border: "1px solid rgba(124,58,237,0.3)",
            padding: "2px 7px", borderRadius: 4,
            alignSelf: "flex-end", marginBottom: 5,
            textTransform: "uppercase",
          }}>GAMING</span>
        </Link>

        {/* Right side */}
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>

          {/* Theme Toggle */}
          <button
            onClick={toggleTheme}
            title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
            style={{
              display: "flex", alignItems: "center", gap: 6,
              padding: "0.38rem 0.8rem", borderRadius: 8,
              background: "var(--surface-2)", border: "1px solid var(--border)",
              color: "var(--text-muted)", cursor: "pointer",
              fontSize: "0.78rem", fontWeight: 600,
              transition: "all 0.2s",
            }}
          >
            {isDark ? "☀️ Light" : "🌙 Dark"}
          </button>

          {isLogged ? (
            <>
              {/* Avatar chip */}
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <div style={{
                  width: 30, height: 30, borderRadius: "50%",
                  background: "linear-gradient(135deg, #7c3aed, #5b21b6)",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: "0.65rem", fontWeight: 900, color: "#fff",
                  border: "2px solid rgba(167,139,250,0.4)",
                  boxShadow: "0 0 10px rgba(124,58,237,0.35)",
                }}>{initials}</div>
                <span style={{ fontSize: "0.82rem", color: "var(--text-muted)", fontWeight: 600 }}>
                  {username}
                </span>
              </div>

              <Link to={role === "admin" ? "/admin/dashboard" : "/profile"} style={{
                padding: "0.42rem 1rem", borderRadius: 7,
                fontSize: "0.82rem", fontWeight: 700, color: "#a78bfa",
                border: "1px solid rgba(124,58,237,0.35)",
                background: "rgba(124,58,237,0.08)", textDecoration: "none",
                transition: "all 0.2s",
              }}>Dashboard</Link>

              <button
                onMouseEnter={() => setHoverLogout(true)}
                onMouseLeave={() => setHoverLogout(false)}
                onClick={() => setIsLogoutModalOpen(true)}
                style={{
                  padding: "0.42rem 1rem", borderRadius: 7,
                  fontSize: "0.82rem", fontWeight: 600,
                  color: hoverLogout ? "#f87171" : "var(--text-muted)",
                  background: "transparent",
                  border: `1px solid ${hoverLogout ? "rgba(248,113,113,0.35)" : "var(--border)"}`,
                  cursor: "pointer", transition: "all 0.2s",
                }}>Logout</button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onMouseEnter={() => setHoverLogin(true)}
                onMouseLeave={() => setHoverLogin(false)}
                style={{
                  padding: "0.42rem 1rem", borderRadius: 7,
                  fontSize: "0.82rem", fontWeight: 600,
                  color: hoverLogin ? "#a78bfa" : "var(--text-muted)",
                  border: `1px solid ${hoverLogin ? "rgba(124,58,237,0.4)" : "var(--border)"}`,
                  background: hoverLogin ? "rgba(124,58,237,0.06)" : "transparent",
                  textDecoration: "none", transition: "all 0.2s",
                }}>Login</Link>

              <Link to="/register" style={{
                padding: "0.42rem 1.2rem", borderRadius: 7,
                fontSize: "0.82rem", fontWeight: 700,
                color: "#ffffff",
                background: "linear-gradient(135deg, #7c3aed, #5b21b6)",
                textDecoration: "none",
                boxShadow: isDark ? "0 0 14px rgba(124,58,237,0.4)" : "0 2px 8px rgba(124,58,237,0.3)",
                transition: "all 0.2s",
              }}>Get Started →</Link>
            </>
          )}
        </div>
      </nav>

      <ConfirmationModal
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Logout"
        message="Are you sure you want to end your session?"
        confirmText="Logout"
      />
    </>
  );
}
