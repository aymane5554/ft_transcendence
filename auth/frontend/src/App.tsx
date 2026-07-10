import React, { useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react'

type MessageType = "error" | "success";

interface MessageProps {
  text?: string | null;
  type?: MessageType;
}

interface MessageState {
  text: string;
  type: MessageType;
}

// --- Components ---

function Message({ text, type }: MessageProps) {
  if (!text) return null;
  const isError = type === "error";
  return (
    <div
      style={{
        padding: "10px 14px",
        borderRadius: "8px",
        marginBottom: "16px",
        fontSize: "14px",
        background: isError ? "#fdecea" : "#e7f6ec",
        color: isError ? "#a33" : "#276b3f",
        border: `1px solid ${isError ? "#f3c2bd" : "#bde3c9"}`,
      }}
    >
      {text}
    </div>
  );
}

function RegisterForm() {
  const [form, setForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone_number: "",
    password: "",
    role: "",
  });
  const [message, setMessage] = useState<MessageState | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:3000/auth/register', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        const errText = data.message
        setMessage({ text: errText || "Registration failed", type: "error" });
      } else {
        setMessage({ text: "Registered successfully", type: "success" });
      }
    } catch (err) {
      setMessage({ text: "Could not reach the server", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <Message text={message?.text} type={message?.type} />

      <input
        name="first_name"
        placeholder="First name"
        value={form.first_name}
        onChange={handleChange}
        style={styles.input}
        required
      />
      <input
        name="last_name"
        placeholder="Last name"
        value={form.last_name}
        onChange={handleChange}
        style={styles.input}
        required
      />
      <input
        name="email"
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        style={styles.input}
        required
      />
      <input
        name="phone_number"
        placeholder="Phone number"
        value={form.phone_number}
        onChange={handleChange}
        style={styles.input}
        required
      />
      <input
        name="role"
        placeholder="Role"
        value={form.role}
        onChange={handleChange}
        style={styles.input}
        required
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
        style={styles.input}
        required
      />

      <button type="submit" disabled={loading} style={styles.button}>
        {loading ? "Registering..." : "Register"}
      </button>
    </form>
  );
}

function LoginForm() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [message, setMessage] = useState<MessageState | null>(null);
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);

    try {
      const res = await fetch('http://localhost:3000/auth/login', {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        const errText = data.message
        setMessage({ text: errText || "Login failed", type: "error" });
      } else {
        setMessage({ text: "Logged in successfully", type: "success" });
      }
    } catch (err) {
      setMessage({ text: "Could not reach the server", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.form}>
      <Message text={message?.text} type={message?.type} />

      <input
        name="email"
        type="email"
        placeholder="Email"
        value={form.email}
        onChange={handleChange}
        style={styles.input}
        required
      />
      <input
        name="password"
        type="password"
        placeholder="Password"
        value={form.password}
        onChange={handleChange}
        style={styles.input}
        required
      />

      <button type="submit" disabled={loading} style={styles.button}>
        {loading ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}

type TabType = "login" | "register";

export default function AuthApp() {
  const [tab, setTab] = useState<TabType>("login");

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.tabs}>
          <button
            onClick={() => setTab("login")}
            style={{
              ...styles.tabButton,
              ...(tab === "login" ? styles.tabActive : {}),
            }}
          >
            Login
          </button>
          <button
            onClick={() => setTab("register")}
            style={{
              ...styles.tabButton,
              ...(tab === "register" ? styles.tabActive : {}),
            }}
          >
            Register
          </button>
        </div>

        {tab === "login" ? <LoginForm /> : <RegisterForm />}
      </div>
    </div>
  );
}

// --- Styles ---

const styles: { [key: string]: React.CSSProperties } = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f5f5f5",
    fontFamily: "system-ui, sans-serif",
  },
  card: {
    width: "360px",
    background: "#fff",
    borderRadius: "12px",
    padding: "24px",
    boxShadow: "0 1px 4px rgba(0,0,0,0.08)",
  },
  tabs: {
    display: "flex",
    marginBottom: "20px",
    borderBottom: "1px solid #e5e5e5",
  },
  tabButton: {
    flex: 1,
    padding: "10px",
    border: "none",
    background: "none",
    cursor: "pointer",
    fontSize: "14px",
    color: "#888",
  },
  tabActive: {
    color: "#111",
    borderBottom: "2px solid #111",
    fontWeight: 500,
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  },
  input: {
    padding: "10px 12px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    outline: "none",
  },
  button: {
    marginTop: "8px",
    padding: "10px",
    borderRadius: "8px",
    border: "none",
    background: "#111",
    color: "#fff",
    fontSize: "14px",
    cursor: "pointer",
  },
};