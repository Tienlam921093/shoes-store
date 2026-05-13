// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Bootstrap.

import React, { useState } from "react";
import { Link } from "react-router-dom";

export function Footer() {
  const [email, setEmail] = useState("");
  const [notice, setNotice] = useState("");

  const subscribe = (event) => {
    event.preventDefault();
    setNotice("Thanks for subscribing.");
    setEmail("");
  };

  return (
    <footer className="app-footer">
      <div className="container footer-grid">
        <div className="footer-brand">
          <Link className="navbar-brand" to="/">
            <span className="brand-mark">SC</span>
            <span>SoleCraft</span>
          </Link>
          <p>
            Curated sneakers, clear sizing and simple checkout for everyday
            streetwear.
          </p>
          <div className="footer-social" aria-label="Social links">
            <a href="https://facebook.com" aria-label="Facebook">
              f
            </a>
            <a href="https://instagram.com" aria-label="Instagram">
              ig
            </a>
            <a href="https://x.com" aria-label="X">
              x
            </a>
          </div>
        </div>

        <nav className="footer-links" aria-label="Footer navigation">
          <h2>Pages</h2>
          <Link to="/blog">Blog / News</Link>
          <Link to="/contact">Contact</Link>
          <Link to="/faq">FAQ</Link>
          <Link to="/returns">Return policy</Link>
        </nav>

        <div className="footer-contact">
          <h2>Contact</h2>
          <p>support@solecraft.test</p>
          <p>+84 28 7300 2026</p>
          <p>District 1, Ho Chi Minh City</p>
        </div>

        <form className="footer-newsletter" onSubmit={subscribe}>
          <h2>Newsletter</h2>
          <p>Get launch notes, restock alerts and member-only offers.</p>
          <div className="newsletter-row">
            <input
              className="form-control"
              type="email"
              placeholder="Email address"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
            <button className="btn btn-dark" type="submit">
              Join
            </button>
          </div>
          {notice && <span className="footer-notice">{notice}</span>}
        </form>
      </div>
      <div className="container footer-bottom">
        <span>© 2026 SoleCraft Shoes Store</span>
        <Link to="/returns">Shipping and returns</Link>
      </div>
    </footer>
  );
}
