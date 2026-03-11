import { Link } from "react-router-dom";
import CreateTournamentForm from "../components/tournaments/CreateTournamentForm";
import Header from "../components/home/header";

export default function CreateTournamentPage() {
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
            <h1 style={s.title}>Create New Tournament</h1>
            <p style={s.subtitle}>Set up rules, schedules, and start accepting registrations.</p>
        </div>

        <CreateTournamentForm />
        </div>
      </div>
    </div>
  );
}

const s = {
  container: {
    maxWidth: 900,
    margin: "0 auto",
    padding: "3rem 1.5rem",
  },
  header: {
    marginBottom: "2rem",
    textAlign: "center"
  },
  title: {
      fontSize: "2.5rem",
      fontWeight: 800,
      marginBottom: "0.5rem",
      color: "#e2e8f0",
  },
  subtitle: {
      fontSize: "1.1rem",
      color: "#94a3b8",
  }
};
