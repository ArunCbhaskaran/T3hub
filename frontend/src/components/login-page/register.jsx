import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

// ── Validation rules ─────────────────────────────────────────────────────────
const emailRegex    = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]+$/;
const strongPassword = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d]).{8,}$/;

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;

function validate(username, email, password, role, hostedGame) {
  const errors = {};

  if (!username.trim()) {
    errors.username = "Username is required.";
  } else if (username.trim().length < 3 || username.trim().length > 20) {
    errors.username = "Username must be 3–20 characters.";
  } else if (!usernameRegex.test(username.trim())) {
    errors.username = "Only letters, numbers, and underscores allowed.";
  }

  if (!email.trim()) {
    errors.email = "Email is required.";
  } else if (!emailRegex.test(email)) {
    errors.email = "Enter a valid email address.";
  }

  if (!password) {
    errors.password = "Password is required.";
  } else if (password.length < 8) {
    errors.password = "Password must be at least 8 characters.";
  } else if (!strongPassword.test(password)) {
    errors.password = "Must include uppercase, lowercase, a number, and a special character.";
  }

  return errors;
}

function Register() {
  const navigate     = useNavigate();
  const googleBtnRef = useRef(null);

  const [username, setUsername] = useState("");
  const [email,    setEmail]    = useState("");
  const [password, setPassword] = useState("");
  const [role,     setRole]     = useState("team_manager");
  const [hostedGame, setHostedGame] = useState("");
  const [errors,   setErrors]   = useState({});
  const [apiError, setApiError] = useState("");
  const [loading,  setLoading]  = useState(false);

  // OTP State
  const [step, setStep] = useState(1); // 1 = Registration Form, 2 = Verify OTP
  const [otp, setOtp] = useState("");
  const [isResending, setIsResending] = useState(false);

  const clearError = (field) =>
    setErrors((prev) => ({ ...prev, [field]: "" }));

  const redirectByRole = (user) => {
    localStorage.setItem("role",     user.role);
    localStorage.setItem("username", user.username);
    
    if (user.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
    } else {
      navigate("/home", { replace: true });
    }
  };

  // ── Google Identity Services init ───────────────────────────────────────────
  useEffect(() => {
    const initGoogle = () => {
      if (!window.google || !googleBtnRef.current) return;

      window.google.accounts.id.initialize({
        client_id: GOOGLE_CLIENT_ID,
        callback:  handleGoogleResponse,
      });

      window.google.accounts.id.renderButton(googleBtnRef.current, {
        theme: "outline",
        size:  "large",
        text:  "signup_with",
        shape: "rectangular",
      });
    };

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
      setApiError(err.response?.data?.message || "Google sign-up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 1: Submit Registration Form (Sends OTP) ──────────────────────────
  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setApiError("");

    const validationErrors = validate(username, email, password);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    try {
      // 1. Create the user
      await axios.post(
        "http://localhost:5000/api/auth/register",
        { username, email, password, role: "team_manager" },
        { withCredentials: true },
      );

      // 2. Send the OTP
      await axios.post(
        "http://localhost:5000/api/auth/send-otp",
        { email },
        { withCredentials: true },
      );

      // Move to step 2 manually
      setStep(2);
    } catch (err) {
      setApiError(err.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────────
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    setApiError("");
    
    if (!otp || otp.length !== 6) {
      setErrors({ otp: "Please enter a valid 6-digit OTP" });
      return;
    }

    setLoading(true);
    try {
      await axios.post(
        "http://localhost:5000/api/auth/verify-otp",
        { email, otp },
        { withCredentials: true },
      );

      // Use a fake user object to trigger redirection since they are technically 
      // already logged in after the register endpoint succeeds.
      // We assume team_manager role default.
      redirectByRole({ username, role: "team_manager" });
    } catch (err) {
      setApiError(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const resendOtp = async () => {
    setIsResending(true);
    setApiError("");
    try {
      await axios.post(
        "http://localhost:5000/api/auth/send-otp",
        { email },
        { withCredentials: true },
      );
      alert("A new OTP has been sent to your email.");
    } catch (err) {
      setApiError(err.response?.data?.message || "Failed to resend OTP.");
    } finally {
      setIsResending(false);
    }
  };

  const inputClass = (field) => ({
    ...s.input,
    ...(errors[field] ? s.inputErr : {}),
  });

  return (
    <section style={s.page}>
      <div style={s.glow1} />
      <div style={s.glow2} />

      <div style={s.card}>
        <div style={s.cardHead}>
          <h2 style={s.title}>{step === 1 ? "Create Account" : "Verify Email"}</h2>
          <p style={s.sub}>{step === 1 ? "Join T3Hub to start competing" : `We sent a 6-digit OTP to ${email}`}</p>
        </div>

        {apiError && <div style={s.errorBanner}>{apiError}</div>}

        {step === 1 ? (
          <>
            <form style={s.form} onSubmit={handleRegisterSubmit} noValidate autoComplete="off">
              <div style={s.field}>
                <label style={s.label}>Username</label>
                <input type="text" autoComplete="nope" placeholder="your_gamertag"
                  value={username}
                  onChange={(e) => { setUsername(e.target.value); clearError("username"); }}
                  style={inputClass("username")}
                  disabled={loading}
                />
                {errors.username && <p style={s.fieldErr}>⚠ {errors.username}</p>}
              </div>

              <div style={s.field}>
                <label style={s.label}>Email Address</label>
                <input type="email" autoComplete="nope" placeholder="your@email.com"
                  value={email}
                  onChange={(e) => { setEmail(e.target.value); clearError("email"); }}
                  style={inputClass("email")}
                  disabled={loading}
                />
                {errors.email && <p style={s.fieldErr}>⚠ {errors.email}</p>}
              </div>

              <div style={s.field}>
                <label style={s.label}>Password</label>
                <input type="password" autoComplete="new-password" placeholder="••••••••"
                  value={password}
                  onChange={(e) => { setPassword(e.target.value); clearError("password"); }}
                  style={inputClass("password")}
                  disabled={loading}
                />
                {errors.password && <p style={s.fieldErr}>⚠ {errors.password}</p>}
              </div>

              <button type="submit" disabled={loading} style={s.submitBtn}>
                {loading ? "Creating account…" : "Sign Up"}
              </button>
            </form>

            <div style={s.divider}>
              <span style={s.dividerLine} />
              <span style={s.dividerText}>or</span>
              <span style={s.dividerLine} />
            </div>

            <div ref={googleBtnRef} className="w-full flex justify-center [color-scheme:dark]" />
            
            <p style={s.footer}>
              Already a player?{" "}
              <Link to="/login" style={s.footerLink}>Login →</Link>
            </p>
          </>
        ) : (
          <form style={s.form} onSubmit={handleVerifyOtp} noValidate autoComplete="off">
            <div style={s.field}>
              <label style={s.label}>6-Digit OTP</label>
              <input type="text" autoComplete="nope" placeholder="123456"
                value={otp}
                maxLength={6}
                onChange={(e) => { setOtp(e.target.value.replace(/\D/g, '')); clearError("otp"); }}
                style={inputClass("otp")}
                disabled={loading}
              />
              {errors.otp && <p style={s.fieldErr}>⚠ {errors.otp}</p>}
            </div>

            <button type="submit" disabled={loading} style={s.submitBtn}>
              {loading ? "Verifying..." : "Verify OTP"}
            </button>
            
            <p style={{...s.footer, marginTop: '1rem'}}>
              Didn't receive the code?{" "}
              <button 
                type="button" 
                onClick={resendOtp} 
                disabled={isResending} 
                style={{...s.footerLink, background: 'none', border: 'none', cursor: 'pointer', padding: 0}}
              >
                {isResending ? "Sending..." : "Resend OTP"}
              </button>
            </p>
          </form>
        )}
      </div>
    </section>
  );
}

const s = {
  page: {
    minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
    background: "var(--bg)", padding: "2rem 1rem", position: "relative", overflow: "hidden", transition: "background 0.3s"
  },
  glow1: {
    position: "absolute", top: "-10%", right: "-5%",
    width: 500, height: 500, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(34,211,238,0.05) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  glow2: {
    position: "absolute", bottom: "-10%", left: "-5%",
    width: 400, height: 400, borderRadius: "50%",
    background: "radial-gradient(circle, rgba(59,130,246,0.05) 0%, transparent 70%)",
    pointerEvents: "none",
  },
  card: {
    position: "relative", zIndex: 1,
    width: "100%", maxWidth: 420,
    background: "var(--surface)", border: "1px solid var(--border)",
    borderTop: "2px solid var(--accent)", borderRadius: 16,
    padding: "2.5rem 2rem", boxShadow: "0 20px 60px rgba(0,0,0,0.2)",
    margin: "2rem auto", transition: "background 0.3s",
  },
  cardHead: { textAlign: "center", marginBottom: "1.8rem" },
  iconWrap: { fontSize: "2.5rem", marginBottom: "0.75rem" },
  title: { fontSize: "1.6rem", fontWeight: 900, color: "var(--text)", margin: "0 0 0.3rem", letterSpacing: "-0.02em" },
  sub:   { fontSize: "0.85rem", color: "var(--text-muted)", margin: 0 },
  errorBanner: {
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
    color: "#f87171", borderRadius: 8, padding: "0.75rem 1rem",
    fontSize: "0.85rem", textAlign: "center", marginBottom: "1.2rem",
  },
  form:  { display: "flex", flexDirection: "column", gap: "1rem", marginBottom: "1.5rem" },
  field: { display: "flex", flexDirection: "column", gap: 6 },
  label: { fontSize: "0.78rem", fontWeight: 700, color: "var(--text-muted)", letterSpacing: "0.05em", textTransform: "uppercase" },
  input: {
    width: "100%", padding: "0.75rem 1rem", boxSizing: "border-box",
    background: "var(--input-bg)", border: "1px solid var(--border)", borderRadius: 10,
    color: "var(--text)", fontSize: "0.95rem", outline: "none", transition: "all 0.2s",
  },
  inputErr: { borderColor: "rgba(239,68,68,0.6)", boxShadow: "0 0 0 3px rgba(239,68,68,0.1)" },
  fieldErr: { fontSize: "0.78rem", color: "#f87171", margin: 0 },
  submitBtn: {
    width: "100%", padding: "0.85rem",
    background: "var(--primary)", color: "#ffffff",
    fontWeight: 800, fontSize: "0.95rem", letterSpacing: "0.04em",
    border: "none", borderRadius: 10, cursor: "pointer",
    transition: "all 0.2s",
    marginTop: 4,
  },
  divider: { display: "flex", alignItems: "center", gap: 12, margin: "1.2rem 0" },
  dividerLine: { flex: 1, height: 1, background: "var(--border)" },
  dividerText: { fontSize: "0.72rem", color: "var(--text-muted)", whiteSpace: "nowrap", fontWeight: 600, letterSpacing: "0.05em", textTransform: "uppercase" },
  footer: { textAlign: "center", fontSize: "0.85rem", color: "var(--text-muted)", marginTop: "1.2rem" },
  footerLink: { color: "var(--accent)", fontWeight: 700, textDecoration: "none" },
};

export default Register;

