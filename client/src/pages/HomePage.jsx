// Language: JavaScript JSX. Frameworks/Libraries: React, Axios, Bootstrap, REST API.

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ProductCard } from "../components/ProductCard.jsx";
import { api } from "../services/api.js";

const fallbackProducts = [
  {
    _id: "demo-1",
    slug: "demo-air-max",
    brand: "Nike",
    name: "Demo Air Max",
    description: "Fallback product shown when API is offline.",
    image: "/assets/shoes/air-max.svg",
    price: 149,
    stock: 10,
    sizes: [40, 41, 42],
  },
];

export function HomePage() {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    api
      .get("/products")
      .then(({ data }) => {
        setProducts(data.products);
        setStatus("ready");
      })
      .catch(() => {
        setProducts(fallbackProducts);
        setStatus("offline");
      });
  }, []);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <p className="eyebrow">New season collection</p>
            <h1>SoleCraft Shoes Store</h1>
            <p>
              Everyday sneakers, retro court styles and running-inspired pairs
              selected for comfort, movement and streetwear.
            </p>
            <div className="hero-actions">
              <Link className="btn btn-light btn-lg" to="/products">
                Shop sneakers
              </Link>
              <Link className="btn btn-outline-light btn-lg" to="/login">
                Sign in
              </Link>
            </div>
            <div className="hero-stats" aria-label="Store highlights">
              <span>8 curated styles</span>
              <span>EU sizes 38-44</span>
              <span>Fast checkout</span>
              <span>Easy returns</span>
            </div>
          </div>
        </div>
      </section>
      <section className="container catalog-section" id="catalog">
        <div className="section-heading">
          <div>
            <p className="eyebrow">Catalog</p>
            <h2>Featured sneakers</h2>
            <p className="section-copy">
              Browse the core lineup and choose a pair that fits your day.
            </p>
          </div>
          <Link className="btn btn-outline-dark" to="/products">
            View catalog
          </Link>
          {status === "offline" && (
            <span className="badge text-bg-warning">API offline fallback</span>
          )}
        </div>
        <div className="product-grid">
          {products.map((product) => (
            <ProductCard product={product} key={product._id} />
          ))}
        </div>
      </section>
    </>
  );
}
