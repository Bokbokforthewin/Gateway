import { Trash2 } from "lucide-react";
import Modal from "../../Modal.jsx";
import { Button } from "@/components/ui/button";

export default function DeleteCategory({
  category = null,
  deleting = false,
  onClose,
  onConfirm,
}) {
  return (
    <Modal
      isOpen={Boolean(category)}
      title="Delete Category"
      onClose={onClose}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
        <p
          style={{
            margin: 0,
            fontSize: "13.5px",
            lineHeight: 1.5,
            color: "var(--color-ink, #333333)",
          }}
        >
          Are you sure you want to delete category{" "}
          <strong style={{ color: "var(--color-navy, #1f2a45)" }}>
            {category?.name}
          </strong>
          ? This action cannot be undone.
        </p>

        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            gap: "8px",
          }}
        >
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="destructive"
            disabled={deleting}
            onClick={() => category && onConfirm(category.id)}
          >
            <Trash2 size={14} style={{ marginRight: "4px" }} />
            <span>{deleting ? "Deleting..." : "Delete Category"}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}