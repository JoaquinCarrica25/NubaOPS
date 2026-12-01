// ============================================================
// Nuba Ops — conversión fecha/hora <-> campos de formulario
// ============================================================

const pad = (n) => String(n).padStart(2, "0");

/** ISO -> { fecha: "2026-12-01", hora: "09:30" } en hora local */
export function aInputs(iso) {
  const d = iso ? new Date(iso) : new Date();
  return {
    fecha: `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`,
    hora: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

/** ("2026-11-28", "10:15") hora local -> ISO */
export function deInputs(fecha, hora) {
  return new Date(`${fecha}T${hora || "00:00"}`).toISOString();
}
