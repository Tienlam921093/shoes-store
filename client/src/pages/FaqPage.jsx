// Language: JavaScript JSX. Frameworks/Libraries: React, Bootstrap.

import React from "react";

const faqs = [
  {
    question: "How do I choose the right size?",
    answer:
      "Use your EU size as the starting point. If you are between sizes, choose the larger size for running-inspired shoes.",
  },
  {
    question: "How long does delivery take?",
    answer:
      "Standard delivery usually takes 2-4 business days after the order is confirmed.",
  },
  {
    question: "Can I change an order after checkout?",
    answer:
      "Contact support as soon as possible. Orders that have not moved to shipping can still be adjusted.",
  },
  {
    question: "Do I need an account to checkout?",
    answer:
      "Yes. The current checkout requires login so order history and customer details stay linked.",
  },
];

export function FaqPage() {
  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">FAQ</p>
          <h1>Common questions</h1>
          <p className="section-copy">
            Quick answers for sizing, delivery, checkout and order changes.
          </p>
        </div>
      </div>
      <div className="faq-list">
        {faqs.map((item) => (
          <article className="faq-item" key={item.question}>
            <h2>{item.question}</h2>
            <p>{item.answer}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
