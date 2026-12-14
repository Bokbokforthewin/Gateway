import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--color-navy, #1f2a45)",
};

export default function AddCategory({ saving = false, onSubmit }) {
  const [name, setName] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed || trimmed.length > 255) return;

    const ok = await onSubmit({ name: trimmed });
    if (ok) {
      setName("");
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "flex-end",
        gap: "12px",
      }}
    >
      <div style={{ flex: "1 1 240px" }}>
        <label htmlFor="add-cat-name" style={labelStyle}>
          Category Name
        </label>
        <Input
          id="add-cat-name"
          name="name"
          type="text"
          required
          maxLength={255}
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Health Information Systems"
        />
      </div>

      <Button
        type="submit"
        disabled={saving}
        style={{
          backgroundColor: "var(--color-navy, #1f2a45)",
          color: "var(--color-white, #ffffff)",
        }}
      >
        <Plus size={14} strokeWidth={2.2} style={{ marginRight: "4px" }} />
        <span>{saving ? "Saving..." : "Add Category"}</span>
      </Button>
    </form>
  );
}
