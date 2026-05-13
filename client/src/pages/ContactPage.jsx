// Language: JavaScript JSX. Frameworks/Libraries: React, Bootstrap.

import React, { useState } from "react";

export function ContactPage() {
  const [notice, setNotice] = useState("");

  const submit = (event) => {
    event.preventDefault();
    event.currentTarget.reset();
    setNotice("Message received. Our team will reply by email.");
  };

  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Contact</p>
          <h1>Talk to SoleCraft</h1>
          <p className="section-copy">
            Ask about sizing, stock, delivery or order support.
          </p>
        </div>
      </div>
      <div className="contact-layout">
        <form className="checkout-form" onSubmit={submit}>
          <h2>Send a message</h2>
          <input className="form-control" name="name" placeholder="Full name" required />
          <input className="form-control" name="email" type="email" placeholder="Email" required />
          <input className="form-control" name="subject" placeholder="Subject" required />
          <textarea
            className="form-control"
            name="message"
            rows="5"
            placeholder="Message"
            required
          />
          <button className="btn btn-dark" type="submit">
            Send message
          </button>
          {notice && <p className="small text-muted mb-0">{notice}</p>}
        </form>
        <aside className="contact-panel">
          <h2>Store support</h2>
          <p><strong>Email</strong><span>support@solecraft.test</span></p>
          <p><strong>Phone</strong><span>+84 28 7300 2026</span></p>
          <p><strong>Address</strong><span>District 1, Ho Chi Minh City</span></p>
          <p><strong>Hours</strong><span>Mon-Sat, 9:00-18:00</span></p>
        </aside>
      </div>
    </section>
  );
}
