import { Trash2 } from "lucide-react";
import Modal from "../../Modal.jsx";
import { Button } from "@/components/ui/button";

export default function DeleteSystem({
  system = null,
  deleting = false,
  onClose,
  onConfirm,
}) {
  return (
    <Modal
      isOpen={Boolean(system)}
      title="Delete System"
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
          Are you sure you want to delete{" "}
          <strong style={{ color: "var(--color-navy, #1f2a45)" }}>
            {system?.name}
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
            onClick={() => system && onConfirm(system.id)}
          >
            <Trash2 size={14} style={{ marginRight: "4px" }} />
            <span>{deleting ? "Deleting..." : "Delete System"}</span>
          </Button>
        </div>
      </div>
    </Modal>
  );
}