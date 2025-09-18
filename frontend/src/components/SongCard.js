import React from "react";
import './SongCard.css';

export default function SongCard({ song }) {
  return (
    <div className="song-card">
      <a href={song.url} target="_blank" rel="noopener noreferrer">
        <div className="song-image-wrapper">
          <img src={song.image} alt={song.name} className="song-image" />
          <div className="play-icon-overlay">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
              <path d="M8 5v14l11-7z" />
            </svg>
          </div>
        </div>
        <div className="song-info">
          <div className="song-name" title={song.name}>{song.name}</div>
          <div className="song-artist">{song.artists}</div>
        </div>
      </a>
    </div>
  );
}
