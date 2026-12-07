// Abstract, restrained logomark: a ring standing in for the region,
// a center cross for the Department of Health, and a single gold
// node marking Negros Island Region's seat within it. Not a
// reproduction of any official seal — a minimal, original wordmark
// companion suitable for a digital product.
const brandContainerStyle = {
  display: "inline-flex",
  flexDirection: "row",
  alignItems: "center",
  gap: "12px",
  flexShrink: 0,
};

const markImageStyle = {
  display: "block",
  objectFit: "contain",
  flexShrink: 0,
  filter: "drop-shadow(0 0 4px rgba(226, 224, 224, 0.5))",
};

export default function Logo({ size = 40 }) {
  return (
    <div style={brandContainerStyle}>
      <img
        src="/assets/DOH_Logo.png"
        alt="DOH NIR CHD Logo"
        width={size}
        height={size}
        style={markImageStyle}
      />

      <img
        src="/assets/Bagong_PilipinasTransparent.png"
        alt="Bagong Pilipinas Logo"
        width={size}
        height={size}
        style={markImageStyle}
      />
    </div>
  );
}