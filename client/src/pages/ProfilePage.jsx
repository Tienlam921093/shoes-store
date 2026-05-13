// Language: JavaScript JSX. Frameworks/Libraries: React, React Router, Bootstrap, JWT-authenticated REST API.

import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export function ProfilePage() {
  const { user, updateProfile, changePassword } = useAuth();
  const [name, setName] = useState(user?.name || "");
  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [profileNotice, setProfileNotice] = useState("");
  const [passwordNotice, setPasswordNotice] = useState("");

  if (!user) {
    return (
      <section className="container page-shell">
        <div className="empty-state">
          <h1>Login required</h1>
          <p className="text-muted">Login to manage your account profile.</p>
          <Link className="btn btn-dark" to="/login">
            Login
          </Link>
        </div>
      </section>
    );
  }

  const submitProfile = async (event) => {
    event.preventDefault();
    setProfileNotice("");

    try {
      await updateProfile(name);
      setProfileNotice("Profile updated.");
    } catch (error) {
      setProfileNotice(error.response?.data?.message || "Cannot update profile.");
    }
  };

  const submitPassword = async (event) => {
    event.preventDefault();
    setPasswordNotice("");

    if (passwords.newPassword.length < 8) {
      setPasswordNotice("New password must be at least 8 characters.");
      return;
    }
    if (passwords.newPassword !== passwords.confirmPassword) {
      setPasswordNotice("New passwords do not match.");
      return;
    }

    try {
      await changePassword(passwords.currentPassword, passwords.newPassword);
      setPasswords({ currentPassword: "", newPassword: "", confirmPassword: "" });
      setPasswordNotice("Password changed successfully.");
    } catch (error) {
      setPasswordNotice(error.response?.data?.message || "Cannot change password.");
    }
  };

  return (
    <section className="container page-shell">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Account</p>
          <h1>Profile</h1>
          <p className="section-copy">Manage your customer information and password.</p>
        </div>
      </div>
      <div className="profile-layout">
        <form className="checkout-form" onSubmit={submitProfile}>
          <h2>Customer profile</h2>
          <input
            className="form-control"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Full name"
            required
          />
          <input className="form-control" value={user.email} disabled />
          <button className="btn btn-dark" type="submit">
            Save profile
          </button>
          {profileNotice && <p className="small text-muted mb-0">{profileNotice}</p>}
        </form>
        <form className="checkout-form" onSubmit={submitPassword}>
          <h2>Change password</h2>
          <input
            className="form-control"
            type="password"
            placeholder="Current password"
            value={passwords.currentPassword}
            onChange={(event) =>
              setPasswords((current) => ({
                ...current,
                currentPassword: event.target.value,
              }))
            }
            required
          />
          <input
            className="form-control"
            type="password"
            placeholder="New password"
            value={passwords.newPassword}
            onChange={(event) =>
              setPasswords((current) => ({ ...current, newPassword: event.target.value }))
            }
            required
          />
          <input
            className="form-control"
            type="password"
            placeholder="Confirm new password"
            value={passwords.confirmPassword}
            onChange={(event) =>
              setPasswords((current) => ({
                ...current,
                confirmPassword: event.target.value,
              }))
            }
            required
          />
          <button className="btn btn-dark" type="submit">
            Change password
          </button>
          {passwordNotice && <p className="small text-muted mb-0">{passwordNotice}</p>}
        </form>
      </div>
    </section>
  );
}
