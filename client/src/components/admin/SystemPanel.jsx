import { useEffect, useState } from "react";
import api from "../../api/client.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AddSystem from "./subfunction/AddSystem.jsx";
import EditSystem from "./subfunction/EditSystem.jsx";
import DeleteSystem from "./subfunction/DeleteSystem.jsx";
import ExistingSystem from "./subfunction/ExistingSystem.jsx";

function getNextSortOrder(systemList = []) {
  if (!Array.isArray(systemList) || systemList.length === 0) return 1;
  const maxOrder = systemList.reduce((max, item) => {
    const val = Number(item?.sort_order);
    return Number.isFinite(val) && val > max ? val : max;
  }, 0);
  return maxOrder + 1;
}

const panelStackStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "16px",
  color: "var(--color-ink, #333333)",
};

const cardTokenStyle = {
  backgroundColor: "var(--color-bg, #ffffff)",
  borderColor: "rgba(31, 42, 69, 0.12)",
  borderRadius: "14px",
  boxShadow: "var(--shadow-card-hover, 0 2px 5px rgba(31, 42, 69, 0.12))",
};

export default function SystemPanel() {
  const [systems, setSystems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [icons, setIcons] = useState([]);
  const [editingSystem, setEditingSystem] = useState(null);
  const [deletingSystem, setDeletingSystem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const loadSystemData = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const [systemsRes, optionsRes] = await Promise.all([
        api.get("/admin/systems"),
        api.get("/admin/system-options"),
      ]);

      setSystems(Array.isArray(systemsRes.data?.data) ? systemsRes.data.data : []);
      setCategories(
        Array.isArray(optionsRes.data?.categories) ? optionsRes.data.categories : []
      );
      setIcons(Array.isArray(optionsRes.data?.icons) ? optionsRes.data.icons : []);
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Failed to load systems data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSystemData();
  }, []);

  const handleAddSystem = async (payload) => {
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.post("/admin/systems", payload);
      setStatusMessage("System added.");
      await loadSystemData();
      return true;
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setErrorMessage(
        validationErrors
          ? Object.values(validationErrors).flat()[0]
          : err.response?.data?.message || "Failed to save system."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateSystem = async (systemId, payload) => {
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.put(`/admin/systems/${systemId}`, payload);
      setStatusMessage("System updated.");
      setEditingSystem(null);
      await loadSystemData();
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setErrorMessage(
        validationErrors
          ? Object.values(validationErrors).flat()[0]
          : err.response?.data?.message || "Failed to update system."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (system) => {
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.put(`/admin/systems/${system.id}`, {
        name: system.name,
        description: system.description,
        category_id: system.category_id,
        icon_id: system.icon_id,
        url: system.url,
        sort_order: system.sort_order ?? 0,
        is_active: !system.is_active,
      });
      setStatusMessage("System status updated.");
      await loadSystemData();
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Failed to update status."
      );
    }
  };

  const handleConfirmDelete = async (systemId) => {
    setDeleting(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.delete(`/admin/systems/${systemId}`);
      setStatusMessage("System deleted.");
      setDeletingSystem(null);
      await loadSystemData();
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Failed to delete system."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div style={panelStackStyle}>
      <Card style={cardTokenStyle}>
        <CardHeader
          style={{
            padding: "14px 18px",
            borderBottom: "1px solid rgba(31, 42, 69, 0.1)",
          }}
        >
          <CardTitle
            style={{
              fontSize: "16px",
              fontWeight: 700,
              color: "var(--color-navy, #1f2a45)",
            }}
          >
            Add System
          </CardTitle>
        </CardHeader>
        <CardContent style={{ padding: "16px 18px" }}>
          {statusMessage && (
            <div
              role="status"
              style={{
                marginBottom: "12px",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "12.5px",
                fontWeight: 600,
                backgroundColor: "var(--color-bg-soft, #e6f6d8)",
                color: "var(--color-navy, #1f2a45)",
                border: "1px solid rgba(31, 42, 69, 0.14)",
              }}
            >
              {statusMessage}
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              style={{
                marginBottom: "12px",
                padding: "8px 12px",
                borderRadius: "8px",
                fontSize: "12.5px",
                fontWeight: 600,
                backgroundColor: "rgba(173, 15, 10, 0.08)",
                color: "var(--color-red, #ad0f0a)",
                border: "1px solid rgba(173, 15, 10, 0.25)",
              }}
            >
              {errorMessage}
            </div>
          )}

          <AddSystem
            categories={categories}
            icons={icons}
            nextSortOrder={getNextSortOrder(systems)}
            saving={saving}
            onSubmit={handleAddSystem}
          />
        </CardContent>
      </Card>

      <Card style={cardTokenStyle}>
        <CardHeader
          style={{
            padding: "14px 18px",
            borderBottom: "1px solid rgba(31, 42, 69, 0.1)",
          }}
        >
          <CardTitle
            style={{
              fontSize: "15.5px",
              fontWeight: 700,
              color: "var(--color-navy, #1f2a45)",
            }}
          >
            Existing Systems
          </CardTitle>
        </CardHeader>
        <CardContent style={{ padding: "12px 18px 16px" }}>
          <ExistingSystem
            systems={systems}
            loading={loading}
            onEdit={(sys) => {
              setStatusMessage("");
              setErrorMessage("");
              setEditingSystem(sys);
            }}
            onToggleActive={handleToggleActive}
            onDeleteRequest={(sys) => {
              setStatusMessage("");
              setErrorMessage("");
              setDeletingSystem(sys);
            }}
          />
        </CardContent>
      </Card>

      <EditSystem
        system={editingSystem}
        categories={categories}
        icons={icons}
        saving={saving}
        onClose={() => setEditingSystem(null)}
        onSubmit={handleUpdateSystem}
      />

      <DeleteSystem
        system={deletingSystem}
        deleting={deleting}
        onClose={() => setDeletingSystem(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}