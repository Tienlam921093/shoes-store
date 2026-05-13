// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Bootstrap, Axios through AuthContext.

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useCart } from "../context/CartContext.jsx";

export function RegisterPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const { count } = useCart();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.name.trim().length < 2) {
      setError("Please enter your full name.");
      return;
    }
    if (!form.email.includes("@")) {
      setError("Please enter a valid email.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (!form.terms) {
      setError("Please accept the store terms before creating an account.");
      return;
    }

    try {
      setLoading(true);
      await register(form.name, form.email, form.password);
      navigate(count > 0 ? "/cart" : "/orders", { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Cannot create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <p className="eyebrow">Create account</p>
        <h1>Join SoleCraft</h1>
        <p className="text-muted">
          Create an account and continue signed in.
        </p>
        <input
          className="form-control"
          type="text"
          placeholder="Full name"
          value={form.name}
          onChange={(event) => updateField("name", event.target.value)}
          autoComplete="name"
          required
        />
        <input
          className="form-control"
          type="email"
          placeholder="Email"
          value={form.email}
          onChange={(event) => updateField("email", event.target.value)}
          autoComplete="email"
          required
        />
        <input
          className="form-control"
          type="password"
          placeholder="Password"
          value={form.password}
          onChange={(event) => updateField("password", event.target.value)}
          autoComplete="new-password"
          required
        />
        <input
          className="form-control"
          type="password"
          placeholder="Confirm password"
          value={form.confirmPassword}
          onChange={(event) => updateField("confirmPassword", event.target.value)}
          autoComplete="new-password"
          required
        />
        <label className="terms-check">
          <input
            type="checkbox"
            checked={form.terms}
            onChange={(event) => updateField("terms", event.target.checked)}
          />
          <span>I agree to account, order and return policy terms.</span>
        </label>
        <button className="btn btn-dark" type="submit" disabled={loading}>
          {loading ? "Creating account..." : "Create account and login"}
        </button>
        {error && <p className="text-danger small mb-0">{error}</p>}
        <p className="auth-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </section>
  );
}
