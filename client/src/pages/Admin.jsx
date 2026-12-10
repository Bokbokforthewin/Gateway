import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api, { clearAuthSession, getAuthToken } from "../api/client.js";
import SystemPanel from "../components/admin/SystemPanel.jsx";
import CategoryPanel from "../components/admin/CategoryPanel.jsx";
import IconPanel from "../components/admin/IconPanel.jsx";
import AdminPanel from "../components/admin/AdminPanel.jsx";

const adminShellStyle = {
  flex: "1 1 auto",
  display: "flex",
  flexDirection: "column",
  width: "100%",
  height: "100%",
  minHeight: 0,
  overflow: "hidden",
  boxSizing: "border-box",
};

const adminScrollBodyStyle = {
  flex: "1 1 auto",
  minHeight: 0,
  width: "100%",
  overflowY: "auto",
  overflowX: "hidden",
  paddingBlock: "24px",
  paddingBottom: "36px",
  boxSizing: "border-box",
};

const containerInnerStyle = {
  width: "98%",
  marginInline: "auto",
  boxSizing: "border-box",
};

const headerRowStyle = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px",
  marginBottom: "16px",
};

const titleStyle = {
  fontSize: "15px",
  fontWeight: 700,
  color: "var(--color-navy, #1f2a45)",
  lineHeight: 1.25,
};

const navStyle = {
  display: "flex",
  flexWrap: "wrap",
  alignItems: "center",
  gap: "8px",
};

const baseTabButtonStyle = {
  padding: "8px 14px",
  fontSize: "13px",
  fontWeight: 600,
  borderRadius: "10px",
  border: "1px solid var(--color-slate, #b9bec0)",
  backgroundColor: "var(--color-bg, #ffffff)",
  color: "var(--color-navy, #1f2a45)",
  cursor: "pointer",
  transition:
    "background-color 0.15s ease, color 0.15s ease, border-color 0.15s ease",
};

const tabHoverStyle = {
  backgroundColor: "#f1f5f9",
  borderColor: "var(--color-navy, #1f2a45)",
};

const activeTabButtonStyle = {
  backgroundColor: "var(--color-navy, #1f2a45)",
  color: "var(--color-white, #ffffff)",
  borderColor: "var(--color-navy, #1f2a45)",
  cursor: "default",
};

const logoutButtonStyle = {
  padding: "8px 14px",
  fontSize: "13px",
  fontWeight: 600,
  borderRadius: "10px",
  border: "1px solid var(--color-red, #ad0f0a)",
  backgroundColor: "transparent",
  color: "var(--color-red, #ad0f0a)",
  cursor: "pointer",
  transition: "background-color 0.15s ease, color 0.15s ease",
};

const logoutHoverStyle = {
  backgroundColor: "var(--color-red, #ad0f0a)",
  color: "var(--color-white, #ffffff)",
};

const dividerStyle = {
  border: "none",
  borderTop: "1px solid rgba(234, 236, 241, 0.9)",
  margin: "16px 0 20px",
};

const statusCenterStyle = {
  flex: "1 1 auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  padding: "24px",
  fontSize: "14px",
  color: "var(--color-ink, #333333)",
};

const TABS = [
  { key: "systems", label: "Systems" },
  { key: "categories", label: "Categories" },
  { key: "icons", label: "Icons" },
  { key: "admin", label: "Admin" },
];

export default function Admin() {
  const navigate = useNavigate();

  const [adminUser, setAdminUser] = useState(() => {
    try {
      const saved = localStorage.getItem("auth_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [checkingAuth, setCheckingAuth] = useState(true);
  const [activeTab, setActiveTab] = useState("systems");
  const [hoveredControl, setHoveredControl] = useState(null);

  useEffect(() => {
    let active = true;
    const token = getAuthToken();

    if (!token) {
      navigate("/login", { replace: true });
      return;
    }

    api
      .get("/me")
      .then(({ data }) => {
        if (!active) return;
        setAdminUser(data.user ?? data);
        setCheckingAuth(false);
      })
      .catch(() => {
        if (!active) return;
        clearAuthSession();
        navigate("/login", { replace: true });
      });

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleLogout = async () => {
    try {
      await api.post("/logout");
    } catch {
      // Clear local session even if token already expired
    } finally {
      clearAuthSession();
      navigate("/", { replace: true });
    }
  };

  if (checkingAuth) {
    return (
      <div style={adminShellStyle}>
        <div style={statusCenterStyle}>
          <p>Checking admin session...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={adminShellStyle}>
      <div style={adminScrollBodyStyle}>
        <div style={containerInnerStyle}>
          <div style={headerRowStyle}>
            <div>
              <p style={titleStyle}>
                Logged in as{" "}
                <strong>{adminUser?.name || adminUser?.email || "Admin"}</strong>
              </p>
            </div>

            <nav aria-label="Admin sections" style={navStyle}>
              {TABS.map(({ key, label }) => {
                const isActive = activeTab === key;
                const isHovered = !isActive && hoveredControl === key;

                return (
                  <button
                    key={key}
                    type="button"
                    disabled={isActive}
                    onClick={() => setActiveTab(key)}
                    onMouseEnter={() => setHoveredControl(key)}
                    onMouseLeave={() => setHoveredControl(null)}
                    style={{
                      ...baseTabButtonStyle,
                      ...(isHovered ? tabHoverStyle : {}),
                      ...(isActive ? activeTabButtonStyle : {}),
                    }}
                  >
                    {label}
                  </button>
                );
              })}

              <button
                type="button"
                onClick={handleLogout}
                onMouseEnter={() => setHoveredControl("logout")}
                onMouseLeave={() => setHoveredControl(null)}
                style={{
                  ...logoutButtonStyle,
                  ...(hoveredControl === "logout" ? logoutHoverStyle : {}),
                }}
              >
                Log Out
              </button>
            </nav>
          </div>

          <hr style={dividerStyle} />

          {activeTab === "systems" && <SystemPanel />}
          {activeTab === "categories" && <CategoryPanel />}
          {activeTab === "icons" && <IconPanel />}
          {activeTab === "admin" && <AdminPanel />}
        </div>
      </div>
    </div>
  );
}