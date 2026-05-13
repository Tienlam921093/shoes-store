// Language: JavaScript JSX. Frameworks/Libraries: React, Bootstrap.

import React from "react";

const policyItems = [
  "Return requests are accepted within 7 days after delivery.",
  "Shoes must be unused, clean and returned with the original box.",
  "Refunds are reviewed after the warehouse receives and checks the item.",
  "Shipping fees are refunded only when the item is defective or incorrect.",
];

export function ReturnsPage() {
  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Policy</p>
          <h1>Return and exchange policy</h1>
          <p className="section-copy">
            Clear conditions for returns, exchanges and refund handling.
          </p>
        </div>
      </div>
      <div className="policy-panel">
        <h2>Return conditions</h2>
        <ul>
          {policyItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}
