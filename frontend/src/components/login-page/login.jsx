import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

// ── Validation rules ─────────────────────────────────────────────────────────
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function validate(email, password) {
  const errors = {};
  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!emailRegex.test(email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  }
  return errors;
}

function Login() {
  const navigate = useNavigate();
  const googleBtnRef = useRef(null);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState("");
  const [loading, setLoading] = useState(false);

  const clearError = (field) =>
    setErrors((prev) => ({ ...prev, [field]: "" }));

  const location = useLocation();

  const redirectByRole = (user) => {
    localStorage.setItem("role", user.role);
    localStorage.setItem("username", user.username);

    if (user.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
    } else {
      navigate("/home", { replace: true });
    }
  };

  // ── Google Identity Services init ──────────────────────────────────────────
  useEffect(() => {
    const initGoogle = () => {
      if (!window.google || !googleBtnRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback: handleGoogleResponse,
      });

      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size: "large",
        width: "100%",
        text: "signin_with",
        shape: "rectangular",
      });
    };

    // GSI script may already be loaded or may fire after mount
    if (window.google) {
      initGoogle();
    } else {
      window.addEventListener("load", initGoogle);
      return () => window.removeEventListener("load", initGoogle);
    }
  }, []);

  // ── Google callback ─────────────────────────────────────────────────────────
  const handleGoogleResponse = async (response) => {
    setApiError("");
    setLoading(true);
    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/auth/google",
        { credential: response.credential },
        { withCredentials: true },
      );
      redirectByRole(data.data.user);
    } catch (err) {
      setApiError(err.response?.data?.message || "Google sign-in failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Email/password submit ───────────────────────────────────────────────────
  const handleSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    const validationErrors = validate(email, password);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/auth/login",
        { email, password },
        { withCredentials: true },
      );
      redirectByRole(data.data.user);
    } catch (err) {
      setApiError(err.response?.data?.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section style={s.page}>
      {/* Neon glow bg */}
      <div style={s.glow1} />
      <div style={s.glow2} />

      <div style={s.card}>
        {/* Header */}
        <div style={s.cardHead}>
          <h2 style={s.title}>Welcome Back</h2>
          <p style={s.sub}>Sign in to your T3Hub account</p>
        </div>

        {apiError && (
          <div style={s.errorBanner}>{apiError}</div>
        )}

        <form style={s.form} onSubmit={handleSubmit} noValidate autoComplete="off">
          {/* Email */}
          <div style={s.field}>
            <label style={s.label}>Email Address</label>
            <input
              type="email" autoComplete="nope"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
              style={{ ...s.input, ...(errors.email ? s.inputErr : {}) }}
            />
            {errors.email && <p style={s.fieldErr}>⚠ {errors.email}</p>}
          </div>

          {/* Password */}
          <div style={s.field}>
            <label style={s.label}>Password</label>
            <input
              type="password" autoComplete="new-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => { setPassword(e.target.value); clearError("password"); }}
              style={{ ...s.input, ...(errors.password ? s.inputErr : {}) }}
            />
            {errors.password && <p style={s.fieldErr}>⚠ {errors.password}</p>}
          </div>

          <button type="submit" disabled={loading} style={s.submitBtn}>
            {loading ? "Logging in…" : "Login"}
          </button>

          <div style={{ textAlign: "right", marginTop: "0.5rem" }}>
            <Link to="/forgot-password" style={{ ...s.footerLink, fontSize: "0.8rem", fontWeight: "normal" }}>
              Forgot Password?
            </Link>
          </div>
        </form>

        {/* Divider */}
        <div style={s.divider}>
          <span style={s.dividerLine} />
          <span style={s.dividerText}>or continue with</span>
          <span style={s.dividerLine} />
        </div>

        <div ref={googleBtnRef} className="w-full flex justify-center [color-scheme:dark]" />

        <p style={s.footer}>
          New to T3Hub?{" "}
          <Link to="/register" style={s.footerLink}>Create Account →</Link>
        </p>
      </div>
    </section>
  );
}

const s = {
  page: {
    minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    background: "var(--bg)", padding: "2rem 1rem", position: "relative", overflow: "hidden",
    transition: "background 0.3s",
  },
  glow1: {
    position: "absolute", top: "-10%", left: "-5%",
    width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  glow2: {
    position: "absolute", bottom: "-10%", right: "-5%",
    width: 400, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(124,58,237,0.05) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  card: {
    position: "relative", zIndex: 1,
    width: "100%", maxWidth: 420,
    background: "var(--surface)",
    border: "1px solid var(--border)",
    borderTop: "2px solid #7c3aed",
    borderRadius: 16, padding: "2.5rem 2rem",
    boxShadow: "0 20px 60px rgba(0,0,0,0.25), 0 0 40px rgba(124,58,237,0.08)",
    transition: "background 0.3s, border-color 0.3s",
  },
  cardHead: { textAlign: "center", marginBottom: "1.8rem" },
  title: { fontFamily: "'Rajdhani', sans-serif", fontSize: "1.8rem", fontWeight: 700, color: "var(--text)", margin: "0 0 0.3rem", letterSpacing: "-0.01em" },
  sub: { fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 },
  errorBanner: {
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
    color: "#f87171", borderRadius: 8, padding: "0.75rem 1rem",
    fontSize: "0.85rem", textAlign: "center", marginBottom: "1.2rem",
  },
  form: { display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase" },
  input: {
    width: "100%", padding: "0.75rem 1rem", boxSizing: "border-box",
    background: "var(--input-bg)", border: "1px solid var(--border)", borderRadius: 10,
    color: "var(--text)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s",
  },
  inputErr: { borderColor: "rgba(239,68,68,0.6)", boxShadow: "0 0 0 3px rgba(239,68,68,0.1)" },
  fieldErr: { fontSize: "0.78rem", color: "#f87171", margin: 0 },
  inputFocus: { borderColor: "rgba(124,58,237,0.6)", boxShadow: "0 0 0 3px rgba(124,58,237,0.12)" },
  submitBtn: {
    width: "100%", padding: "0.85rem",
    background: "linear-gradient(135deg, #7c3aed, #5b21b6)", color: "#ffffff",
    fontWeight: 800, fontSize: "0.95rem", letterSpacing: "0.04em",
    border: "none", borderRadius: 10, cursor: "pointer",
    transition: "all 0.2s", marginTop: 4,
    boxShadow: "0 4px 16px rgba(124,58,237,0.4)",
  },
  divider: { display: "flex", alignItems: "center", gap: 12, margin: "1.2rem 0" },
  dividerLine: { flex: 1, height: 1, background: "var(--border)" },
  dividerText: { fontSize: "0.72rem", color: "var(--text-muted)", whiteSpace: "nowrap", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" },
  footer: { textAlign: "center", fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "1.2rem" },
  footerLink: { color: "#a78bfa", fontWeight: 700, textDecoration: "none" },
};

export default Login;
