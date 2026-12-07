import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import { Boxes, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const DEFAULT_ICON_BG = "#1f2a45";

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

function renderIconSymbol(icon, size = 14) {
  const raw = typeof icon === "string" ? icon : icon?.icon_key ?? "";
  const trimmed = typeof raw === "string" ? raw.trim() : "";

  if (!trimmed) return <Boxes size={size} strokeWidth={2} />;
  if (trimmed.startsWith("<svg")) {
    return (
      <span
        style={{
          display: "inline-flex",
          alignItems: "center",
          justifyContent: "center",
        }}
        dangerouslySetInnerHTML={{ __html: trimmed }}
      />
    );
  }
  if (Icons[trimmed]) {
    const Comp = Icons[trimmed];
    return <Comp size={size} strokeWidth={2} />;
  }
  const normalized = trimmed
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^(.)/, (_, chr) => chr.toUpperCase());

  return Icons[normalized] ? (
    (() => {
      const Comp = Icons[normalized];
      return <Comp size={size} strokeWidth={2} />;
    })()
  ) : (
    <Boxes size={size} strokeWidth={2} />
  );
}

function renderIconCircle(icon, size = 14, circlePx = 24) {
  const bg = icon?.color || DEFAULT_ICON_BG;
  const fg = getContrastTextColor(bg);
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        width: `${circlePx}px`,
        height: `${circlePx}px`,
        borderRadius: "9999px",
        backgroundColor: bg,
        color: fg,
        flexShrink: 0,
      }}
    >
      {renderIconSymbol(icon, size)}
    </span>
  );
}

export default function AddSystem({
  categories = [],
  icons = [],
  nextSortOrder = 1,
  saving = false,
  onSubmit,
}) {
  const [form, setForm] = useState({
    name: "",
    description: "",
    category_id: "",
    icon_id: "",
    url: "",
    sort_order: nextSortOrder,
    is_active: true,
  });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      category_id:
        prev.category_id || (categories[0]?.id ? String(categories[0].id) : ""),
      icon_id: prev.icon_id || (icons[0]?.id ? String(icons[0].id) : ""),
      sort_order: nextSortOrder,
    }));
  }, [categories, icons, nextSortOrder]);

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (!form.icon_id) {
      setLocalError("Please select an icon.");
      return;
    }
    const parsedOrder = Number(form.sort_order);
    const sortOrderToSend =
      form.sort_order === "" || !Number.isFinite(parsedOrder) || parsedOrder < 0
        ? nextSortOrder
        : parsedOrder;

    const ok = await onSubmit({
      name: form.name.trim(),
      description: form.description.trim(),
      category_id: Number(form.category_id),
      icon_id: Number(form.icon_id),
      url: form.url.trim(),
      sort_order: sortOrderToSend,
      is_active: Boolean(form.is_active),
    });

    if (ok) {
      setForm({
        name: "",
        description: "",
        category_id: categories[0]?.id ? String(categories[0].id) : "",
        icon_id: icons[0]?.id ? String(icons[0].id) : "",
        url: "",
        sort_order: nextSortOrder + 1,
        is_active: true,
      });
    }
  };

  const selectedCategoryLabel =
    categories.find((c) => String(c.id) === String(form.category_id))?.name ??
    "";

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

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "12px",
        }}
      >
        <div>
          <label htmlFor="add-sys-name" style={labelStyle}>
            Name
          </label>
          <Input
            id="add-sys-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={handleFieldChange}
            placeholder="e.g. Document Tracking System"
          />
        </div>

        <div>
          <label htmlFor="add-sys-category" style={labelStyle}>
            Category
          </label>
          <Select
            value={form.category_id}
            onValueChange={(val) =>
              setForm((prev) => ({ ...prev, category_id: val ?? "" }))
            }
          >
            <SelectTrigger id="add-sys-category" style={{ width: "100%" }}>
              <SelectValue placeholder="Select category">
                {selectedCategoryLabel || "Select category"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {categories.map((cat) => (
                <SelectItem key={cat.id} value={String(cat.id)}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div>
        <label htmlFor="add-sys-desc" style={labelStyle}>
          Description
        </label>
        <Textarea
          id="add-sys-desc"
          name="description"
          rows={2}
          required
          value={form.description}
          onChange={handleFieldChange}
          placeholder="Brief summary of what this digital system does..."
        />
      </div>

      <div>
        <span style={labelStyle}>Icon</span>
        {icons.length === 0 ? (
          <p
            style={{
              margin: 0,
              padding: "8px 12px",
              borderRadius: "8px",
              fontSize: "12.5px",
              color: "var(--color-blue-soft, #587ca5)",
              backgroundColor: "#f8fafb",
              border: "1px solid rgba(31, 42, 69, 0.1)",
            }}
          >
            No icons available.
          </p>
        ) : (
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "8px",
              marginTop: "4px",
            }}
          >
            {icons.map((ic) => {
              const isSelected = String(form.icon_id) === String(ic.id);
              return (
                <button
                  key={ic.id}
                  type="button"
                  onClick={() =>
                    setForm((prev) => ({ ...prev, icon_id: String(ic.id) }))
                  }
                  aria-pressed={isSelected}
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "7px",
                    padding: "6px 10px",
                    borderRadius: "9px",
                    cursor: "pointer",
                    backgroundColor: isSelected
                      ? "rgba(31, 42, 69, 0.06)"
                      : "var(--color-bg, #ffffff)",
                    color: "var(--color-navy, #1f2a45)",
                    border: isSelected
                      ? "1.5px solid var(--color-navy, #1f2a45)"
                      : "1px solid rgba(31, 42, 69, 0.14)",
                  }}
                >
                  {renderIconCircle(ic, 14, 24)}
                  <span
                    style={{
                      fontSize: "12px",
                      fontWeight: isSelected ? 600 : 500,
                    }}
                  >
                    {ic.name || `Icon #${ic.id}`}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "12px",
        }}
      >
        <div>
          <label htmlFor="add-sys-url" style={labelStyle}>
            URL
          </label>
          <Input
            id="add-sys-url"
            name="url"
            type="url"
            required
            value={form.url}
            onChange={handleFieldChange}
            placeholder="https://..."
          />
        </div>

        <div>
          <label htmlFor="add-sys-order" style={labelStyle}>
            Sort Order
          </label>
          <Input
            id="add-sys-order"
            name="sort_order"
            type="number"
            min="0"
            value={form.sort_order}
            onChange={handleFieldChange}
          />
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: "10px",
          paddingTop: "10px",
          borderTop: "1px solid rgba(31, 42, 69, 0.08)",
        }}
      >
        <label
          style={{
            display: "inline-flex",
            alignItems: "center",
            gap: "8px",
            fontSize: "13px",
            fontWeight: 500,
            color: "var(--color-navy, #1f2a45)",
            cursor: "pointer",
          }}
        >
          <Checkbox
            checked={Boolean(form.is_active)}
            onCheckedChange={(checked) =>
              setForm((prev) => ({ ...prev, is_active: Boolean(checked) }))
            }
          />
          <span>Active on Gateway</span>
        </label>

        <Button
          type="submit"
          disabled={saving}
          style={{
            backgroundColor: "var(--color-navy, #1f2a45)",
            color: "var(--color-white, #ffffff)",
          }}
        >
          <Plus size={14} strokeWidth={2.2} style={{ marginRight: "4px" }} />
          <span>{saving ? "Saving..." : "Add System"}</span>
        </Button>
      </div>
    </form>
  );
}