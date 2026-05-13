// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Axios, Bootstrap.

import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { api } from "../services/api.js";

const emptyProduct = {
  name: "",
  slug: "",
  brand: "Nike",
  category: "Sneakers",
  description: "",
  image: "/legacy-img/img1.png",
  price: "",
  stock: "",
  rating: "4.7",
  sizes: "39,40,41,42",
  tags: "",
};

export function AdminPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("overview");
  const [summary, setSummary] = useState(null);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [users, setUsers] = useState([]);
  const [statuses, setStatuses] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");

  const isAdmin = user?.role === "admin";

  const metrics = useMemo(
    () => [
      ["Products", summary?.metrics?.products || 0],
      ["Orders", summary?.metrics?.orders || 0],
      ["Users", summary?.metrics?.users || 0],
      ["Revenue", `$${summary?.metrics?.revenue || 0}`],
    ],
    [summary]
  );

  const loadAdminData = async () => {
    setMessage("");
    const [summaryResponse, productResponse, orderResponse, userResponse] =
      await Promise.all([
        api.get("/admin/summary"),
        api.get("/admin/products"),
        api.get("/admin/orders"),
        api.get("/admin/users"),
      ]);

    setSummary(summaryResponse.data);
    setProducts(productResponse.data.products);
    setOrders(orderResponse.data.orders);
    setStatuses(orderResponse.data.statuses);
    setUsers(userResponse.data.users);
  };

  useEffect(() => {
    if (!isAdmin) return;

    loadAdminData().catch(() => setMessage("Cannot load admin dashboard."));
  }, [isAdmin]);

  if (!user) {
    return (
      <section className="container page-shell">
        <div className="empty-state">
          <h1>Login required</h1>
          <p className="text-muted">Login with an admin account to continue.</p>
          <Link className="btn btn-dark" to="/login">
            Login
          </Link>
        </div>
      </section>
    );
  }

  if (!isAdmin) {
    return (
      <section className="container page-shell">
        <div className="empty-state">
          <h1>Admin access required</h1>
          <p className="text-muted">Your current account cannot open this panel.</p>
          <Link className="btn btn-dark" to="/">
            Back to store
          </Link>
        </div>
      </section>
    );
  }

  const editProduct = (product) => {
    setEditingId(product._id);
    setForm({
      name: product.name,
      slug: product.slug,
      brand: product.brand,
      category: product.category,
      description: product.description,
      image: product.image,
      price: String(product.price),
      stock: String(product.stock),
      rating: String(product.rating),
      sizes: product.sizes?.join(",") || "",
      tags: product.tags?.join(",") || "",
    });
    setTab("products");
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyProduct);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setMessage("");

    try {
      if (editingId) {
        await api.put(`/admin/products/${editingId}`, form);
        setMessage("Product updated.");
      } else {
        await api.post("/admin/products", form);
        setMessage("Product created.");
      }
      resetForm();
      await loadAdminData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Cannot save product.");
    }
  };

  const deleteProduct = async (productId) => {
    setMessage("");

    try {
      await api.delete(`/admin/products/${productId}`);
      setMessage("Product deleted.");
      await loadAdminData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Cannot delete product.");
    }
  };

  const updateOrderStatus = async (orderId, status) => {
    setMessage("");

    try {
      await api.put(`/admin/orders/${orderId}/status`, { status });
      setMessage("Order status updated.");
      await loadAdminData();
    } catch (error) {
      setMessage(error.response?.data?.message || "Cannot update order.");
    }
  };

  return (
    <section className="container page-shell admin-page">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h1>Admin panel</h1>
          <p className="section-copy">
            Manage products, orders, users and revenue from the protected API.
          </p>
        </div>
      </div>

      <div className="admin-tabs" role="tablist" aria-label="Admin sections">
        {["overview", "products", "orders", "users"].map((item) => (
          <button
            className={tab === item ? "active" : ""}
            key={item}
            type="button"
            onClick={() => setTab(item)}
          >
            {item}
          </button>
        ))}
      </div>

      {message && <p className="admin-notice">{message}</p>}

      {tab === "overview" && (
        <>
          <div className="admin-metrics">
            {metrics.map(([label, value]) => (
              <article className="admin-metric" key={label}>
                <span>{label}</span>
                <strong>{value}</strong>
              </article>
            ))}
          </div>
          <div className="orders-panel table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Recent customer</th>
                  <th>Status</th>
                  <th>Total</th>
                </tr>
              </thead>
              <tbody>
                {(summary?.recentOrders || []).map((order) => (
                  <tr key={order._id}>
                    <td>{order.customer.fullName}</td>
                    <td><span className="status-badge">{order.status}</span></td>
                    <td>${order.totalAmount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "products" && (
        <div className="admin-products-layout">
          <form className="checkout-form" onSubmit={saveProduct}>
            <h2>{editingId ? "Edit product" : "Create product"}</h2>
            {["name", "slug", "brand", "category", "image"].map((field) => (
              <input
                className="form-control"
                key={field}
                placeholder={field}
                value={form[field]}
                onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
                required
              />
            ))}
            <textarea
              className="form-control"
              placeholder="description"
              rows="3"
              value={form.description}
              onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
              required
            />
            <div className="price-filter-grid">
              {["price", "stock", "rating"].map((field) => (
                <input
                  className="form-control"
                  key={field}
                  type="number"
                  placeholder={field}
                  value={form[field]}
                  onChange={(event) => setForm((current) => ({ ...current, [field]: event.target.value }))}
                  required
                />
              ))}
            </div>
            <input
              className="form-control"
              placeholder="sizes: 39,40,41"
              value={form.sizes}
              onChange={(event) => setForm((current) => ({ ...current, sizes: event.target.value }))}
            />
            <input
              className="form-control"
              placeholder="tags: running,streetwear"
              value={form.tags}
              onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))}
            />
            <div className="admin-form-actions">
              <button className="btn btn-dark" type="submit">
                {editingId ? "Save changes" : "Create"}
              </button>
              {editingId && (
                <button className="btn btn-outline-dark" type="button" onClick={resetForm}>
                  Cancel
                </button>
              )}
            </div>
          </form>
          <div className="orders-panel table-responsive">
            <table className="table align-middle">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product._id}>
                    <td>{product.name}</td>
                    <td>{product.category}</td>
                    <td>${product.price}</td>
                    <td>{product.stock}</td>
                    <td>
                      <div className="admin-row-actions">
                        <button className="btn btn-outline-dark btn-sm" type="button" onClick={() => editProduct(product)}>
                          Edit
                        </button>
                        <button className="btn btn-outline-danger btn-sm" type="button" onClick={() => deleteProduct(product._id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === "orders" && (
        <div className="orders-panel table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Customer</th>
                <th>Email</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>{order.customer.fullName}</td>
                  <td>{order.customer.email}</td>
                  <td>{order.items.length}</td>
                  <td>${order.totalAmount}</td>
                  <td>
                    <select
                      className="form-select admin-status-select"
                      value={order.status}
                      onChange={(event) => updateOrderStatus(order._id, event.target.value)}
                    >
                      {statuses.map((status) => (
                        <option value={status} key={status}>
                          {status}
                        </option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "users" && (
        <div className="orders-panel table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((account) => (
                <tr key={account._id}>
                  <td>{account.name}</td>
                  <td>{account.email}</td>
                  <td><span className="status-badge">{account.role}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
