// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Bootstrap.

import React from "react";
import { Link } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";

export function ProductCard({ product }) {
  const { addItem } = useCart();

  return (
    <article className="product-card">
      <Link to={`/products/${product.slug}`} className="product-media">
        <img src={product.image} alt={product.name} />
      </Link>
      <div className="product-body">
        <div>
          <p className="product-brand">{product.brand}</p>
          <h2>{product.name}</h2>
        </div>
        <p className="product-description">{product.description}</p>
        <div className="product-meta">
          <strong>${product.price}</strong>
          <span>{product.stock} in stock</span>
        </div>
        <div className="product-actions">
          <Link className="btn btn-outline-dark" to={`/products/${product.slug}`}>
            Details
          </Link>
          <button className="btn btn-dark" onClick={() => addItem(product)}>
            Add
          </button>
        </div>
      </div>
    </article>
  );
}
