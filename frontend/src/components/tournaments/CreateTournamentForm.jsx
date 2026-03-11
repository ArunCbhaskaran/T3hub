import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api";

export default function CreateTournamentForm() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: "",
    game: "BGMI",
    startDate: "",
    endDate: "",
    registrationEndDate: "",
    prizePool: 0,
    maxTeams: 32,
    entryFee: 0,
    mode: "Squad",
    rules: "",
    discordLink: "",
  });
  const [logoFile, setLogoFile] = useState(null);
  const [logoPreview, setLogoPreview] = useState("");
  const [bannerFile, setBannerFile] = useState(null);
  const [bannerPreview, setBannerPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: type === "number" ? Number(value) : value,
      };
      if (name === "game") {
        if (value === "Valorant") updated.mode = "5v5";
        else updated.mode = "Squad"; // Default for BGMI/FreeFire
      }
      return updated;
    });
  };

  // Convert selected logo to base64
  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError("Logo image must be smaller than 10 MB."); return; }
    setLogoPreview(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = () => setLogoFile(reader.result);
    reader.readAsDataURL(file);
  };

  // Convert selected banner to base64
  const handleBannerChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError("Banner image must be smaller than 10 MB."); return; }
    setBannerPreview(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = () => setBannerFile(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    // Validate endDate is at least 7 days from startDate
    if (formData.endDate && formData.startDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;

      if (end.getTime() - start.getTime() < sevenDaysInMs) {
        setError("Tournament end date must be at least 7 days after the start date.");
        setLoading(false);
        return;
      }
    }

    // Enforce background image required
    if (!bannerFile) {
      setError("A Hero Background Image (Banner) is required to create a tournament.");
      setLoading(false);
      return;
    }

    try {
      const res = await api.post("/tournaments", {
        ...formData,
        ...(logoFile ? { logo: logoFile } : {}),
        banner: bannerFile, // Now definitely present
      });

      // Redirect to profile page or a "requests" tab (for now profile page) since the tournament isn't live yet
      navigate("/profile", { state: { message: "Tournament creation request sent for Admin approval." } });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to create tournament");
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={s.form}>
      {error && <div style={s.error}>{error}</div>}

      {/* ── Banner / Background Picture ── */}
      <div style={s.fieldGroup}>
        <label style={s.label}>
          Hero Background Image * <span style={{ color: "#94a3b8", fontSize: "0.8em", fontWeight: "normal" }}>(Required · shown at top of tournament page · max 10 MB)</span>
        </label>
        {bannerPreview ? (
          <div style={s.bannerPreviewBox}>
            <img src={bannerPreview} alt="Banner preview" style={s.bannerPreviewImg} />
            <button
              type="button"
              onClick={() => { setBannerPreview(""); setBannerFile(null); }}
              style={s.logoRemoveBtn}
            >✕ Remove</button>
          </div>
        ) : (
          <label style={{ ...s.logoUploadLabel, flexDirection: "row", gap: 12, justifyContent: "flex-start", padding: "1rem 1.25rem" }}>
            <input type="file" accept="image/*" onChange={handleBannerChange} style={{ display: "none" }} />
            <span style={{ fontSize: "1.5rem" }}>🖼️</span>
            <div>
              <span style={{ color: "#a78bfa", fontWeight: 700, display: "block" }}>Click to upload background image</span>
              <span style={{ color: "#94a3b8", fontSize: "0.78rem" }}>PNG, JPG, WEBP — will be used as the hero background</span>
            </div>
          </label>
        )}
      </div>

      {/* ── Logo Upload ── */}
      <div style={s.fieldGroup}>
        <label style={s.label}>
          Tournament Logo <span style={{ color: "#94a3b8", fontSize: "0.8em", fontWeight: "normal" }}>(Optional · max 10 MB)</span>
        </label>
        <div style={s.logoWrap}>
          {logoPreview ? (
            <div style={s.logoPreviewBox}>
              <img src={logoPreview} alt="Logo preview" style={s.logoImg} />
              <button
                type="button"
                onClick={() => { setLogoPreview(""); setLogoFile(null); }}
                style={s.logoRemoveBtn}
              >✕ Remove</button>
            </div>
          ) : (
            <label style={s.logoUploadLabel}>
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoChange}
                style={{ display: "none" }}
              />
              <span style={s.logoUploadIcon}>🖼️</span>
              <span style={{ color: "#a78bfa", fontWeight: 700 }}>Click to upload logo</span>
              <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>PNG, JPG, WEBP</span>
            </label>
          )}
        </div>
      </div>

      <div style={s.row}>
        <div style={s.fieldGroup}>
          <label style={s.label}>Tournament Name *</label>
          <input
            type="text"
            name="name"
            required
            value={formData.name}
            onChange={handleChange}
            style={s.input}
            placeholder="e.g. T3Hub Open Season 1"
          />
        </div>

        <div style={s.fieldGroup}>
          <label style={s.label}>Game</label>
          <select name="game" value={formData.game} onChange={handleChange} style={s.input}>
            <option value="BGMI" style={s.option}>BGMI</option>
            <option value="Valorant" style={s.option}>Valorant</option>
            <option value="FreeFire" style={s.option}>FreeFire</option>
          </select>
        </div>
      </div>

      <div style={s.row}>
        <div style={s.fieldGroup}>
          <label style={s.label}>Start Date *</label>
          <input
            type="datetime-local"
            name="startDate"
            required
            value={formData.startDate}
            onChange={handleChange}
            style={s.input}
          />
        </div>
        <div style={s.fieldGroup}>
          <label style={s.label}>End Date <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
          <input
            type="datetime-local"
            name="endDate"
            value={formData.endDate}
            onChange={handleChange}
            style={s.input}
          />
        </div>
        <div style={s.fieldGroup}>
          <label style={s.label}>Registration Closes *</label>
          <input
            type="datetime-local"
            name="registrationEndDate"
            required
            value={formData.registrationEndDate}
            onChange={handleChange}
            style={s.input}
          />
        </div>
      </div>

      <div style={s.row}>
        <div style={s.fieldGroup}>
          <label style={s.label}>Prize Pool (₹) <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
          <input
            type="number"
            name="prizePool"
            min="0"
            value={formData.prizePool}
            onChange={handleChange}
            style={s.input}
          />
        </div>
        <div style={s.fieldGroup}>
          <label style={s.label}>Entry Fee (₹) <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
          <input
            type="number"
            name="entryFee"
            min="0"
            value={formData.entryFee}
            onChange={handleChange}
            style={s.input}
          />
        </div>
      </div>

      <div style={s.row}>
        <div style={s.fieldGroup}>
          <label style={s.label}>Max Teams *</label>
          <input
            type="number"
            name="maxTeams"
            required
            min="2"
            value={formData.maxTeams}
            onChange={handleChange}
            style={s.input}
          />
        </div>
        {formData.game !== 'Valorant' && (
          <div style={s.fieldGroup}>
            <label style={s.label}>Mode</label>
            <select name="mode" value={formData.mode} onChange={handleChange} style={s.input}>
              <option value="Squad" style={s.option}>Squad</option>
              <option value="Duo" style={s.option}>Duo</option>
              <option value="Solo" style={s.option}>Solo</option>
            </select>
          </div>
        )}
        {formData.game === 'Valorant' && (
          <div style={s.fieldGroup}>
            <label style={s.label}>Format</label>
            <select name="mode" value={formData.mode} onChange={handleChange} style={s.input}>
              <option value="5v5" style={s.option}>5v5</option>
              <option value="1v1" style={s.option}>1v1</option>
            </select>
          </div>
        )}
      </div>

      <div style={s.fieldGroup}>
        <label style={s.label}>Discord Invite Link <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
        <input
          type="url"
          name="discordLink"
          value={formData.discordLink}
          onChange={handleChange}
          style={s.input}
          placeholder="https://discord.gg/..."
        />
      </div>

      <div style={s.fieldGroup}>
        <label style={s.label}>Rules <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
        <textarea
          name="rules"
          value={formData.rules}
          onChange={handleChange}
          style={{ ...s.input, minHeight: 120 }}
          placeholder="List out specific rules, point systems, etc."
        />
      </div>

      <button type="submit" disabled={loading} style={loading ? s.btnDisabled : s.btnSubmit}>
        {loading ? "Creating..." : "Create Tournament"}
      </button>
    </form>
  );
}

const s = {
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "1.5rem",
    background: "rgba(15, 23, 42, 0.7)",
    backdropFilter: "blur(12px)",
    padding: "2rem",
    borderRadius: 16,
    border: "1px solid rgba(56,189,248,0.2)",
  },
  row: {
    display: "flex",
    gap: "1.5rem",
    flexWrap: "wrap",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    flex: 1,
    minWidth: "250px",
  },
  label: {
    fontSize: "0.9rem",
    fontWeight: 600,
    color: "#cbd5e1",
  },
  input: {
    padding: "0.75rem",
    borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.03)",
    color: "#f8fafc",
    fontSize: "1rem",
    width: "100%",
    boxSizing: "border-box", // ensure padding doesn't affect width
  },
  option: {
    background: "#000000",
    color: "#f8fafc",
  },
  btnSubmit: {
    padding: "1rem",
    borderRadius: 8,
    background: "#e2e8f0",
    color: "#000000",
    fontSize: "1.1rem",
    fontWeight: 700,
    border: "none",
    cursor: "pointer",
    marginTop: "1rem",
  },
  btnDisabled: {
    padding: "1rem",
    borderRadius: 8,
    background: "rgba(255,255,255,0.1)",
    color: "#94a3b8",
    fontSize: "1.1rem",
    fontWeight: 700,
    border: "none",
    cursor: "not-allowed",
    marginTop: "1rem",
  },
  error: {
    padding: "1rem",
    borderRadius: 8,
    background: "rgba(239, 68, 68, 0.1)",
    border: "1px solid rgba(239, 68, 68, 0.4)",
    color: "#fca5a5",
    marginBottom: "1rem",
  },

  // ── Logo upload ──────────────────────────────────────────────────────────
  logoWrap: {
    width: "100%",
  },
  logoUploadLabel: {
    display: "flex", flexDirection: "column", alignItems: "center",
    justifyContent: "center", gap: 8,
    padding: "1.5rem",
    border: "2px dashed rgba(124,58,237,0.4)",
    borderRadius: 12,
    cursor: "pointer",
    background: "rgba(124,58,237,0.04)",
    transition: "border-color 0.2s, background 0.2s",
  },
  logoUploadIcon: { fontSize: "2rem" },
  logoPreviewBox: {
    display: "flex", alignItems: "center", gap: 16,
    padding: "0.75rem 1rem",
    border: "1px solid rgba(124,58,237,0.3)",
    borderRadius: 12,
    background: "rgba(124,58,237,0.05)",
  },
  logoImg: {
    width: 72, height: 72,
    objectFit: "contain", borderRadius: 8,
    border: "1px solid rgba(255,255,255,0.1)",
    background: "#0f0f1a",
  },
  logoRemoveBtn: {
    marginLeft: "auto",
    padding: "0.35rem 0.8rem", borderRadius: 6,
    background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)",
    color: "#f87171", fontSize: "0.8rem", fontWeight: 700,
    cursor: "pointer",
  },
  // ── Banner upload preview ────────────────────────────────────────────────
  bannerPreviewBox: {
    width: "100%", height: 120,
    borderRadius: 12, overflow: "hidden",
    position: "relative",
    border: "1px solid rgba(124,58,237,0.3)",
    background: "#0f0f1a",
    marginBottom: "0.5rem",
    boxShadow: "0 0 15px rgba(124,58,237,0.15)",
  },
  bannerPreviewImg: {
    width: "100%", height: "100%",
    objectFit: "cover",
    opacity: 0.8,
  },
};
