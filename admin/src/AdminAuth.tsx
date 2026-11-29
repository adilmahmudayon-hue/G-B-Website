
import { useEffect, useState, type FormEvent, type ReactNode, type CSSProperties } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "./lib/supabase";

type Props = {
  children: ReactNode;
};

export default function AdminAuth({ children }: Props) {
  const [session, setSession] = useState<Session | null>(null);
  const [checking, setChecking] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [recoveryMode, setRecoveryMode] = useState(false);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function checkAdmin(currentSession: Session | null) {
    setSession(currentSession);

    if (!currentSession) {
      setAuthorized(false);
      setChecking(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", currentSession.user.id)
      .single();

    if (error || data?.role !== "admin") {
      await supabase.auth.signOut();
      setSession(null);
      setAuthorized(false);
      setError("This account is not authorized as an administrator.");
    } else {
      setAuthorized(true);
      setError("");
    }

    setChecking(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!recoveryMode) {
        void checkAdmin(data.session);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, newSession) => {
      if (event === "PASSWORD_RECOVERY") {
        setSession(newSession);
        setRecoveryMode(true);
        setChecking(false);
        setError("");
        setSuccess("");
        return;
      }

      // Avoid running Supabase queries inside the auth callback.
      setTimeout(() => {
        if (!recoveryMode) {
          void checkAdmin(newSession);
        }
      }, 0);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    await checkAdmin(data.session);
    setLoading(false);
  }

  async function handlePasswordReset(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (newPassword.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }

    setLoading(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setError(error.message);
      setLoading(false);
      return;
    }

    setSuccess("Password updated successfully! You can now use your new password.");
    setNewPassword("");
    setConfirmPassword("");
    setRecoveryMode(false);

    const { data } = await supabase.auth.getSession();
    await checkAdmin(data.session);

    setLoading(false);
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    setSession(null);
    setAuthorized(false);
    setRecoveryMode(false);
  }

  if (checking) {
    return <div style={styles.center}>Checking administrator access…</div>;
  }

  if (recoveryMode) {
    return (
      <div style={styles.page}>
        <form style={styles.card} onSubmit={handlePasswordReset}>
          <div style={styles.logo}>G&B</div>
          <p style={styles.smallTitle}>GORGEOUS & BEAUTIFUL</p>
          <h1 style={styles.heading}>Reset Password</h1>
          <p style={styles.subtitle}>
            Create a new password for your administrator account.
          </p>

          <label style={styles.label}>New password</label>
          <input
            style={styles.input}
            type="password"
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
            placeholder="Enter new password"
            minLength={8}
            required
          />

          <label style={styles.label}>Confirm new password</label>
          <input
            style={styles.input}
            type="password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
            placeholder="Confirm new password"
            minLength={8}
            required
          />

          {error && <p style={styles.error}>{error}</p>}
          {success && <p style={styles.success}>{success}</p>}

          <button style={styles.loginButton} disabled={loading}>
            {loading ? "Updating password…" : "Save New Password"}
          </button>
        </form>
      </div>
    );
  }

  if (session && authorized) {
    return (
      <>
        <div style={styles.logoutBar}>
          <span>Signed in as {session.user.email}</span>
          <button style={styles.logoutButton} onClick={handleLogout}>
            Sign out
          </button>
        </div>
        {children}
      </>
    );
  }

  return (
    <div style={styles.page}>
      <form style={styles.card} onSubmit={handleLogin}>
        <div style={styles.logo}>G&B</div>
        <p style={styles.smallTitle}>GORGEOUS & BEAUTIFUL</p>
        <h1 style={styles.heading}>Admin Login</h1>
        <p style={styles.subtitle}>Sign in to manage your store.</p>

        <label style={styles.label}>Email address</label>
        <input
          style={styles.input}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@example.com"
          required
        />

        <label style={styles.label}>Password</label>
        <input
          style={styles.input}
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          required
        />

        {error && <p style={styles.error}>{error}</p>}

        <button style={styles.loginButton} disabled={loading}>
          {loading ? "Signing in…" : "Sign In"}
        </button>
      </form>
    </div>
  );
}

const styles: Record<string, CSSProperties> = {
  page: {
    minHeight: "100vh",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    background: "#f8f5fc",
    padding: 20,
    fontFamily: "DM Sans, Arial, sans-serif",
  },
  center: {
    minHeight: "100vh",
    display: "grid",
    placeItems: "center",
    fontFamily: "Arial, sans-serif",
  },
  card: {
    width: "100%",
    maxWidth: 420,
    background: "#fff",
    padding: 36,
    borderRadius: 20,
    boxShadow: "0 15px 50px rgba(70, 35, 100, 0.10)",
  },
  logo: {
    width: 58,
    height: 58,
    borderRadius: 16,
    display: "grid",
    placeItems: "center",
    background: "#7446a8",
    color: "#fff",
    fontWeight: 800,
    fontSize: 20,
    marginBottom: 18,
  },
  smallTitle: {
    color: "#8054ad",
    fontSize: 11,
    fontWeight: 700,
    letterSpacing: 1.5,
  },
  heading: {
    color: "#2d203b",
    fontSize: 30,
    margin: "8px 0",
  },
  subtitle: {
    color: "#7d7487",
    marginBottom: 28,
  },
  label: {
    display: "block",
    color: "#453650",
    fontSize: 14,
    fontWeight: 600,
    marginBottom: 8,
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "13px 14px",
    border: "1px solid #e5dcec",
    borderRadius: 10,
    fontSize: 15,
    marginBottom: 20,
    outlineColor: "#8054ad",
  },
  error: {
    color: "#c62828",
    fontSize: 13,
    marginBottom: 16,
  },
  success: {
    color: "#218044",
    fontSize: 13,
    marginBottom: 16,
  },
  loginButton: {
    width: "100%",
    padding: 14,
    border: 0,
    borderRadius: 10,
    background: "#7446a8",
    color: "#fff",
    fontWeight: 700,
    fontSize: 15,
    cursor: "pointer",
  },
  logoutBar: {
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 12,
    padding: "10px 20px",
    background: "#fff",
    borderBottom: "1px solid #eee",
    color: "#5c5066",
    fontSize: 13,
  },
  logoutButton: {
    padding: "8px 14px",
    border: "1px solid #e5dcec",
    borderRadius: 8,
    background: "#fff",
    color: "#7446a8",
    cursor: "pointer",
    fontWeight: 600,
  },
};
