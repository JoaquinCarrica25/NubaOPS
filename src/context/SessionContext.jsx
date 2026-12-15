// ============================================================
// Nuba Ops — Sesión (¿quién eres?)
// ============================================================

import { createContext, useContext, useState } from "react";
import { RESPONSABLES } from "../lib/seed.js";
import { quitarReloj } from "../lib/reloj.js";

// ---- CONTRASEÑA DEL ADMIN: cámbiala aquí ---------------------
export const ADMIN_NAME = "Joaquín";
export const ADMIN_PASSWORD = "NubaAdmin2026!";
// --------------------------------------------------------------

const KEY = "nuba-ops:perfil";
const KEY_ADMIN = "nuba-ops:admin";
const SessionCtx = createContext(null);

function leerPerfil() {
  try {
    const p = localStorage.getItem(KEY);
    // El admin solo es válido si se validó la contraseña en esta pestaña/sesión
    if (p === ADMIN_NAME && sessionStorage.getItem(KEY_ADMIN) !== "1") return null;
    return p;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }) {
  const [perfil, setPerfilState] = useState(leerPerfil);

  // Perfiles normales. El admin entra solo con entrarAdmin().
  const setPerfil = (nombre) => {
    if (nombre === ADMIN_NAME) return false;
    setPerfilState(nombre);
    try {
      localStorage.setItem(KEY, nombre);
    } catch {
      /* modo privado */
    }
    return true;
  };

  const entrarAdmin = (password) => {
    if (password !== ADMIN_PASSWORD) return false;
    try {
      sessionStorage.setItem(KEY_ADMIN, "1");
      localStorage.setItem(KEY, ADMIN_NAME);
    } catch {
      /* modo privado */
    }
    setPerfilState(ADMIN_NAME);
    return true;
  };

  const salir = () => {
    quitarReloj();
    setPerfilState(null);
    try {
      localStorage.removeItem(KEY);
      sessionStorage.removeItem(KEY_ADMIN);
    } catch {
      /* modo privado */
    }
  };

  const esAdmin = perfil === ADMIN_NAME;

  return (
    <SessionCtx.Provider
      value={{ perfil, setPerfil, entrarAdmin, salir, esAdmin, perfiles: RESPONSABLES }}
    >
      {children}
    </SessionCtx.Provider>
  );
}

export const useSession = () => useContext(SessionCtx);
