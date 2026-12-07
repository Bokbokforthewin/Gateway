import { useMemo, useState } from "react";
import * as Icons from "lucide-react";
import { ChevronDown, ChevronUp, Plus, Search } from "lucide-react";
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

function getContrastTextColor(hexColor) {
  if (!hexColor || typeof hexColor !== "string") return "#ffffff";
  let clean = hexColor.trim().replace(/^#/, "");
  if (clean.length === 3) {
    clean = clean
      .split("")
      .map((c) => c + c)
      .join("");
  }
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return "#ffffff";

  const toLinear = (v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };

  const lum =
    0.2126 * toLinear(parseInt(clean.slice(0, 2), 16)) +
    0.7152 * toLinear(parseInt(clean.slice(2, 4), 16)) +
    0.0722 * toLinear(parseInt(clean.slice(4, 6), 16));

  return lum > 0.35 ? "#111111" : "#ffffff";
}

function renderIconCircle(rawValue, bgColor = DEFAULT_COLOR, size = 15) {
  if (!rawValue || typeof rawValue !== "string") return null;
  const trimmed = rawValue.trim();
  const symbol = trimmed.startsWith("<svg") ? (
    <span dangerouslySetInnerHTML={{ __html: trimmed }} />
  ) : Icons[trimmed] ? (
    (() => {
      const IconComp = Icons[trimmed];
      return <IconComp size={size} strokeWidth={2} />;
    })()
  ) : null;

  if (!symbol) return null;
  const bg = bgColor || DEFAULT_COLOR;
  const fg = getContrastTextColor(bg);

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: `${size + 10}px`,
        height: `${size + 10}px`,
        borderRadius: "9999px",
        backgroundColor: bg,
        color: fg,
        flexShrink: 0,
      }}
    >
      {symbol}
    </span>
  );
}

export default function AddIcon({ saving = false, onSubmit }) {
  const [form, setForm] = useState({
    name: "",
    icon_key: "",
    color: DEFAULT_COLOR,
  });
  const [pickerOpen, setPickerOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [localError, setLocalError] = useState("");

  const filteredLucideIcons = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const matches = query
      ? LUCIDE_ICON_NAMES.filter((iconKey) =>
          iconKey.toLowerCase().includes(query)
        )
      : LUCIDE_ICON_NAMES;
    return matches.slice(0, 60);
  }, [searchTerm]);

  const handleSelectLucideIcon = (iconKey) => {
    const readableLabel = iconKey.replace(/([a-z])([A-Z])/g, "$1 $2");
    setForm((prev) => ({
      ...prev,
      name: prev.name.trim() ? prev.name : readableLabel,
      icon_key: iconKey,
    }));
    setPickerOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (!form.icon_key.trim()) {
      setLocalError("Please pick an icon first.");
      return;
    }

    const ok = await onSubmit({
      name: form.name.trim() || null,
      icon_key: form.icon_key.trim(),
      color: (form.color || DEFAULT_COLOR).trim(),
    });

    if (ok) {
      setForm({ name: "", icon_key: "", color: DEFAULT_COLOR });
      setSearchTerm("");
      setPickerOpen(false);
    }
  };

  return (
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
        <span style={labelStyle}>Select Lucide Icon</span>
        <Button
          type="button"
          variant="outline"
          onClick={() => setPickerOpen((prev) => !prev)}
          style={{
            justifyContent: "space-between",
            minWidth: "240px",
            gap: "10px",
          }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
            {form.icon_key ? (
              <>
                {renderIconCircle(form.icon_key, form.color, 14)}
                <span>{form.icon_key}</span>
              </>
            ) : (
              <span>Choose an icon...</span>
            )}
          </span>
          {pickerOpen ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </Button>

        {pickerOpen && (
          <div
            style={{
              marginTop: "8px",
              padding: "10px",
              borderRadius: "10px",
              border: "1px solid rgba(31, 42, 69, 0.16)",
              backgroundColor: "#f8fafb",
              maxWidth: "520px",
            }}
          >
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
                placeholder="Search icons (e.g. Car, Server, File, Users)..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                autoFocus
                style={{ paddingLeft: "30px" }}
              />
            </div>

            <p
              style={{
                margin: "0 0 8px",
                fontSize: "11.5px",
                color: "var(--color-blue-soft, #587ca5)",
              }}
            >
              Showing {filteredLucideIcons.length} of {LUCIDE_ICON_NAMES.length}{" "}
              icons
            </p>

            <div
              style={{
                maxHeight: "200px",
                overflowY: "auto",
                display: "flex",
                flexWrap: "wrap",
                gap: "6px",
              }}
            >
              {filteredLucideIcons.map((iconKey) => {
                const IconComp = Icons[iconKey];
                const isPicked = form.icon_key === iconKey;
                return (
                  <button
                    key={iconKey}
                    type="button"
                    onClick={() => handleSelectLucideIcon(iconKey)}
                    title={iconKey}
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: "6px",
                      padding: "5px 9px",
                      borderRadius: "8px",
                      fontSize: "12px",
                      fontWeight: isPicked ? 600 : 500,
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
                    <IconComp size={15} strokeWidth={2} />
                    <span>{iconKey}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
          gap: "12px",
        }}
      >
        <div>
          <label htmlFor="add-icon-color" style={labelStyle}>
            Circle Background Color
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
              id="add-icon-color"
              name="color"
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
            <span
              style={{
                fontSize: "12.5px",
                fontWeight: 600,
                color: "var(--color-navy, #1f2a45)",
              }}
            >
              {form.color}
            </span>
          </div>
        </div>

        <div>
          <label htmlFor="add-icon-name" style={labelStyle}>
            Display Label / Name
          </label>
          <Input
            id="add-icon-name"
            name="name"
            type="text"
            placeholder="e.g. Fleet / Vehicle"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
          />
        </div>

        <div>
          <label htmlFor="add-icon-key" style={labelStyle}>
            Stored Icon Key
          </label>
          <Input
            id="add-icon-key"
            name="icon_key"
            type="text"
            required
            readOnly
            value={form.icon_key}
            placeholder="Auto-filled on selection"
            style={{
              backgroundColor: "#f8fafb",
              color: "var(--color-navy, #1f2a45)",
            }}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          paddingTop: "10px",
          borderTop: "1px solid rgba(31, 42, 69, 0.08)",
        }}
      >
        <Button
          type="submit"
          disabled={saving}
          style={{
            backgroundColor: "var(--color-navy, #1f2a45)",
            color: "var(--color-white, #ffffff)",
          }}
        >
          <Plus size={14} strokeWidth={2.2} style={{ marginRight: "4px" }} />
          <span>{saving ? "Saving..." : "Add Icon"}</span>
        </Button>
      </div>
    </form>
  );
}