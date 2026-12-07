import { useEffect, useState } from "react";
import api from "../../api/client.js";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import AddCategory from "./subfunction/AddCategory.jsx";
import EditCategory from "./subfunction/EditCategory.jsx";
import DeleteCategory from "./subfunction/DeleteCategory.jsx";
import ExistingCategory from "./subfunction/ExistingCategory.jsx";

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

export default function CategoryPanel() {
  const [categories, setCategories] = useState([]);
  const [editingCategory, setEditingCategory] = useState(null);
  const [deletingCategory, setDeletingCategory] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const fetchCategories = async () => {
    setLoading(true);
    setErrorMessage("");
    try {
      const { data } = await api.get("/admin/categories");
      setCategories(Array.isArray(data?.data) ? data.data : []);
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Failed to load categories."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAddCategory = async (payload) => {
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.post("/admin/categories", payload);
      setStatusMessage("Category added.");
      await fetchCategories();
      return true;
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setErrorMessage(
        validationErrors
          ? Object.values(validationErrors).flat()[0]
          : err.response?.data?.message || "Failed to save category."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleUpdateCategory = async (categoryId, payload) => {
    setSaving(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.put(`/admin/categories/${categoryId}`, payload);
      setStatusMessage("Category updated.");
      setEditingCategory(null);
      await fetchCategories();
    } catch (err) {
      const validationErrors = err.response?.data?.errors;
      setErrorMessage(
        validationErrors
          ? Object.values(validationErrors).flat()[0]
          : err.response?.data?.message || "Failed to update category."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleConfirmDelete = async (categoryId) => {
    setDeleting(true);
    setStatusMessage("");
    setErrorMessage("");
    try {
      await api.delete(`/admin/categories/${categoryId}`);
      setStatusMessage("Category deleted.");
      setDeletingCategory(null);
      await fetchCategories();
    } catch (err) {
      setErrorMessage(
        err.response?.data?.message || "Failed to delete category."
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
            Add Category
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

          <AddCategory saving={saving} onSubmit={handleAddCategory} />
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
            Categories
          </CardTitle>
        </CardHeader>
        <CardContent style={{ padding: "12px 18px 16px" }}>
          <ExistingCategory
            categories={categories}
            loading={loading}
            onEdit={(cat) => {
              setStatusMessage("");
              setErrorMessage("");
              setEditingCategory(cat);
            }}
            onDeleteRequest={(cat) => {
              setStatusMessage("");
              setErrorMessage("");
              setDeletingCategory(cat);
            }}
          />
        </CardContent>
      </Card>

      <EditCategory
        category={editingCategory}
        saving={saving}
        onClose={() => setEditingCategory(null)}
        onSubmit={handleUpdateCategory}
      />

      <DeleteCategory
        category={deletingCategory}
        deleting={deleting}
        onClose={() => setDeletingCategory(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}