import { Link } from "react-router-dom";

const footerStyle = {
  flex: "0 0 auto",
  position: "relative",
  zIndex: 50,
  borderTop: "1px solid var(--header-border, #34425F)",
  backgroundColor: "var(--footer, var(--brand-primary, #1F2A45))",
  width: "100%",
  boxSizing: "border-box",
};

const footerInnerStyle = {
  minHeight: "52px",
  width: "min(calc(100% - 48px), 1180px)",
  marginInline: "auto",
  display: "flex",
  alignItems: "center",
  justifyContent: "space-between",
  gap: "16px",
  fontSize: "11.5px",
  color: "var(--footer-foreground, var(--color-teal, #c0c7c9))",
  boxSizing: "border-box",
};

const strongStyle = {
  color: "var(--color-slate, #b9bec0)",
  fontWeight: 600,
};

const adminLinkStyle = {
  color: "inherit",
  textDecoration: "none",
  fontWeight: 600,
};

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer style={footerStyle}>
      <div style={footerInnerStyle}>
        <span>
          © {year} <strong style={strongStyle}>DOH NIR CHD</strong>
        </span>
        <span>
          Information and Communications Technology Unit - MSD
        </span>
      </div>
    </footer>
  );
}