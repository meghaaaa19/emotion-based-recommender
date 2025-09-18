import React from "react";
import './QuoteCard.css'; // Create this new CSS file

export default function QuoteCard({ quote }) {
  if (!quote) return null;
  
  return (
    <div className="quote-card">
      <blockquote>“{quote.content}”</blockquote>
      <cite>— {quote.author}</cite>
    </div>
  );
}
