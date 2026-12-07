const headStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  width: "100%",
  flexShrink: 0,
  marginBottom: "20px",
  paddingInline: "16px",
  textAlign: "center",
  boxSizing: "border-box",
};

const eyebrowStyle = {
  position: "relative",
  zIndex: 3,
  margin: "0.2em 0 -0.14em",
  color: "var(--color-blue-soft, #587ca5)",
  fontSize: "clamp(20px, 5vw, 72px)",
  fontWeight: 800,
  lineHeight: 0.9,
  letterSpacing: "0.02em",
  textTransform: "uppercase",
  whiteSpace: "nowrap",
  filter: "drop-shadow(0 4px 4px rgb(0 0 0 / 0.35))",
};

const titleStyle = {
  position: "relative",
  zIndex: 1,
  margin: "-0.12em 0 0",
  display: "inline-block",
  color: "transparent",
  fontSize: "clamp(34px, 11.5vw, 140px)",
  fontWeight: 800,
  lineHeight: 0.9,
  letterSpacing: "clamp(10px, 4vw, 50px)",
  whiteSpace: "nowrap",
  backgroundImage:
    "linear-gradient(180deg, var(--brand-primary, #1F2A45) 0%, var(--brand-canvas, #ffffff) 92%)",
  backgroundClip: "text",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent",
};

export default function Name({
  eyebrow = "ALL ACCESS",
  title = "GATEWAY",
}) {
  return (
    <div style={headStyle}>
      <p style={eyebrowStyle}>{eyebrow}</p>
      <h1 style={titleStyle}>{title}</h1>
    </div>
  );
}