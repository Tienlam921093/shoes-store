// Language: JavaScript JSX. Frameworks/Libraries: React, Bootstrap.

import React from "react";

const posts = [
  {
    title: "How to pick daily sneakers",
    category: "Guide",
    date: "May 2026",
    summary:
      "Choose cushioning, toe room and outsole grip based on how long you walk each day.",
  },
  {
    title: "Running-inspired shoes for city wear",
    category: "Style",
    date: "May 2026",
    summary:
      "Lightweight uppers and soft midsoles make running silhouettes useful beyond workouts.",
  },
  {
    title: "Restock watch: retro court pairs",
    category: "News",
    date: "April 2026",
    summary:
      "Classic low-profile sneakers are returning in neutral palettes and gum soles.",
  },
];

export function BlogPage() {
  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Blog / News</p>
          <h1>Sneaker notes</h1>
          <p className="section-copy">
            Buying guides, restock updates and care tips for the SoleCraft
            catalog.
          </p>
        </div>
      </div>
      <div className="info-grid">
        {posts.map((post) => (
          <article className="info-card" key={post.title}>
            <span className="info-kicker">{post.category} · {post.date}</span>
            <h2>{post.title}</h2>
            <p>{post.summary}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
