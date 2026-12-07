import * as Icons from "lucide-react";
import { Boxes, Pencil, Power, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const DEFAULT_ICON_BG = "#1f2a45";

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

function renderIconSymbol(icon, size = 15) {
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

function renderIconCircle(icon, size = 15, circlePx = 28) {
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

export default function ExistingSystem({
  systems = [],
  loading = false,
  onEdit,
  onToggleActive,
  onDeleteRequest,
}) {
  if (loading) {
    return (
      <p
        style={{
          margin: 0,
          paddingBlock: "8px",
          fontSize: "13px",
          color: "var(--color-blue-soft, #587ca5)",
        }}
      >
        Loading systems...
      </p>
    );
  }

  if (systems.length === 0) {
    return (
      <p
        style={{
          margin: 0,
          paddingBlock: "8px",
          fontSize: "13px",
          color: "var(--color-blue-soft, #587ca5)",
        }}
      >
        No systems in database yet.
      </p>
    );
  }

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: "64px" }}>Order</TableHead>
            <TableHead>System</TableHead>
            <TableHead>Category</TableHead>
            <TableHead>Icon</TableHead>
            <TableHead>URL</TableHead>
            <TableHead>Status</TableHead>
            <TableHead style={{ textAlign: "right" }}>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {systems.map((sys) => (
            <TableRow key={sys.id}>
              <TableCell style={{ verticalAlign: "top", fontWeight: 600 }}>
                {sys.sort_order}
              </TableCell>
              <TableCell style={{ verticalAlign: "top", maxWidth: "260px" }}>
                <div
                  style={{
                    fontWeight: 700,
                    color: "var(--color-navy, #1f2a45)",
                  }}
                >
                  {sys.name}
                </div>
                <div
                  style={{
                    fontSize: "12px",
                    color: "var(--color-ink, #333333)",
                    opacity: 0.8,
                    marginTop: "2px",
                  }}
                >
                  {sys.description}
                </div>
              </TableCell>
              <TableCell style={{ verticalAlign: "top" }}>
                <span
                  style={{
                    fontSize: "11.5px",
                    fontWeight: 600,
                    color: "var(--color-blue-soft, #587ca5)",
                  }}
                >
                  {sys.category?.name ?? sys.category_id}
                </span>
              </TableCell>
              <TableCell style={{ verticalAlign: "top" }}>
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  {renderIconCircle(sys.icon, 15, 28)}
                  <span style={{ fontSize: "12px" }}>
                    {sys.icon?.name || `Icon #${sys.icon_id}`}
                  </span>
                </div>
              </TableCell>
              <TableCell
                style={{
                  verticalAlign: "top",
                  maxWidth: "200px",
                  wordBreak: "break-all",
                  fontSize: "12px",
                }}
              >
                <a
                  href={sys.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{
                    color: "var(--color-blue-strong, #0b4baa)",
                    textDecoration: "underline",
                  }}
                >
                  {sys.url}
                </a>
              </TableCell>
              <TableCell style={{ verticalAlign: "top" }}>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 8px",
                    borderRadius: "999px",
                    fontSize: "11.5px",
                    fontWeight: 600,
                    backgroundColor: sys.is_active
                      ? "var(--color-bg-soft, #e6f6d8)"
                      : "rgba(185, 190, 192, 0.25)",
                    color: sys.is_active
                      ? "var(--color-navy, #1f2a45)"
                      : "var(--color-ink, #333333)",
                  }}
                >
                  {sys.is_active ? "Active" : "Inactive"}
                </span>
              </TableCell>
              <TableCell
                style={{
                  verticalAlign: "top",
                  textAlign: "right",
                  whiteSpace: "nowrap",
                }}
              >
                <div
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                  }}
                >
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onEdit(sys)}
                  >
                    <Pencil size={13} style={{ marginRight: "4px" }} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => onToggleActive(sys)}
                  >
                    <Power size={13} style={{ marginRight: "4px" }} />
                    <span>{sys.is_active ? "Deactivate" : "Activate"}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => onDeleteRequest(sys)}
                  >
                    <Trash2 size={13} style={{ marginRight: "4px" }} />
                    <span>Delete</span>
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}