import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import Header from "../components/home/header";
import ConfirmationModal from "../components/common/ConfirmationModal";

export default function EditTournamentPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);
  const [isCancelled, setIsCancelled] = useState(false);

  // Similar state to CreateTournamentForm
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

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Helper to format ISO strings for datetime-local inputs
  const formatDateTimeLocal = (dateString) => {
    if (!dateString) return "";
    const date = new Date(dateString);
    return new Date(date.getTime() - date.getTimezoneOffset() * 60000)
      .toISOString()
      .slice(0, 16);
  };

  useEffect(() => {
    api
      .get(`/tournaments/${id}`)
      .then(({ data }) => {
        const t = data.data.tournament;
        if (t.status === "cancelled") {
          setIsCancelled(true);
          setError("This tournament is cancelled and cannot be edited.");
        }
        setFormData({
          name: t.name || "",
          game: t.game || "BGMI",
          startDate: formatDateTimeLocal(t.startDate),
          endDate: formatDateTimeLocal(t.endDate),
          registrationEndDate: formatDateTimeLocal(t.registrationEndDate),
          prizePool: t.prizePool || 0,
          maxTeams: t.maxTeams || 32,
          entryFee: t.entryFee || 0,
          mode: t.mode || "Squad",
          map: t.map || "Erangel",
          rules: t.rules || "",
          discordLink: t.discordLink || "",
        });
        if (t.logo) setLogoPreview(t.logo);
        if (t.banner) setBannerPreview(t.banner);
        setLoading(false);
      })
      .catch((err) => {
        setError("Failed to load tournament data.");
        setLoading(false);
      });
  }, [id]);

  const handleChange = (e) => {
    const { name, value, type } = e.target;
    setFormData((prev) => {
      const updated = {
        ...prev,
        [name]: type === "number" ? Number(value) : value,
      };
      if (name === "game") {
        if (value === "Valorant") updated.mode = "5v5";
        else updated.mode = "Squad"; 
      }
      return updated;
    });
  };

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) { setError("Logo image must be smaller than 10 MB."); return; }
    setLogoPreview(URL.createObjectURL(file));
    const reader = new FileReader();
    reader.onload = () => setLogoFile(reader.result);
    reader.readAsDataURL(file);
  };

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
    setSaving(true);
    setError("");

    if (formData.endDate && formData.startDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const sevenDaysInMs = 7 * 24 * 60 * 60 * 1000;
      if (end.getTime() - start.getTime() < sevenDaysInMs) {
        setError("Tournament end date must be at least 7 days after the start date.");
        setSaving(false);
        return;
      }
    }

    try {
      const payload = { ...formData };

      if (logoFile) {
        payload.logo = logoFile;
      } else if (!logoPreview) {
        payload.logo = "";
      }

      if (bannerFile) {
        payload.banner = bannerFile;
      } else if (!bannerPreview) {
        payload.banner = "";
      }

      const res = await api.put(`/tournaments/${id}`, payload);
      navigate("/profile", { state: { message: "Tournament edit request sent for Admin approval." } });
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to edit tournament");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col text-slate-200 bg-black relative">
        <div className="absolute inset-0 bg-black/75 pointer-events-none z-0"></div>
        <div className="relative z-10 flex flex-col min-h-screen">
          <Header />
          <div style={s.container}>
            <p style={{ textAlign: "center", color: "#64748b" }}>Loading tournament details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="min-h-screen flex flex-col text-slate-200 bg-black relative"
      style={{ fontFamily: "'Inter', sans-serif" }}
    >
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(59,130,246,0.08)_0%,transparent_60%)] pointer-events-none z-0"></div>
      <div className="absolute inset-0 bg-black/75 pointer-events-none z-0"></div>
      <div className="relative z-10 flex flex-col min-h-screen">
        <Header />

        <div style={s.container}>
          <div style={s.header}>
            <h1 style={s.title}>Edit Tournament</h1>
            <p style={s.subtitle}>Update rules, schedules, and visual branding.</p>
          </div>

          <form onSubmit={handleSubmit} style={f.form}>
            {error && <div style={f.error}>{error}</div>}

            {/* ── Banner / Background Picture ── */}
            <div style={f.fieldGroup}>
              <label style={f.label}>Hero Background Image <span style={{ color: "#94a3b8", fontSize: "0.8em", fontWeight: "normal" }}>(Optional · max 10 MB)</span></label>
              {bannerPreview ? (
                <div style={f.bannerPreviewBox}>
                  <img src={bannerPreview} alt="Banner preview" style={f.bannerPreviewImg} />
                  <button type="button" onClick={() => { setBannerPreview(""); setBannerFile(null); }} style={f.logoRemoveBtn}>✕ Remove</button>
                </div>
              ) : (
                <label style={{ ...f.logoUploadLabel, flexDirection: "row", gap: 12, justifyContent: "flex-start", padding: "1rem 1.25rem" }}>
                  <input type="file" accept="image/*" onChange={handleBannerChange} style={{ display: "none" }} />
                  <span style={{ fontSize: "1.5rem" }}>🖼️</span>
                  <div>
                    <span style={{ color: "#a78bfa", fontWeight: 700, display: "block" }}>Click to upload background image</span>
                    <span style={{ color: "#94a3b8", fontSize: "0.78rem" }}>PNG, JPG, WEBP — used as page header background</span>
                  </div>
                </label>
              )}
            </div>

            {/* ── Logo Upload ── */}
            <div style={f.fieldGroup}>
              <label style={f.label}>Tournament Logo <span style={{ color: "#94a3b8", fontSize: "0.8em", fontWeight: "normal" }}>(Optional · max 10 MB)</span></label>
              {logoPreview ? (
                <div style={f.logoPreviewBox}>
                  <img src={logoPreview} alt="Logo preview" style={f.logoImg} />
                  <button type="button" onClick={() => { setLogoPreview(""); setLogoFile(null); }} style={f.logoRemoveBtn}>✕ Remove</button>
                </div>
              ) : (
                <label style={f.logoUploadLabel}>
                  <input type="file" accept="image/*" onChange={handleLogoChange} style={{ display: "none" }} />
                  <span style={{ fontSize: "2rem" }}>🖼️</span>
                  <span style={{ color: "#a78bfa", fontWeight: 700 }}>Click to upload logo</span>
                  <span style={{ color: "#94a3b8", fontSize: "0.8rem" }}>Square image works best</span>
                </label>
              )}
            </div>

            <div style={f.row}>
              <div style={f.fieldGroup}>
                <label style={f.label}>Tournament Name *</label>
                <input type="text" name="name" required value={formData.name} onChange={handleChange} style={f.input} />
              </div>
              <div style={f.fieldGroup}>
                <label style={f.label}>Game</label>
                <select name="game" value={formData.game} onChange={handleChange} style={f.input}>
                  <option value="BGMI">BGMI</option>
                  <option value="Valorant">Valorant</option>
                  <option value="FreeFire">FreeFire</option>
                </select>
              </div>
            </div>

            <div style={f.row}>
              <div style={f.fieldGroup}>
                <label style={f.label}>Start Date *</label>
                <input type="datetime-local" name="startDate" required value={formData.startDate} onChange={handleChange} style={f.input} />
              </div>
              <div style={f.fieldGroup}>
                <label style={f.label}>End Date <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
                <input type="datetime-local" name="endDate" value={formData.endDate} onChange={handleChange} style={f.input} />
              </div>
              <div style={f.fieldGroup}>
                <label style={f.label}>Registration Closes *</label>
                <input type="datetime-local" name="registrationEndDate" required value={formData.registrationEndDate} onChange={handleChange} style={f.input} />
              </div>
            </div>

            <div style={f.row}>
              <div style={f.fieldGroup}>
                <label style={f.label}>Prize Pool (₹) <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
                <input type="number" name="prizePool" min="0" value={formData.prizePool} onChange={handleChange} style={f.input} />
              </div>
              <div style={f.fieldGroup}>
                <label style={f.label}>Entry Fee (₹) <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
                <input type="number" name="entryFee" min="0" value={formData.entryFee} onChange={handleChange} style={f.input} />
              </div>
            </div>

            <div style={f.row}>
              <div style={f.fieldGroup}>
                <label style={f.label}>Max Teams *</label>
                <input type="number" name="maxTeams" required min="2" value={formData.maxTeams} onChange={handleChange} style={f.input} />
              </div>
              {formData.game !== 'Valorant' && (
                <div style={f.fieldGroup}>
                  <label style={f.label}>Mode</label>
                  <select name="mode" value={formData.mode} onChange={handleChange} style={f.input}>
                    <option value="Squad" style={{ background: "#000000", color: "#f8fafc" }}>Squad</option>
                    <option value="Duo" style={{ background: "#000000", color: "#f8fafc" }}>Duo</option>
                    <option value="Solo" style={{ background: "#000000", color: "#f8fafc" }}>Solo</option>
                  </select>
                </div>
              )}
              {formData.game === 'Valorant' && (
                <div style={f.fieldGroup}>
                  <label style={f.label}>Format</label>
                  <select name="mode" value={formData.mode} onChange={handleChange} style={f.input}>
                    <option value="5v5" style={{ background: "#000000", color: "#f8fafc" }}>5v5</option>
                    <option value="1v1" style={{ background: "#000000", color: "#f8fafc" }}>1v1</option>
                  </select>
                </div>
              )}
            </div>

            <div style={f.fieldGroup}>
              <label style={f.label}>Discord Invite Link <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
              <input type="url" name="discordLink" value={formData.discordLink} onChange={handleChange} style={f.input} placeholder="https://discord.gg/..." />
            </div>

            <div style={f.fieldGroup}>
              <label style={f.label}>Rules <span style={{ color: '#94a3b8', fontSize: '0.8em', fontWeight: 'normal' }}>(Optional)</span></label>
              <textarea name="rules" value={formData.rules} onChange={handleChange} style={{ ...f.input, minHeight: 120 }} placeholder="List out specific rules, point systems, etc." />
            </div>

            <div style={{ display: "flex", gap: "1rem" }}>
              <button type="button" onClick={() => navigate(`/tournaments/${id}`)} disabled={saving} style={{ ...f.btnSubmit, flex: 1, background: "rgba(255,255,255,0.08)", color: "#cbd5e1" }}>Cancel</button>
              <button type="submit" disabled={saving || isCancelled} style={(saving || isCancelled) ? { ...f.btnDisabled, flex: 3 } : { ...f.btnSubmit, flex: 3 }}>
                {saving ? "Saving Changes..." : isCancelled ? "Editing Disabled" : "Save Changes"}
              </button>
            </div>
          </form>
        </div>

        <ConfirmationModal
          isOpen={isCancelModalOpen}
          onClose={() => setIsCancelModalOpen(false)}
          onConfirm={() => navigate(`/tournaments/${id}`)}
          title="Discard Changes?"
          message="Are you sure you want to discard your unsaved changes?"
          confirmText="Discard Changes"
        />
      </div>
    </div>
  );
}

const s = {
  container: { maxWidth: 900, margin: "0 auto", padding: "3rem 1.5rem" },
  header: { marginBottom: "2rem", textAlign: "center" },
  title: { fontSize: "2.5rem", fontWeight: 800, marginBottom: "0.5rem", color: "#e2e8f0" },
  subtitle: { fontSize: "1.1rem", color: "#94a3b8" }
};

const f = {
  form: {
    display: "flex", flexDirection: "column", gap: "1.5rem",
    background: "rgba(15, 23, 42, 0.7)", backdropFilter: "blur(12px)",
    padding: "2rem", borderRadius: 16, border: "1px solid rgba(56,189,248,0.2)",
  },
  row: { display: "flex", gap: "1.5rem", flexWrap: "wrap" },
  fieldGroup: { display: "flex", flexDirection: "column", gap: "0.5rem", flex: 1, minWidth: "250px" },
  label: { fontSize: "0.9rem", fontWeight: 600, color: "#cbd5e1" },
  input: {
    padding: "0.75rem", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)",
    background: "rgba(255,255,255,0.03)", color: "#f8fafc", width: "100%", boxSizing: "border-box",
  },
  btnSubmit: { padding: "1rem", borderRadius: 8, background: "#e2e8f0", color: "#000000", fontWeight: 700, border: "none", cursor: "pointer", marginTop: "1rem" },
  btnDisabled: { padding: "1rem", borderRadius: 8, background: "rgba(255,255,255,0.1)", color: "#94a3b8", fontWeight: 700, border: "none", cursor: "not-allowed", marginTop: "1rem" },
  error: { padding: "1rem", borderRadius: 8, background: "rgba(239, 68, 68, 0.1)", border: "1px solid rgba(239, 68, 68, 0.4)", color: "#fca5a5", marginBottom: "1rem" },

  logoUploadLabel: {
    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8,
    padding: "1.5rem", border: "2px dashed rgba(124,58,237,0.4)", borderRadius: 12, cursor: "pointer",
    background: "rgba(124,58,237,0.04)", transition: "border-color 0.2s, background 0.2s",
  },
  logoPreviewBox: { display: "flex", alignItems: "center", gap: 16, padding: "0.75rem 1rem", border: "1px solid rgba(124,58,237,0.3)", borderRadius: 12, background: "rgba(124,58,237,0.05)" },
  logoImg: { width: 72, height: 72, objectFit: "contain", borderRadius: 8, border: "1px solid rgba(255,255,255,0.1)", background: "#0f0f1a" },
  logoRemoveBtn: { marginLeft: "auto", padding: "0.35rem 0.8rem", borderRadius: 6, background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", fontSize: "0.8rem", fontWeight: 700, cursor: "pointer" },
  bannerPreviewBox: { width: "100%", height: 120, borderRadius: 12, overflow: "hidden", position: "relative", border: "1px solid rgba(124,58,237,0.3)", background: "#0f0f1a", marginBottom: "0.5rem", boxShadow: "0 0 15px rgba(124,58,237,0.15)" },
  bannerPreviewImg: { width: "100%", height: "100%", objectFit: "cover", opacity: 0.8 },
};
