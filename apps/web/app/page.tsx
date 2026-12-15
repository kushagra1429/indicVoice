
import AudioRecorder from "@/components/AudioRecorder";

export default function Home() {
  return (
    <main className="main-container">
      <header className="hero">
        <div className="hero-badge">VOICE AI PLATFORM</div>

        <h1>
          Indic<span>Voice</span>
        </h1>

        <p>
          Building intelligent multilingual speech systems,
          one component at a time.
        </p>
      </header>

      <AudioRecorder />

      <footer className="footer">
        IndicVoice · Audio Ingestion · Milestone 1
      </footer>
    </main>
  );
}
