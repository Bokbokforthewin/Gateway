import * as Icons from "lucide-react";
import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const DEFAULT_COLOR = "#1f2a45";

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

function renderIconCircle(rawValue, bgColor = DEFAULT_COLOR, size = 16) {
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
        width: `${size + 12}px`,
        height: `${size + 12}px`,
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

export default function SavedIcons({
  icons = [],
  loading = false,
  onEdit,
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
        Loading icons...
      </p>
    );
  }

  if (icons.length === 0) {
    return (
      <p
        style={{
          margin: 0,
          paddingBlock: "8px",
          fontSize: "13px",
          color: "var(--color-blue-soft, #587ca5)",
        }}
      >
        No icons found.
      </p>
    );
  }

  return (
    <div style={{ width: "100%", overflowX: "auto" }}>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead style={{ width: "68px" }}>ID</TableHead>
            <TableHead style={{ width: "84px" }}>Preview</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Icon Key</TableHead>
            <TableHead>Color</TableHead>
            <TableHead style={{ width: "96px" }}>Systems</TableHead>
            <TableHead style={{ textAlign: "right" }}>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {icons.map((ic) => (
            <TableRow key={ic.id}>
              <TableCell style={{ fontWeight: 600 }}>{ic.id}</TableCell>
              <TableCell>
                {renderIconCircle(ic.icon_key, ic.color, 16) || "-"}
              </TableCell>
              <TableCell
                style={{ fontWeight: 700, color: "var(--color-navy, #1f2a45)" }}
              >
                {ic.name || "-"}
              </TableCell>
              <TableCell style={{ fontSize: "12.5px" }}>{ic.icon_key}</TableCell>
              <TableCell>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "12px",
                  }}
                >
                  <span
                    style={{
                      width: "12px",
                      height: "12px",
                      borderRadius: "999px",
                      backgroundColor: ic.color || DEFAULT_COLOR,
                      border: "1px solid rgba(31, 42, 69, 0.2)",
                      display: "inline-block",
                    }}
                  />
                  <span>{ic.color || "-"}</span>
                </span>
              </TableCell>
              <TableCell>
                <span
                  style={{
                    display: "inline-block",
                    padding: "2px 8px",
                    borderRadius: "999px",
                    fontSize: "11.5px",
                    fontWeight: 600,
                    backgroundColor: "rgba(88, 124, 165, 0.12)",
                    color: "var(--color-blue-soft, #587ca5)",
                  }}
                >
                  {ic.systems_count ?? 0}
                </span>
              </TableCell>
              <TableCell style={{ textAlign: "right", whiteSpace: "nowrap" }}>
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
                    onClick={() => onEdit(ic)}
                  >
                    <Pencil size={13} style={{ marginRight: "4px" }} />
                    <span>Edit</span>
                  </Button>
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={() => onDeleteRequest(ic)}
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