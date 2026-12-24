import type { CSSProperties } from "react";

/** Small shared inline styles (Tailwind is not configured yet). */
const btn: CSSProperties = { padding: "6px 12px", border: "1px solid #bbb", borderRadius: 6, background: "#fff", cursor: "pointer" };
const badge: CSSProperties = { fontSize: 12, padding: "2px 8px", borderRadius: 10, marginLeft: 6 };

export const s: Record<string, CSSProperties> = {
  page: { padding: 24, fontFamily: "system-ui, sans-serif", maxWidth: 1150, margin: "0 auto" },
  grid: { display: "grid", gridTemplateColumns: "1fr 1.4fr", gap: 24, alignItems: "start" },
  card: { border: "1px solid #ddd", borderRadius: 8, padding: 16, marginBottom: 12 },
  input: { padding: 8, border: "1px solid #bbb", borderRadius: 6, width: "100%", boxSizing: "border-box", marginBottom: 8 },
  btn,
  btnPrimary: { ...btn, background: "#1f4fd8", color: "#fff", border: "1px solid #1f4fd8" },
  btnDanger: { ...btn, color: "#b00020", border: "1px solid #b00020" },
  badgeGreen: { ...badge, background: "#dff5e1", color: "#1b6b2a" },
  badgeGrey: { ...badge, background: "#eee", color: "#555" },
  badgeBlue: { ...badge, background: "#e0e9ff", color: "#1f4fd8" },
  badgeAmber: { ...badge, background: "#fff1d6", color: "#8a5a00" },
  list: { maxHeight: 340, overflowY: "auto", border: "1px solid #eee", borderRadius: 6 },
  item: { display: "flex", alignItems: "center", gap: 8, padding: "6px 10px", borderBottom: "1px solid #f2f2f2", flexWrap: "wrap" },
  row: { display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" },
  error: { background: "#fde8e8", color: "#b00020", padding: 8, borderRadius: 6, marginBottom: 8 },
  ok: { background: "#e6f6e8", color: "#1b6b2a", padding: 8, borderRadius: 6, marginBottom: 8 },
  muted: { color: "#666", fontSize: 13 },
};