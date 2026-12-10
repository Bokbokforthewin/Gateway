import { useEffect, useState } from "react";
import * as Icons from "lucide-react";
import {
  Boxes,
  MoreVertical,
  Pencil,
  Power,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const DEFAULT_ICON_BG = "#1f2a45";
const MOBILE_BREAKPOINT_PX = 768;

function useIsMobile(breakpoint = MOBILE_BREAKPOINT_PX) {
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth < breakpoint : false
  );

  useEffect(() => {
    if (typeof window === "undefined") return undefined;
    const handleResize = () => {
      setIsMobile(window.innerWidth < breakpoint);
    };
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [breakpoint]);

  return isMobile;
}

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
        className="inline-flex items-center justify-center"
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
      className="inline-flex shrink-0 items-center justify-center rounded-full"
      style={{
        width: `${circlePx}px`,
        height: `${circlePx}px`,
        backgroundColor: bg,
        color: fg,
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
  const isMobile = useIsMobile();
  const [openMenuId, setOpenMenuId] = useState(null);

  if (loading) {
    return (
      <p className="py-2 text-[13px] text-[var(--color-blue-soft,#587ca5)]">
        Loading systems...
      </p>
    );
  }

  if (systems.length === 0) {
    return (
      <p className="py-2 text-[13px] text-[var(--color-blue-soft,#587ca5)]">
        No systems in database yet.
      </p>
    );
  }

  const renderMobileMenu = (sys) => (
    <Popover
      open={openMenuId === sys.id}
      onOpenChange={(isOpen) => setOpenMenuId(isOpen ? sys.id : null)}
    >
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          size="icon"
          aria-label={`Actions for ${sys.name}`}
          className="h-8 w-8 shrink-0"
        >
          <MoreVertical className="h-[15px] w-[15px]" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        className="flex w-[156px] flex-col gap-1 bg-[var(--color-bg,#ffffff)] p-1.5"
      >
        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 py-[7px] text-left text-[12.5px] font-medium text-[var(--color-navy,#1f2a45)] hover:bg-muted/60"
          onClick={() => {
            setOpenMenuId(null);
            onEdit(sys);
          }}
        >
          <Pencil className="h-[13px] w-[13px] shrink-0" />
          <span className="truncate">Edit</span>
        </button>

        {onToggleActive && (
          <button
            type="button"
            className="flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 py-[7px] text-left text-[12.5px] font-medium text-[var(--color-navy,#1f2a45)] hover:bg-muted/60"
            onClick={() => {
              setOpenMenuId(null);
              onToggleActive(sys);
            }}
          >
            <Power className="h-[13px] w-[13px] shrink-0" />
            <span className="truncate">
              {sys.is_active ? "Deactivate" : "Activate"}
            </span>
          </button>
        )}

        <button
          type="button"
          className="flex w-full cursor-pointer items-center gap-2 rounded-[7px] px-2.5 py-[7px] text-left text-[12.5px] font-medium text-[var(--color-red,#ad0f0a)] hover:bg-muted/60"
          onClick={() => {
            setOpenMenuId(null);
            onDeleteRequest(sys);
          }}
        >
          <Trash2 className="h-[13px] w-[13px] shrink-0" />
          <span className="truncate">Delete</span>
        </button>
      </PopoverContent>
    </Popover>
  );

  if (isMobile) {
    return (
      <div className="flex flex-col gap-2.5">
        {systems.map((sys) => {
          const categoryLabel = sys.category?.name ?? sys.category_id;

          return (
            <div
              key={sys.id}
              className="flex flex-col gap-2 rounded-[10px] border border-[rgba(31,42,69,0.12)] bg-[var(--color-bg,#ffffff)] p-3"
            >
              <div className="flex items-start justify-between gap-2.5 min-w-0">
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  {renderIconCircle(sys.icon, 15, 30)}
                  <div className="min-w-0 flex-1">
                    <div
                      className="truncate text-sm font-bold text-[var(--color-navy,#1f2a45)]"
                      title={`#${sys.sort_order} · ${sys.name}`}
                    >
                      #{sys.sort_order} · {sys.name}
                    </div>
                    <div
                      className="truncate text-[11.5px] font-semibold text-[var(--color-blue-soft,#587ca5)]"
                      title={String(categoryLabel ?? "")}
                    >
                      {categoryLabel}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1.5">
                  <span
                    className={`inline-block max-w-[84px] truncate rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                      sys.is_active
                        ? "bg-[var(--color-bg-soft,#e6f6d8)] text-[var(--color-navy,#1f2a45)]"
                        : "bg-[rgba(185,190,192,0.25)] text-[var(--color-ink,#333333)]"
                    }`}
                  >
                    {sys.is_active ? "Active" : "Inactive"}
                  </span>
                  {renderMobileMenu(sys)}
                </div>
              </div>

              {sys.description && (
                <p
                  className="truncate text-[12.5px] leading-[1.45] text-[var(--color-ink,#333333)]/85"
                  title={sys.description}
                >
                  {sys.description}
                </p>
              )}

              <a
                href={sys.url}
                target="_blank"
                rel="noopener noreferrer"
                className="truncate text-xs text-[var(--color-blue-strong,#0b4baa)] underline"
                title={sys.url}
              >
                {sys.url}
              </a>
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto">
      <Table className="w-full table-fixed">
        <TableHeader>
          <TableRow>
            <TableHead className="w-[72px] truncate">Order</TableHead>
            <TableHead className="w-[24%] truncate">System</TableHead>
            <TableHead className="w-[15%] truncate">Category</TableHead>
            <TableHead className="w-[15%] truncate">Icon</TableHead>
            <TableHead className="w-[18%] truncate">URL</TableHead>
            <TableHead className="w-[10%] truncate">Status</TableHead>
            <TableHead className="w-[18%] truncate text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {systems.map((sys) => {
            const categoryLabel = sys.category?.name ?? sys.category_id;
            const iconLabel = sys.icon?.name || `Icon #${sys.icon_id}`;

            return (
              <TableRow key={sys.id}>
                <TableCell
                  className="truncate align-top font-semibold"
                  title={String(sys.sort_order ?? "")}
                >
                  {sys.sort_order}
                </TableCell>
                <TableCell className="min-w-0 align-top">
                  <div
                    className="truncate font-bold text-[var(--color-navy,#1f2a45)]"
                    title={sys.name}
                  >
                    {sys.name}
                  </div>
                  <div
                    className="mt-0.5 truncate text-xs text-[var(--color-ink,#333333)]/80"
                    title={sys.description || ""}
                  >
                    {sys.description}
                  </div>
                </TableCell>
                <TableCell
                  className="min-w-0 truncate align-top"
                  title={String(categoryLabel ?? "")}
                >
                  <span className="truncate text-[11.5px] font-semibold text-[var(--color-blue-soft,#587ca5)]">
                    {categoryLabel}
                  </span>
                </TableCell>
                <TableCell className="min-w-0 align-top">
                  <div className="flex min-w-0 items-center gap-1.5">
                    {renderIconCircle(sys.icon, 15, 28)}
                    <span className="truncate text-xs" title={iconLabel}>
                      {iconLabel}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="min-w-0 truncate align-top text-xs">
                  <a
                    href={sys.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block truncate text-[var(--color-blue-strong,#0b4baa)] underline"
                    title={sys.url}
                  >
                    {sys.url}
                  </a>
                </TableCell>
                <TableCell className="min-w-0 truncate align-top">
                  <span
                    className={`inline-block max-w-full truncate rounded-full px-2 py-0.5 text-[11.5px] font-semibold ${
                      sys.is_active
                        ? "bg-[var(--color-bg-soft,#e6f6d8)] text-[var(--color-navy,#1f2a45)]"
                        : "bg-[rgba(185,190,192,0.25)] text-[var(--color-ink,#333333)]"
                    }`}
                    title={sys.is_active ? "Active" : "Inactive"}
                  >
                    {sys.is_active ? "Active" : "Inactive"}
                  </span>
                </TableCell>
                <TableCell className="align-top text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onEdit(sys)}
                    >
                      <Pencil className="mr-1 h-[13px] w-[13px]" />
                      <span>Edit</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => onToggleActive(sys)}
                    >
                      <Power className="mr-1 h-[13px] w-[13px]" />
                      <span>{sys.is_active ? "Deactivate" : "Activate"}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => onDeleteRequest(sys)}
                    >
                      <Trash2 className="mr-1 h-[13px] w-[13px]" />
                      <span>Delete</span>
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </div>
  );
}