import { Link } from "react-router-dom";
import Logo from "./Logo.jsx";

const headerStyle = {
  backgroundColor: "var(--header, var(--brand-primary, #1F2A45))",
  color: "var(--header-foreground, #FFFFFF)",
  flex: "0 0 auto",
  position: "relative",
  zIndex: 50,
  width: "100%",
  boxSizing: "border-box",
};

const innerBarStyle = {
  display: "flex",
  alignItems: "center",
  justifyContent: "flex-start",
  minHeight: "76px",
  width: "100%",
  paddingInline: "20px",
  gap: "16px",
  boxSizing: "border-box",
};

const brandRowStyle = {
  display: "flex",
  flexDirection: "row",
  alignItems: "center",
  gap: "12px",
  minWidth: 0,
};

const dividerStyle = {
  width: "3px",
  height: "44px",
  backgroundColor: "#d1d5db",
  flexShrink: 0,
};

const brandTextStyle = {
  display: "flex",
  flexDirection: "column",
  lineHeight: 1.15,
  minWidth: 0,
};

const brandSubStyle = {
  fontSize: "13px",
  fontWeight: 700,
  color: "var(--header-foreground, #FFFFFF)",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

const brandNameStyle = {
  fontSize: "clamp(16px, 2vw, 24px)",
  fontWeight: 700,
  letterSpacing: "0.01em",
  color: "var(--header-foreground, #FFFFFF)",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

const brandSubbStyle = {
  fontSize: "11px",
  fontWeight: 400,
  fontStyle: "italic",
  color: "rgba(255, 255, 255, 0.62)",
  whiteSpace: "nowrap",
  overflow: "hidden",
  textOverflow: "ellipsis",
};

export default function Header() {
  return (
    <header style={headerStyle}>
      <div style={innerBarStyle}>
        <div style={brandRowStyle}>
          <Link to="/" aria-label="Board" style={brandRowStyle}>
          <Logo size={38} />
          <span style={dividerStyle} aria-hidden="true" />
          <span style={brandTextStyle}>
            <span style={brandSubStyle}>Department of Health</span>
            <span style={brandNameStyle}>NEGROS ISLAND REGION</span>
            <span style={brandSubbStyle}>Republic of the Philippines</span>
          </span>
          </Link>
        </div>
      </div>
    </header>
  );
}