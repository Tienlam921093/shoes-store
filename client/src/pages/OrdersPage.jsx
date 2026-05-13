// Language: JavaScript JSX. Frameworks/Libraries: React, Axios, Bootstrap, JWT-authenticated REST API.

import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";

export function OrdersPage() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (!user) {
      setOrders([]);
      setMessage("Login to view orders.");
      return;
    }

    setMessage("");
    api
      .get("/orders")
      .then(({ data }) => setOrders(data.orders))
      .catch(() => setMessage("Cannot load orders."));
  }, [user]);

  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Admin/Customer</p>
          <h1>Orders</h1>
          <p className="section-copy">Track orders saved in MongoDB through the protected API.</p>
        </div>
      </div>
      {!user ? (
        <div className="empty-state">
          <p className="text-muted">{message}</p>
          <Link className="btn btn-dark" to="/login">
            Login to continue
          </Link>
        </div>
      ) : (
        <div className="orders-panel table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Status</th>
                <th>Items</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order.customer.fullName}</td>
                  <td><span className="status-badge">{order.status}</span></td>
                  <td>{order.items.length}</td>
                  <td>${order.totalAmount}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {message && <p className="text-muted">{message}</p>}
        </div>
      )}
    </section>
  );
}
