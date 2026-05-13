// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Axios, Bootstrap, REST API.

import React, { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useCart } from "../context/CartContext.jsx";
import { api } from "../services/api.js";

export function ProductPage() {
  const { slug } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [size, setSize] = useState(40);

  useEffect(() => {
    api.get(`/products/${slug}`).then(({ data }) => {
      setProduct(data.product);
      setSize(data.product.sizes?.[0] || 40);
    });
  }, [slug]);

  if (!product) {
    return <div className="container py-5">Loading product...</div>;
  }

  return (
    <section className="container product-detail page-shell">
      <img src={product.image} alt={product.name} />
      <div className="product-detail-panel">
        <p className="eyebrow">{product.brand}</p>
        <h1>{product.name}</h1>
        <p className="lead">{product.description}</p>
        <div className="detail-metrics">
          <div>
            <span>Price</span>
            <strong>${product.price}</strong>
          </div>
          <div>
            <span>Stock</span>
            <strong>{product.stock}</strong>
          </div>
          <div>
            <span>Rating</span>
            <strong>{product.rating}</strong>
          </div>
        </div>
        <label className="form-label" htmlFor="size">
          Size
        </label>
        <select
          id="size"
          className="form-select mb-3"
          value={size}
          onChange={(event) => setSize(Number(event.target.value))}
        >
          {product.sizes.map((item) => (
            <option value={item} key={item}>
              EU {item}
            </option>
          ))}
        </select>
        <button className="btn btn-dark btn-lg w-100" onClick={() => addItem(product, size)}>
          Add to cart
        </button>
      </div>
    </section>
  );
}
