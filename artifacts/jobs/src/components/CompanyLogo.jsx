import { useState } from "react";

const PALETTE = [
  "#4f46e5", "#7c3aed", "#0ea5e9", "#10b981",
  "#f59e0b", "#ef4444", "#ec4899", "#14b8a6",
];

function colorFor(name = "") {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) >>> 0;
  return PALETTE[hash % PALETTE.length];
}

export default function CompanyLogo({ src, name = "?", size = 48, rounded = true }) {
  const [failed, setFailed] = useState(false);
  const initial = (name.trim()[0] || "?").toUpperCase();
  const style = {
    width: size,
    height: size,
    borderRadius: rounded ? 10 : 0,
    objectFit: "contain",
    background: "#fff",
  };

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        width={size}
        height={size}
        className="border"
        style={style}
        onError={() => setFailed(true)}
      />
    );
  }

  return (
    <div
      className="d-flex align-items-center justify-content-center text-white fw-semibold"
      style={{
        ...style,
        background: colorFor(name),
        fontSize: Math.round(size * 0.42),
        border: "1px solid rgba(0,0,0,.05)",
      }}
      aria-label={name}
    >
      {initial}
    </div>
  );
}
