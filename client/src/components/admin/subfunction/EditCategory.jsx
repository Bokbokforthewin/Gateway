import { useEffect, useState } from "react";
import { Save } from "lucide-react";
import Modal from "../../Modal.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--color-navy, #1f2a45)",
};

export default function EditCategory({
  category = null,
  saving = false,
  onClose,
  onSubmit,
}) {
  const [name, setName] = useState("");

  useEffect(() => {
    if (category) {
      setName(category.name ?? "");
    }
  }, [category]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!category) return;
    const trimmed = name.trim();
    if (!trimmed) return;

    await onSubmit(category.id, { name: trimmed });
  };

  return (
    <Modal
      isOpen={Boolean(category)}
      title={category ? `Edit Category (#${category.id})` : "Edit Category"}
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "14px" }}
      >
        <div>
          <label htmlFor="edit-cat-name" style={labelStyle}>
            Category Name
          </label>
          <Input
            id="edit-cat-name"
            name="name"
            type="text"
            required
            maxLength={255}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Enter category name"
          />
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
            paddingTop: "8px",
            borderTop: "1px solid rgba(31, 42, 69, 0.08)",
          }}
        >
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={saving}
            style={{
              backgroundColor: "var(--color-navy, #1f2a45)",
              color: "var(--color-white, #ffffff)",
            }}
          >
            <Save size={14} style={{ marginRight: "4px" }} />
            <span>{saving ? "Saving..." : "Save Changes"}</span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
