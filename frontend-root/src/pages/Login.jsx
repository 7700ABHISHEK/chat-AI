import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { Link, useNavigate } from "react-router-dom";

export default function Login() {
  const { login } = useAuth();
  const nav = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  async function onSubmit(e) {
    e.preventDefault();
    setErr("");
    try {
      await login(email, password);
      nav("/chat");
    } catch (e) {
      setErr(e.message);
    }
  }

  return (
    <div style={styles.page}>
      <form onSubmit={onSubmit} style={styles.card}>
        <h2>Login</h2>

        <input style={styles.input} placeholder="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} />

        <input style={styles.input} placeholder="Password" type="password"
          value={password} onChange={(e) => setPassword(e.target.value)} />

        {err ? <div style={styles.err}>{err}</div> : null}

        <button style={styles.btn}>Login</button>

        <div style={{ marginTop: 10 }}>
          New here? <Link to="/register">Register</Link>
        </div>
      </form>
    </div>
  );
}

const styles = {
  page: { minHeight: "100vh", display: "grid", placeItems: "center", padding: 16 },
  card: { width: 360, padding: 18, border: "1px solid #ddd", borderRadius: 12 },
  input: { width: "100%", padding: 10, marginTop: 10, borderRadius: 8, border: "1px solid #ccc" },
  btn: { width: "100%", padding: 10, marginTop: 14, borderRadius: 8, border: "none", cursor: "pointer" },
  err: { marginTop: 10, color: "crimson" }
};
