import * as Icons from "lucide-react";
import { Boxes, ArrowUpRight } from "lucide-react";

/**
 * SystemCard
 *
 * Each system carries its own identity colour (system.icon.color from the API)
 * in a header band. Everything below the band is quiet and uses only the tokens
 * from index.css (bg-card, border-border, text-muted-foreground, rounded-xl...),
 * so light/dark themes and future re-brands follow automatically.
 *
 * The one dynamic value is the system colour. It is set once as the CSS
 * variable --sys on the root element and reused everywhere inside.
 */

const FALLBACK_COLOR = "#1F2A45"; // same as --brand-primary

function getContrastTextColor(hexColor) {
  if (!hexColor || typeof hexColor !== "string") return "#ffffff";
  let clean = hexColor.trim().replace(/^#/, "");
  if (clean.length === 3) clean = clean.split("").map((c) => c + c).join("");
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

function resolveLucideIcon(rawValue) {
  if (!rawValue || typeof rawValue !== "string") return Boxes;
  if (Icons[rawValue]) return Icons[rawValue];

  const normalized = rawValue
    .trim()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^(.)/, (_, chr) => chr.toUpperCase());

  return Icons[normalized] || Boxes;
}

function getHostname(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "";
  }
}

export default function SystemCard({ system, onClick }) {
  const categoryName =
    typeof system?.category === "string"
      ? system.category
      : system?.category?.name ?? "";

  const iconObj =
    typeof system?.icon === "object" && system?.icon !== null ? system.icon : null;

  const iconRaw =
    iconObj?.icon_key ??
    iconObj?.svg_desc ??
    (typeof system?.icon === "string" ? system.icon : "");
  const trimmedIcon = typeof iconRaw === "string" ? iconRaw.trim() : "";
  const isInlineSvg = trimmedIcon.startsWith("<svg");
  const IconComponent = resolveLucideIcon(trimmedIcon);

  const sys = iconObj?.color || FALLBACK_COLOR;
  const fg = getContrastTextColor(sys);

  const hostname = onClick ? "" : getHostname(system?.url);

  // --sys / --sys-fg are read by the inline styles below and the hover border.
  const rootStyle = { "--sys": sys, "--sys-fg": fg };

  const rootClass = [
    "group relative flex h-full w-full flex-col overflow-hidden text-left no-underline",
    "rounded-xl border border-border bg-card text-card-foreground shadow-sm",
    "transition-[transform,box-shadow,border-color] duration-200 ease-out",
    "hover:-translate-y-0.5 hover:shadow-lg",
    "hover:border-[color-mix(in_oklab,var(--sys)_55%,var(--border))]",
    "outline-none focus-visible:ring-2 focus-visible:ring-ring",
    "focus-visible:ring-offset-2 focus-visible:ring-offset-background",
    "motion-reduce:transition-none motion-reduce:hover:translate-y-0",
  ].join(" ");

  const content = (
    <>
      {/* ---- Identity band: the one bold element ---------------------------- */}
      <div
        className="relative flex h-28 flex-col justify-between overflow-hidden p-4"
        style={{
          color: "var(--sys-fg)",
          backgroundImage:
            "linear-gradient(135deg, var(--sys), color-mix(in oklab, var(--sys) 80%, black))",
        }}
      >
        {/* Oversized watermark icon, cropped by the band edge */}
        {!isInlineSvg && (
          <IconComponent
            aria-hidden="true"
            strokeWidth={1.25}
            className="pointer-events-none absolute -right-5 -bottom-8 size-32 opacity-[0.14] transition-transform duration-300 ease-out group-hover:-rotate-6 group-hover:scale-110 motion-reduce:transition-none"
          />
        )}

        <div className="relative flex items-start justify-between gap-3">
          <span
            className="flex size-10 shrink-0 items-center justify-center rounded-lg"
            style={{
              backgroundColor: "color-mix(in oklab, var(--sys-fg) 18%, transparent)",
            }}
          >
            {isInlineSvg ? (
              <span
                className="flex size-5 items-center justify-center [&>svg]:size-full"
                dangerouslySetInnerHTML={{ __html: trimmedIcon }}
              />
            ) : (
              <IconComponent size={20} strokeWidth={2} />
            )}
          </span>

          {categoryName && (
            <span
              className="max-w-[60%] truncate rounded-full px-2.5 py-1 text-xs font-semibold"
              style={{
                backgroundColor: "color-mix(in oklab, var(--sys-fg) 16%, transparent)",
              }}
            >
              {categoryName}
            </span>
          )}
        </div>

        {system?.acronym && (
          <div className="relative text-2xl font-extrabold leading-none tracking-tight">
            {system.acronym}
          </div>
        )}
      </div>

      {/* ---- Body: quiet, token-driven -------------------------------------- */}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <h3 className="m-0 border-b border-border pb-2 text-lg font-bold leading-snug text-foreground">
          {system?.name}
        </h3>
        <p className="m-0 line-clamp-3 text-sm leading-relaxed text-muted-foreground">
          {system?.description}
        </p>
      </div>
    </>
  );

  if (onClick) {
    return (
      <button type="button" className={rootClass} style={rootStyle} onClick={onClick}>
        {content}
      </button>
    );
  }

  return (
    <a
      className={rootClass}
      style={rootStyle}
      href={system?.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {content}
    </a>
  );
}