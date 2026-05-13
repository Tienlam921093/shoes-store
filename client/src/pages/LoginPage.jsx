// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Bootstrap, Axios, JWT auth.

import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    try {
      const user = await login(email, password);
      navigate(user.role === "admin" ? "/admin" : "/orders");
    } catch (error) {
      setError(error.response?.data?.message || "Cannot login with these credentials.");
    }
  };

  return (
    <section className="auth-page">
      <form className="auth-card" onSubmit={submit}>
        <h1>Login</h1>
        <p className="text-muted">
          Sign in to review orders and manage your account.
        </p>
        <input
          className="form-control"
          type="email"
          placeholder="Email"
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />
        <input
          className="form-control"
          type="password"
          placeholder="Password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />
        <button className="btn btn-dark" type="submit">
          Login
        </button>
        <p className="auth-switch">
          New customer? <Link to="/register">Create an account</Link>
        </p>
        {error && <p className="text-danger small mb-0">{error}</p>}
      </form>
    </section>
  );
}
