import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api from "../api";
import Header from "../components/home/header";
import Footer from "../components/home/footer";

export default function TeamRegistrationPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [tournament, setTournament] = useState(null);
  
  const [teamName, setTeamName] = useState("");
  const [players, setPlayers] = useState([]);
  
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    // Fetch tournament to know the mode (Squad=4, Duo=2, Solo=1)
    api.get(`/tournaments/${id}`)
      .then(({ data }) => {
        const t = data.data.tournament;
        setTournament(t);
        
        // Initialize player fields based on mode
        let count = 4; // default Squad
        if (t.mode === "Duo") count = 2;
        if (t.mode === "Solo") count = 1;
        
        const initialPlayers = Array(count).fill({ inGameName: "", inGameId: "", isSubstitute: false });
        setPlayers(initialPlayers);
      })
      .catch(() => setError("Failed to load tournament details."))
      .finally(() => setLoading(false));
  }, [id]);

  const handlePlayerChange = (index, field, value) => {
    const newPlayers = [...players];
    newPlayers[index] = { ...newPlayers[index], [field]: value };
    setPlayers(newPlayers);
  };

  const handleAddSubstitute = () => {
    let count = 4;
    if (tournament?.mode === "Duo") count = 2;
    if (tournament?.mode === "Solo") count = 1;
    
    if (players.length < count + 2) {
      setPlayers([...players, { inGameName: "", inGameId: "", isSubstitute: true }]);
    }
  };

  const handleRemoveSubstitute = (index) => {
    const newPlayers = [...players];
    newPlayers.splice(index, 1);
    setPlayers(newPlayers);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setRegistering(true);
    setError("");

    // Basic frontend validation
    if (!teamName.trim() && tournament.mode !== "Solo") {
      setError("Team name is required for Duo/Squad modes.");
      setRegistering(false);
      return;
    }

    try {
      await api.post(`/tournaments/${id}/teams`, {
        name: tournament.mode === "Solo" ? players[0].inGameName : teamName,
        players
      });
      navigate(`/tournaments/${id}`);
    } catch (err) {
      setError(err.response?.data?.message || err.message || "Failed to register team.");
    } finally {
      setRegistering(false);
    }
  };

  if (loading) return <div className="min-h-screen pt-32 text-center text-slate-200">Loading registration...</div>;
  if (!tournament) return <div className="min-h-screen pt-32 text-center text-red-500">Tournament not found</div>;

  return (
    <div 
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column", background: "var(--bg)", color: "var(--text)", fontFamily: "'Inter', sans-serif", transition: "background 0.3s" }}
    >
      <div style={{ position: "relative", display: "flex", flexDirection: "column", minHeight: "100vh" }}>
        <Header />

        <div className="flex-1 max-w-3xl mx-auto w-full px-4 py-24">
          <div style={{ textAlign: "center", marginBottom: "2.5rem" }}>
            <h1 style={{ fontSize: "clamp(1.8rem, 4vw, 2.5rem)", fontWeight: 900, color: "var(--text)", marginBottom: "0.5rem" }}>
              Register for {tournament.name}
            </h1>
            <p style={{ color: "var(--text-muted)" }}>Mode: {tournament.mode} • Entry: {tournament.entryFee === 0 ? "FREE" : `₹${tournament.entryFee}`}</p>
          </div>

          <form onSubmit={handleSubmit} style={{ background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 16, padding: "1.5rem", display: "flex", flexDirection: "column", gap: "2rem", transition: "background 0.3s" }}>
            {error && <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", color: "#f87171", padding: "0.75rem 1rem", borderRadius: 12, fontSize: "0.9rem" }}>{error}</div>}

            {tournament.mode !== "Solo" && (
              <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                <label style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: "0.05em" }}>Team Name *</label>
                <input
                  type="text"
                  required
                  value={teamName}
                  onChange={(e) => setTeamName(e.target.value)}
                  style={{ width: "100%", padding: "0.75rem 1rem", boxSizing: "border-box", background: "var(--input-bg)", border: "1px solid var(--border)", borderRadius: 10, color: "var(--text)", fontSize: "0.95rem", outline: "none" }}
                  placeholder="e.g. Team Soul"
                />
              </div>
            )}

            <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "1px solid var(--border)", paddingBottom: "0.5rem" }}>
                <h3 style={{ fontSize: "1.1rem", fontWeight: 700, color: "var(--text)", margin: 0 }}>Player Setup</h3>
                {players.filter(p => p.isSubstitute).length < 2 && (
                  <button 
                    type="button" 
                    onClick={handleAddSubstitute}
                    style={{ fontSize: "0.82rem", fontWeight: 700, color: "var(--accent)", border: "1px solid rgba(34,211,238,0.3)", padding: "0.35rem 0.75rem", borderRadius: 8, background: "transparent", cursor: "pointer" }}
                  >
                    + Add Substitute
                  </button>
                )}
              </div>
              
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: "1.5rem" }}>
                {players.map((player, idx) => {
                  const requiredCount = tournament.mode === "Squad" ? 4 : tournament.mode === "Duo" ? 2 : 1;
                  const isSub = idx >= requiredCount;
                  
                  return (
                  <div key={idx} style={{ background: "var(--surface-2)", padding: "1rem", borderRadius: 12, border: isSub ? "1px dashed rgba(34,211,238,0.4)" : "1px solid var(--border)", display: "flex", flexDirection: "column", gap: "1rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <h4 style={{ color: "var(--accent)", fontWeight: 700, fontSize: "0.85rem", margin: 0 }}>
                        {isSub ? `Substitute ${idx - requiredCount + 1}` : `Player ${idx + 1}`} 
                        {!isSub && idx === 0 && tournament.mode !== "Solo" ? " (Captain)" : ""}
                      </h4>
                      {isSub && (
                        <button type="button" onClick={() => handleRemoveSubstitute(idx)} style={{ color: "#f87171", fontSize: "0.75rem", fontWeight: 700, background: "none", border: "none", cursor: "pointer", textTransform: "uppercase", letterSpacing: "0.05em" }}>Remove</button>
                      )}
                    </div>
                    
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>In-Game Name (IGN) *</label>
                      <input
                        type="text"
                        required
                        value={player.inGameName}
                        onChange={(e) => handlePlayerChange(idx, "inGameName", e.target.value)}
                        style={{ width: "100%", padding: "0.6rem 0.75rem", background: "var(--input-bg)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }}
                        placeholder="e.g. Mortal"
                      />
                    </div>
                    
                    <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                      <label style={{ fontSize: "0.75rem", color: "var(--text-muted)" }}>Character ID *</label>
                      <input
                        type="text"
                        required
                        value={player.inGameId}
                        onChange={(e) => handlePlayerChange(idx, "inGameId", e.target.value)}
                        style={{ width: "100%", padding: "0.6rem 0.75rem", background: "var(--input-bg)", border: "1px solid var(--border)", borderRadius: 8, color: "var(--text)", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" }}
                        placeholder="e.g. 5123456789"
                      />
                    </div>
                  </div>
                )})}
              </div>
            </div>

            <button
              type="submit"
              disabled={registering}
              style={{ width: "100%", padding: "1rem", background: "var(--primary)", color: "#fff", fontWeight: 800, fontSize: "1.05rem", border: "none", borderRadius: 12, cursor: registering ? "not-allowed" : "pointer", opacity: registering ? 0.6 : 1, transition: "all 0.2s" }}
            >
              {registering ? "Registering..." : `Confirm ${tournament.entryFee === 0 ? "Free Registration" : "Payment"}`}
            </button>
          </form>
        </div>
        
        <Footer />
      </div>
    </div>
  );
}
