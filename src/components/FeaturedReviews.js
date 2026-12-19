// src/components/FeaturedReviews.js
// Shows REAL approved reviews from the database, one at a time, changing every 5 seconds.
// Pauses while the visitor hovers / touches the card, and when the tab is hidden.
import React, { useEffect, useRef, useState } from "react";
import { FaStar } from "react-icons/fa";
import { destinationsAPI } from "../services/api";
import { useLang } from "../i18n/LanguageContext";

const INTERVAL_MS = 5000;

export default function FeaturedReviews() {
  const { t, tv } = useLang();
  const [items, setItems] = useState(null);   // null = loading
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const alive = useRef(true);

  useEffect(() => {
    alive.current = true;
    destinationsAPI
      .getFeaturedReviews(8)
      .then((res) => {
        if (!alive.current) return;
        setItems(res && res.success && Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => alive.current && setItems([]));
    return () => { alive.current = false; };
  }, []);

  // advance every 5s; `index` is a dependency so clicking a dot restarts the 5s countdown
  useEffect(() => {
    if (!items || items.length < 2 || paused) return undefined;
    const id = setInterval(() => {
      if (document.hidden) return;
      setIndex((i) => (i + 1) % items.length);
    }, INTERVAL_MS);
    return () => clearInterval(id);
  }, [items, paused, index]);

  if (items === null) return <div className="testimonial-card testimonial-empty" aria-busy="true" />;

  if (items.length === 0) {
    return (
      <div className="testimonial-card testimonial-empty">
        <p className="testimonial-none">{t("home.no_reviews")}</p>
      </div>
    );
  }

  return (
    <div
      className="testimonial-card"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={() => setPaused(true)}
      onTouchEnd={() => setTimeout(() => setPaused(false), 4000)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* every review sits in the same grid cell, so the card is as tall as the longest one and never jumps */}
      <div className="testimonial-stack" aria-live="polite">
        {items.map((it, k) => {
          const n = Math.max(1, Math.min(5, Math.round(Number(it.rating) || 5)));
          const active = k === index % items.length;
          return (
            <div key={it.id} className={`testimonial-slide${active ? " active" : ""}`} aria-hidden={!active}>
              <div className="testimonial-header">
                <span className="name">{it.username}</span>
                <span className="stars" role="img" aria-label={`${n}/5`}>
                  {Array.from({ length: n }).map((_, j) => <FaStar key={j} />)}
                </span>
              </div>
              <p className="testimonial-text" dir="auto">{it.comment}</p>
              {it.destination_name && (
                <div className="testimonial-dest">{t("home.review_on")} {tv(it.destination_name)}</div>
              )}
            </div>
          );
        })}
      </div>
      {items.length > 1 && (
        <div className="testimonial-dots" role="tablist">
          {items.map((it, k) => (
            <button
              key={it.id}
              type="button"
              role="tab"
              aria-selected={k === index}
              aria-label={`${t("home.review_n")} ${k + 1}`}
              className={k === index ? "active" : ""}
              onClick={() => setIndex(k)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
