import { useEffect, useMemo, useState } from "react";
import * as Icons from "lucide-react";
import { Save, Search } from "lucide-react";
import Modal from "../../Modal.jsx";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const DEFAULT_COLOR = "#1f2a45";

const LUCIDE_ICON_NAMES = Object.keys(Icons)
  .filter((key) => {
    if (!/^[A-Z]/.test(key)) return false;
    if (key.endsWith("Icon")) return false;
    const item = Icons[key];
    return (
      typeof item === "function" || (typeof item === "object" && item !== null)
    );
  })
  .sort();

const labelStyle = {
  display: "block",
  marginBottom: "5px",
  fontSize: "12.5px",
  fontWeight: 600,
  color: "var(--color-navy, #1f2a45)",
};

export default function EditIcon({
  icon = null,
  saving = false,
  onClose,
  onSubmit,
}) {
  const [form, setForm] = useState({
    name: "",
    icon_key: "",
    color: DEFAULT_COLOR,
  });
  const [searchTerm, setSearchTerm] = useState("");
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (icon) {
      setForm({
        name: icon.name ?? "",
        icon_key: icon.icon_key ?? "",
        color: icon.color ?? DEFAULT_COLOR,
      });
      setSearchTerm("");
      setLocalError("");
    }
  }, [icon]);

  const filteredLucideIcons = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const matches = query
      ? LUCIDE_ICON_NAMES.filter((iconKey) =>
          iconKey.toLowerCase().includes(query)
        )
      : LUCIDE_ICON_NAMES;
    return matches.slice(0, 48);
  }, [searchTerm]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!icon) return;
    setLocalError("");
    if (!/^[A-Za-z][A-Za-z0-9_-]*$/.test(form.icon_key.trim())) {
      setLocalError("Please pick an icon first.");
      return;
    }

    await onSubmit(icon.id, {
      name: form.name.trim() || null,
      icon_key: form.icon_key.trim(),
      color: (form.color || DEFAULT_COLOR).trim(),
    });
  };

  return (
    <Modal
      isOpen={Boolean(icon)}
      title={icon ? `Edit Icon (#${icon.id})` : "Edit Icon"}
      onClose={onClose}
    >
      <form
        onSubmit={handleSubmit}
        style={{ display: "flex", flexDirection: "column", gap: "12px" }}
      >
        {localError && (
          <div
            role="alert"
            style={{
              padding: "8px 12px",
              borderRadius: "8px",
              fontSize: "12.5px",
              fontWeight: 600,
              backgroundColor: "rgba(173, 15, 10, 0.08)",
              color: "var(--color-red, #ad0f0a)",
              border: "1px solid rgba(173, 15, 10, 0.25)",
            }}
          >
            {localError}
          </div>
        )}

        <div>
          <label htmlFor="edit-icon-name" style={labelStyle}>
            Display Label / Name
          </label>
          <Input
            id="edit-icon-name"
            name="name"
            type="text"
            maxLength={255}
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "10px",
          }}
        >
          <div>
            <label htmlFor="edit-icon-color" style={labelStyle}>
              Circle Color
            </label>
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                height: "36px",
                paddingInline: "10px",
                borderRadius: "8px",
                border: "1px solid rgba(31, 42, 69, 0.15)",
                backgroundColor: "var(--color-bg, #ffffff)",
              }}
            >
              <input
                id="edit-icon-color"
                type="color"
                value={form.color}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, color: e.target.value }))
                }
                style={{
                  width: "22px",
                  height: "22px",
                  border: "none",
                  padding: 0,
                  background: "transparent",
                  cursor: "pointer",
                }}
              />
              <span style={{ fontSize: "12.5px", fontWeight: 600 }}>
                {form.color}
              </span>
            </div>
          </div>

          <div>
            <label htmlFor="edit-icon-key" style={labelStyle}>
              Stored Icon Key
            </label>
            <Input
              id="edit-icon-key"
              type="text"
              required
              readOnly
              value={form.icon_key}
              style={{ backgroundColor: "#f8fafb" }}
            />
          </div>
        </div>

        <div>
          <span style={labelStyle}>Change Lucide Icon</span>
          <div style={{ position: "relative", marginBottom: "8px" }}>
            <Search
              size={14}
              style={{
                position: "absolute",
                left: "10px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--color-blue-soft, #587ca5)",
                pointerEvents: "none",
              }}
            />
            <Input
              type="text"
              placeholder="Search icons..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ paddingLeft: "30px" }}
            />
          </div>

          <div
            style={{
              maxHeight: "140px",
              overflowY: "auto",
              display: "flex",
              flexWrap: "wrap",
              gap: "6px",
              padding: "8px",
              borderRadius: "8px",
              border: "1px solid rgba(31, 42, 69, 0.14)",
              backgroundColor: "#f8fafb",
            }}
          >
            {filteredLucideIcons.map((iconKey) => {
              const IconComp = Icons[iconKey];
              const isPicked = form.icon_key === iconKey;
              return (
                <button
                  key={iconKey}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, icon_key: iconKey }))
                  }
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "5px",
                    padding: "4px 8px",
                    borderRadius: "7px",
                    fontSize: "11.5px",
                    cursor: "pointer",
                    backgroundColor: isPicked
                      ? "rgba(31, 42, 69, 0.08)"
                      : "var(--color-bg, #ffffff)",
                    color: "var(--color-navy, #1f2a45)",
                    border: isPicked
                      ? "1.5px solid var(--color-navy, #1f2a45)"
                      : "1px solid rgba(31, 42, 69, 0.14)",
                  }}
                >
                  <IconComp size={14} strokeWidth={2} />
                  <span>{iconKey}</span>
                </button>
              );
            })}
          </div>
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
