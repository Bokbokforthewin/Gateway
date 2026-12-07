import { useState } from "react";
import * as Icons from "lucide-react";
import { Boxes } from "lucide-react";

const DEFAULT_BG = "#1f2a45";

function getContrastTextColor(hexColor) {
  if (!hexColor || typeof hexColor !== "string") return "#ffffff";
  let clean = hexColor.trim().replace(/^#/, "");
  if (clean.length === 3) {
    clean = clean.split("").map((c) => c + c).join("");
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

function resolveLucideIcon(rawValue) {
  if (!rawValue || typeof rawValue !== "string") return Boxes;
  if (Icons[rawValue]) return Icons[rawValue];

  const normalized = rawValue
    .trim()
    .replace(/[^a-zA-Z0-9]+(.)/g, (_, chr) => chr.toUpperCase())
    .replace(/^(.)/, (_, chr) => chr.toUpperCase());

  return Icons[normalized] || Boxes;
}

const baseCardStyle = {
  display: "flex",
  flexDirection: "column",
  justifyContent: "flex-start",
  backgroundColor: "var(--color-bg, #ffffff)",
  borderWidth: "2px",
  borderStyle: "solid",
  borderColor: "var(--color-white, #ffffff)",
  borderRadius: "var(--radius-md, 20px)",
  padding: "18px",
  textAlign: "left",
  position: "relative",
  boxShadow: "var(--shadow-card, -2px 5px 5px rgba(31, 42, 69, 0.25))",
  transition: "transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease",
  width: "100%",
  height: "100%",
  boxSizing: "border-box",
  outline: "none",
  textDecoration: "none",
};

const cardHoverStyle = {
  transform: "translateY(-3px)",
  boxShadow: "var(--shadow-card-hover, 0 2px 5px rgba(255, 255, 255, 0.12))",
  borderColor: "var(--color-white, #ffffff)",
};

const cardTopStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  marginBottom: "14px",
};

const cardIconBaseStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "36px",
  height: "36px",
  borderRadius: "100%",
  flexShrink: 0,
};

const cardCategoryStyle = {
  fontSize: "11.5px",
  fontWeight: 600,
  textTransform: "uppercase",
  letterSpacing: "0.08em",
  color: "var(--color-blue-soft, #587ca5)",
};

const cardBodyStyle = {
  display: "flex",
  flexDirection: "column",
  gap: "6px",
  flex: 1,
};

const cardAcronymStyle = {
  fontSize: "12px",
  fontWeight: 700,
  color: "var(--color-slate, #b9bec0)",
  letterSpacing: "0.05em",
  textTransform: "uppercase",
};

const cardNameStyle = {
  margin: 0,
  fontSize: "18px",
  fontWeight: 700,
  color: "var(--color-navy, #1f2a45)",
  lineHeight: 1.3,
};

const cardDividerStyle = {
  height: "1px",
  backgroundColor: "rgba(234, 236, 241, 0.8)",
  margin: "4px -17px",
  width: "calc(100% + 34px)",
};

const cardDescStyle = {
  margin: 0,
  fontSize: "13.5px",
  color: "var(--color-ink, #333333)",
  lineHeight: 1.5,
  display: "-webkit-box",
  WebkitLineClamp: 3,
  WebkitBoxOrient: "vertical",
  overflow: "hidden",
};

export default function SystemCard({ system, onClick }) {
  const [hovered, setHovered] = useState(false);

  const categoryName =
    typeof system?.category === "string"
      ? system.category
      : system?.category?.name ?? "";

  const iconObj =
    typeof system?.icon === "object" && system?.icon !== null
      ? system.icon
      : null;

  const iconRaw =
    iconObj?.icon_key ??
    iconObj?.svg_desc ??
    (typeof system?.icon === "string" ? system.icon : "");
  const trimmedIcon = typeof iconRaw === "string" ? iconRaw.trim() : "";
  const isInlineSvg = trimmedIcon.startsWith("<svg");
  const IconComponent = resolveLucideIcon(trimmedIcon);

  const circleBg = iconObj?.color || DEFAULT_BG;
  const circleFg = getContrastTextColor(circleBg);

  const combinedCardStyle = {
    ...baseCardStyle,
    ...(onClick ? { cursor: "pointer" } : {}),
    ...(hovered ? cardHoverStyle : {}),
  };

  const hoverHandlers = {
    onMouseEnter: () => setHovered(true),
    onMouseLeave: () => setHovered(false),
  };

  const content = (
    <>
      <div style={cardTopStyle}>
        <span
          style={{
            ...cardIconBaseStyle,
            backgroundColor: circleBg,
            color: circleFg,
          }}
        >
          {isInlineSvg ? (
            <span dangerouslySetInnerHTML={{ __html: trimmedIcon }} />
          ) : (
            <IconComponent size={18} strokeWidth={2} />
          )}
        </span>
        {categoryName && (
          <span style={cardCategoryStyle}>{categoryName}</span>
        )}
      </div>

      <div style={cardBodyStyle}>
        {system?.acronym && (
          <div style={cardAcronymStyle}>{system.acronym}</div>
        )}
        <div style={cardDividerStyle} aria-hidden="true" />
        <h3 style={cardNameStyle}>{system?.name}</h3>
        <p style={cardDescStyle}>{system?.description}</p>
      </div>
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        style={combinedCardStyle}
        onClick={onClick}
        {...hoverHandlers}
      >
        {content}
      </button>
    );
  }

  return (
    <a
      style={combinedCardStyle}
      href={system?.url}
      target="_blank"
      rel="noopener noreferrer"
      {...hoverHandlers}
    >
      {content}
    </a>
  );
}