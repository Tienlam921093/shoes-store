// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Bootstrap.

import React from "react";
import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export function Navbar() {
  const { count } = useCart();
  const { user, logout } = useAuth();

  return (
    <nav className="navbar navbar-expand-lg app-navbar sticky-top">
      <div className="container">
        <Link className="navbar-brand" to="/">
          <span className="brand-mark">SC</span>
          <span>SoleCraft</span>
        </Link>
        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
          aria-controls="mainNav"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNav">
          <div className="navbar-nav ms-auto align-items-lg-center gap-lg-1">
            <NavLink className="nav-link" to="/products">
              Products
            </NavLink>
            <NavLink className="nav-link" to="/blog">
              Blog
            </NavLink>
            <NavLink className="nav-link" to="/contact">
              Contact
            </NavLink>
            {user && (
              <NavLink className="nav-link" to="/orders">
                Orders
              </NavLink>
            )}
            {user?.role === "admin" && (
              <NavLink className="nav-link" to="/admin">
                Admin
              </NavLink>
            )}
            {user && (
              <NavLink className="nav-link" to="/profile">
                Profile
              </NavLink>
            )}
            <NavLink className="nav-link position-relative" to="/cart">
              Cart
              {count > 0 && <span className="cart-badge">{count}</span>}
            </NavLink>
            {user ? (
              <button className="btn btn-outline-dark btn-sm nav-action" onClick={logout}>
                Logout
              </button>
            ) : (
              <>
                <NavLink className="nav-link" to="/register">
                  Register
                </NavLink>
                <NavLink className="btn btn-dark btn-sm nav-action" to="/login">
                  Login
                </NavLink>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
