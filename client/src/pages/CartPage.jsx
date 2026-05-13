// Language: JavaScript JSX. Frameworks/Libraries: React, Bootstrap, Axios, JWT-authenticated REST API.

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";
import { api } from "../services/api.js";

export function CartPage() {
  const { items, total, updateQuantity, clearCart } = useCart();
  const { user } = useAuth();
  const [customer, setCustomer] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
  });
  const [notice, setNotice] = useState("");

  const emptyCart = () => {
    clearCart();
    setNotice("");
  };

  const checkout = async (event) => {
    event.preventDefault();

    if (!user) {
      setNotice("Login first, then checkout again.");
      return;
    }

    try {
      await api.post("/orders", { customer, items });
      clearCart();
      setNotice("Order created successfully.");
    } catch (error) {
      setNotice(error.response?.data?.message || "Login first, then checkout again.");
    }
  };

  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Checkout</p>
          <h1>Your cart</h1>
          <p className="section-copy">Review products, adjust quantity and place an order securely.</p>
        </div>
        {items.length > 0 && (
          <div className="cart-summary-actions">
            <strong className="total-pill">${total}</strong>
            <button className="btn btn-outline-dark" type="button" onClick={emptyCart}>
              Clear cart
            </button>
          </div>
        )}
      </div>
      {items.length === 0 ? (
        <div className="empty-state">
          <h2>Your cart is empty</h2>
          <p className="text-muted">Add sneakers from the catalog to start checkout.</p>
          <Link className="btn btn-dark" to="/">
            Browse products
          </Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-list">
            {items.map((item) => (
              <article className="cart-row" key={`${item.product}-${item.size}`}>
                <img src={item.image} alt={item.name} />
                <div>
                  <strong>{item.name}</strong>
                  <p>Size EU {item.size}</p>
                </div>
                <input
                  className="form-control"
                  type="number"
                  min="0"
                  value={item.quantity}
                  onChange={(event) =>
                    updateQuantity(item.product, item.size, Number(event.target.value))
                  }
                />
                <span>${item.price * item.quantity}</span>
              </article>
            ))}
          </div>
          {user ? (
            <form className="checkout-form" onSubmit={checkout}>
            <h2>Customer information</h2>
            <p className="text-muted small mb-1">JWT login is required before placing orders.</p>
              {["fullName", "email", "phone", "address"].map((field) => (
                <input
                  className="form-control"
                  key={field}
                  required
                  type={field === "email" ? "email" : "text"}
                  placeholder={field}
                  value={customer[field]}
                  onChange={(event) =>
                    setCustomer((current) => ({ ...current, [field]: event.target.value }))
                  }
                />
              ))}
              <button className="btn btn-dark" type="submit">
                Place order
              </button>
              {notice && <p className="small text-muted mb-0">{notice}</p>}
            </form>
          ) : (
            <aside className="checkout-form login-required">
              <h2>Login required</h2>
              <p className="text-muted mb-0">
                You can review your cart, but you must login before placing an order.
              </p>
              <Link className="btn btn-dark" to="/login">
                Login to checkout
              </Link>
            </aside>
          )}
        </div>
      )}
    </section>
  );
}
