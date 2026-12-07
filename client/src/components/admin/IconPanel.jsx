import { useEffect, useState } from "react";
import api from "../../api/client.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AddIcon from "./subfunction/AddIcon.jsx";
import EditIcon from "./subfunction/EditIcon.jsx";
import DeleteIcon from "./subfunction/DeleteIcon.jsx";
import SavedIcons from "./subfunction/SavedIcons.jsx";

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

export default function IconPanel() {
  const [icons, setIcons] = useState([]);
  const [editingIcon, setEditingIcon] = useState(null);
  const [deletingIcon, setDeletingIcon] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchIcons = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const { data } = await api.get("/admin/icons");
      setIcons(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setErrorMessage(err.response?.data?.message || "Failed to load icons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchIcons();
  }, []);

  const handleAddIcon = async (payload) => {
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.post("/admin/icons", payload);
      setStatusMessage("Icon added.");
      await fetchIcons();
      return true;
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setErrorMessage(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message || "Failed to save icon."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateIcon = async (iconId, payload) => {
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.put(`/admin/icons/${iconId}`, payload);
      setStatusMessage("Icon updated.");
      setEditingIcon(null);
      await fetchIcons();
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setErrorMessage(
        validationErrors
          ? Object.values(validationErrors).flat().join(" ")
          : err.response?.data?.message || "Failed to update icon."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (iconId) => {
    setDeleting(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.delete(`/admin/icons/${iconId}`);
      setStatusMessage("Icon deleted.");
      setDeletingIcon(null);
      await fetchIcons();
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Failed to delete icon."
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
            Add Icon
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

          <AddIcon saving={saving} onSubmit={handleAddIcon} />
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
            Saved Icons
          </CardTitle>
        </CardHeader>
        <CardContent style={{ padding: "12px 18px 16px" }}>
          <SavedIcons
            icons={icons}
            loading={loading}
            onEdit={(ic) => {
              setStatusMessage("");
              setErrorMessage("");
              setEditingIcon(ic);
            }}
            onDeleteRequest={(ic) => {
              setStatusMessage("");
              setErrorMessage("");
              setDeletingIcon(ic);
            }}
          />
        </CardContent>
      </Card>

      <EditIcon
        icon={editingIcon}
        saving={saving}
        onClose={() => setEditingIcon(null)}
        onSubmit={handleUpdateIcon}
      />

      <DeleteIcon
        icon={deletingIcon}
        deleting={deleting}
        onClose={() => setDeletingIcon(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}