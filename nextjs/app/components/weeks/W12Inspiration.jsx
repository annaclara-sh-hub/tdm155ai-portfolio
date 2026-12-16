"use client";

import { useState } from "react";

const Film = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <rect x="8" y="26" width="48" height="28" rx="3" />
      <path d="M8 26 L56 14 M8 18 l6 10 M22 15 l6 10 M36 11 l6 10 M50 8 l6 10" transform="translate(0 0)" />
      <circle cx="32" cy="40" r="6" />
    </g>
  </svg>
);
const Book = () => (
  <svg viewBox="0 0 64 64" aria-hidden="true" focusable="false">
    <g fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
      <path d="M32 18 C24 12 14 12 8 14 V50 C14 48 24 48 32 54 C40 48 50 48 56 50 V14 C50 12 40 12 32 18 Z" />
      <path d="M32 18 V54" />
    </g>
  </svg>
);
const ICONS = { film: Film, book: Book };

// Two big raised buttons, a film icon and a book icon. "Click me" opens the source underneath.
export default function W12Inspiration({ items }) {
  const [open, setOpen] = useState(null);
  return (
    <div className="w12-insp">
      <div className="w12-insp-row">
        {items.map((it) => {
          const Icon = ICONS[it.icon];
          const isOpen = open === it.id;
          return (
            <button key={it.id} type="button" className="w12-insp-btn" aria-expanded={isOpen} aria-controls={`w12-insp-${it.id}`} onClick={() => setOpen(isOpen ? null : it.id)}>
              <span className="w12-insp-icon"><Icon /></span>
              <span className="w12-insp-kind">{it.kind}</span>
              <span className="w12-insp-cta">{isOpen ? "close" : "click me"}</span>
            </button>
          );
        })}
      </div>
      {items.map((it) => (
        <div key={it.id} id={`w12-insp-${it.id}`} role="region" aria-label={it.title} className="w12-insp-panel" hidden={open !== it.id}>
          <h3>{it.title}</h3>
          {it.body}
        </div>
      ))}
    </div>
  );
}
