// ============================================================
// Nuba Ops — Botón flotante del reloj (solo administrador)
// ============================================================

import { useState, useSyncExternalStore } from "react";
import { Clock } from "lucide-react";
import { useSession } from "../context/SessionContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { ahora, ahoraISO, fijarReloj, getOffset, quitarReloj, subscribeReloj } from "../lib/reloj.js";
import { aInputs, deInputs } from "../lib/fechas.js";
import { Button, Field, Sheet, cx } from "./ui.jsx";

export default function RelojAdmin() {
  const { esAdmin } = useSession();
  const { toast } = useToast();
  const offset = useSyncExternalStore(subscribeReloj, getOffset);
  const [abierto, setAbierto] = useState(false);
  const [fecha, setFecha] = useState("");
  const [hora, setHora] = useState("");

  if (!esAdmin) return null;

  const activo = offset !== 0;

  const abrir = () => {
    const i = aInputs(ahoraISO());
    setFecha(i.fecha);
    setHora(i.hora);
    setAbierto(true);
  };

  const aplicar = () => {
    if (!fecha) {
      toast("Pon una fecha", "error");
      return;
    }
    fijarReloj(deInputs(fecha, hora));
    toast("Reloj ajustado", "ok");
    setAbierto(false);
  };

  const volver = () => {
    quitarReloj();
    toast("Vuelves a la fecha real", "ok");
    setAbierto(false);
  };

  const etiqueta = ahora().toLocaleString("es-ES", {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <>
      <button
        onClick={abrir}
        aria-label="Reloj del administrador"
        className={cx(
          "fixed bottom-20 right-3 z-[55] flex h-11 items-center gap-1.5 rounded-full shadow-float transition active:scale-95 md:bottom-5 md:right-5",
          activo ? "bg-warn px-3.5 text-white" : "w-11 justify-center bg-surface text-ink-3 ring-1 ring-line"
        )}
      >
        <Clock size={17} />
        {activo && <span className="text-[12px] font-bold tabular-nums">{etiqueta}</span>}
      </button>

      <Sheet open={abierto} onClose={() => setAbierto(false)} title="Reloj del administrador">
        <div className="space-y-4">
          <p className="text-[12.5px] leading-relaxed text-ink-2">
            Elige la fecha y hora en la que quieres "estar". Todo lo que registres mientras tanto
            (comprobaciones, revisiones, incidencias) quedará con esa fecha. El reloj sigue
            avanzando desde ahí. Se quita al cerrar sesión o la pestaña.
          </p>
          <div className="grid grid-cols-2 gap-3">
            <Field label="Fecha">
              <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="field-input" />
            </Field>
            <Field label="Hora">
              <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="field-input" />
            </Field>
          </div>
          <div className="flex gap-2 pt-1">
            <Button className="flex-1" onClick={aplicar}>
              Aplicar
            </Button>
            {activo && (
              <Button variant="outline" onClick={volver}>
                Volver a la fecha real
              </Button>
            )}
          </div>
        </div>
      </Sheet>
    </>
  );
}
