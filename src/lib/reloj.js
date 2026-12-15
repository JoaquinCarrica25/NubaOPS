// ============================================================
// Nuba Ops — Reloj del administrador
// ============================================================
// Permite al admin trabajar "como si" fuera otra fecha/hora.
// Solo vive en la pestaña actual (sessionStorage) y solo funciona
// con la sesión de admin validada. Los demás perfiles siempre
// usan la hora real.
// ============================================================

const KEY = "nuba-ops:reloj";
const KEY_ADMIN = "nuba-ops:admin";
const listeners = new Set();

function emitir() {
  listeners.forEach((l) => l());
}

/** Diferencia en ms entre la hora simulada y la real (0 = sin simular). */
export function getOffset() {
  try {
    if (sessionStorage.getItem(KEY_ADMIN) !== "1") return 0;
    return Number(sessionStorage.getItem(KEY)) || 0;
  } catch {
    return 0;
  }
}

export const ahora = () => new Date(Date.now() + getOffset());
export const ahoraISO = () => ahora().toISOString();
export const relojActivo = () => getOffset() !== 0;

/** Fija "ahora" a una fecha/hora concreta (ISO). El reloj sigue avanzando desde ahí. */
export function fijarReloj(iso) {
  const objetivo = new Date(iso).getTime();
  if (Number.isNaN(objetivo)) return;
  try {
    sessionStorage.setItem(KEY, String(objetivo - Date.now()));
  } catch {
    /* modo privado */
  }
  emitir();
}

export function quitarReloj() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    /* modo privado */
  }
  emitir();
}

export function subscribeReloj(cb) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}
