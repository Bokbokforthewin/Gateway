import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { LogIn, ShieldAlert } from "lucide-react";
import { loginAdmin } from "../../api/client.js";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";

const pageWrapStyle = {
  flex: "1 1 auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "100%",
  padding: "24px",
  boxSizing: "border-box",
  color: "var(--color-ink, #333333)",
};

const cardTokenStyle = {
  width: "100%",
  maxWidth: "420px",
  backgroundColor: "var(--color-bg, #ffffff)",
  borderColor: "var(--color-red, #ad0f0a)",
  borderWidth: "1.5px",
  borderRadius: "14px",
  boxShadow: "var(--shadow-card-hover, 0 2px 5px rgba(31, 42, 69, 0.12))",
};

const cautionBannerStyle = {
  display: "flex",
  alignItems: "center",
  gap: "8px",
  padding: "8px 12px",
  borderRadius: "8px",
  fontSize: "12px",
  fontWeight: 600,
  backgroundColor: "rgba(173, 15, 10, 0.07)",
  color: "var(--color-red, #ad0f0a)",
  border: "1px solid rgba(173, 15, 10, 0.25)",
};

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--color-red, #ad0f0a)",
};

const fieldInputStyle = {
  borderColor: "rgba(173, 15, 10, 0.32)",
  backgroundColor: "var(--color-bg, #ffffff)",
  color: "var(--color-ink, #333333)",
};

const errorBannerStyle = {
  marginBottom: "14px",
  padding: "8px 12px",
  borderRadius: "8px",
  fontSize: "12.5px",
  fontWeight: 600,
  backgroundColor: "rgba(173, 15, 10, 0.14)",
  color: "var(--color-red, #ad0f0a)",
  border: "1px solid var(--color-red, #ad0f0a)",
};

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const normalizedEmail = email.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (!password || password.length > 1024) {
      setError("Enter a valid password.");
      return;
    }
    setSubmitting(true);

    try {
      await loginAdmin({
        email: normalizedEmail,
        password,
      });

      navigate("/admin", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to sign in. Check your credentials."
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={pageWrapStyle}>
      <Card style={cardTokenStyle}>
        <CardHeader
          style={{
            padding: "16px 20px 12px",
            borderBottom: "1px solid rgba(173, 15, 10, 0.18)",
            backgroundColor: "rgba(173, 15, 10, 0.04)",
          }}
        >
          <CardTitle
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              fontSize: "18px",
              fontWeight: 700,
              color: "var(--color-red, #ad0f0a)",
            }}
          >
            <ShieldAlert size={18} strokeWidth={2.2} />
            <span>Admin Login</span>
          </CardTitle>
        </CardHeader>

        <CardContent style={{ padding: "18px 20px" }}>
          <div style={{ ...cautionBannerStyle, marginBottom: "14px" }}>
            <ShieldAlert size={15} strokeWidth={2.2} style={{ flexShrink: 0 }} />
            <span>Authorized personnel only — proceed with caution.</span>
          </div>

          {error && (
            <div role="alert" style={errorBannerStyle}>
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            <div>
              <label htmlFor="email" style={labelStyle}>
                Email
              </label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                maxLength={255}
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={fieldInputStyle}
              />
            </div>

            <div>
              <label htmlFor="password" style={labelStyle}>
                Password
              </label>
              <Input
                id="password"
                name="password"
                type="password"
                required
                maxLength={1024}
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={fieldInputStyle}
              />
            </div>

            <Button
              type="submit"
              disabled={submitting}
              style={{
                marginTop: "4px",
                width: "100%",
                backgroundColor: "var(--color-red, #ad0f0a)",
                color: "var(--color-white, #ffffff)",
              }}
            >
              <LogIn size={14} strokeWidth={2.2} style={{ marginRight: "6px" }} />
              <span>{submitting ? "Signing in..." : "Sign In to Admin"}</span>
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
