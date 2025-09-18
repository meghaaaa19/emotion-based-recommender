import React, { useState } from "react";
import EmotionInput from "./components/EmotionInput";
import SongCard from "./components/SongCard";
import QuoteCard from "./components/QuoteCard";
import { getRecommendation } from "./api";
import './index.css';

export default function App() {
  const [results, setResults] = useState(null);
  const [mode, setMode] = useState("both");
  const [loading, setLoading] = useState(false);

  // This function is now reusable for both initial detection and refresh
  async function handleEmotionDetected(emotion) {
    setLoading(true);
    // Don't clear previous results on refresh, so it's a smoother transition
    try {
      const data = await getRecommendation(emotion, mode);
      setResults({ ...data, emotion: data.detected_emotion || emotion });
    } catch (err) {
      console.error("Error fetching recommendations:", err);
      alert("Error fetching recommendations. Please ensure the backend server is running.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="App">
      <header className="app-header">
        <h1>Moodify Mini</h1>
        <p>Emotion-based Song & Quote Recommendations</p>
      </header>
      
      <div className="mode-selector">
        <label>I'm looking for:</label>
        <select value={mode} onChange={(e) => setMode(e.target.value)}>
          <option value="both">Songs & a Quote</option>
          <option value="songs">Songs only</option>
          <option value="quotes">A Quote only</option>
        </select>
      </div>

      <EmotionInput onDetected={handleEmotionDetected} />

      {loading && <p className="loading-text">Finding recommendations for you...</p>}

      {results && (
        <div className="results-container">
          {results.songs && results.songs.length > 0 && (
            <section>
              {/* --- THIS IS THE NEW PART: A header with the refresh button --- */}
              <div className="section-header">
                <h2>Recommended Songs</h2>
                <button 
                  onClick={() => handleEmotionDetected(results.emotion)} 
                  className="refresh-button"
                  disabled={loading}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M15.312 11.424a5.5 5.5 0 01-9.201-4.42 5.5 5.5 0 011.624-8.484.75.75 0 01.986 1.137 4 4 0 00-1.18 6.162 4 4 0 006.162-1.18.75.75 0 011.137.986zM4.688 8.576a5.5 5.5 0 019.201 4.42 5.5 5.5 0 01-1.624 8.484.75.75 0 01-.986-1.137 4 4 0 001.18-6.162 4 4 0 00-6.162 1.18.75.75 0 01-1.137-.986z" clipRule="evenodd" />
                  </svg>
                  Refresh
                </button>
              </div>
              {/* ---------------------------------------------------------------- */}
              <div className="songs-grid">
                {results.songs.map((song, i) => (
                  <SongCard key={i} song={song} />
                ))}
              </div>
            </section>
          )}

          {results.quote && <QuoteCard quote={results.quote} />}
        </div>
      )}
    </div>
  );
}
