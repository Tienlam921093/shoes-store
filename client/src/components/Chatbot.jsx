// Language: JavaScript JSX. Frameworks/Libraries: React, Axios, Bootstrap, REST API chatbot integration.

import React, { useState } from "react";
import { api } from "../services/api.js";

export function Chatbot() {
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [history, setHistory] = useState([
    { role: "bot", text: "Hi, I am SoleBot. Ask me about size, shipping, returns or recommendations." },
  ]);

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;

    setMessage("");
    setHistory((items) => [...items, { role: "user", text }]);

    try {
      const { data } = await api.post("/chatbot", { message: text });
      setHistory((items) => [...items, { role: "bot", text: data.reply }]);
    } catch (_error) {
      setHistory((items) => [
        ...items,
        { role: "bot", text: "I cannot reach the chatbot API right now." },
      ]);
    }
  };

  return (
    <section className={`chatbot ${open ? "is-open" : ""}`} aria-label="Chatbot">
      {open && (
        <div className="chatbot-panel shadow">
          <div className="chatbot-header">
            <div>
              <strong>SoleBot</strong>
              <span>Shopping assistant</span>
            </div>
            <button className="btn-close" onClick={() => setOpen(false)} aria-label="Close" />
          </div>
          <div className="chatbot-messages">
            {history.map((item, index) => (
              <p className={`chat-message ${item.role}`} key={`${item.role}-${index}`}>
                {item.text}
              </p>
            ))}
          </div>
          <form className="chatbot-form" onSubmit={sendMessage}>
            <input
              className="form-control"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Ask about shoes..."
            />
            <button className="btn btn-dark" type="submit">
              Send
            </button>
          </form>
        </div>
      )}
      <button className="chatbot-toggle" onClick={() => setOpen((value) => !value)}>
        Ask SoleBot
      </button>
    </section>
  );
}
