// ============================================================
// Nuba Ops — Edición múltiple de comprobaciones (solo admin)
// ============================================================

import { useState } from "react";
import { useSession } from "../context/SessionContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { editarVariasVerificaciones } from "../lib/api.js";
import { ahoraISO } from "../lib/reloj.js";
import { aInputs } from "../lib/fechas.js";
import { Button, Field, Sheet } from "./ui.jsx";

function Formulario({ ids, onClose, onHecho }) {
  const { perfiles } = useSession();
  const { toast } = useToast();
  const [inicial] = useState(() => aInputs(ahoraISO()));
  const [fecha, setFecha] = useState(inicial.fecha);
  const [hora, setHora] = useState(inicial.hora);
  const [soloDia, setSoloDia] = useState(false);
  const [responsable, setResponsable] = useState("");

  const guardar = () => {
    if (!fecha) {
      toast("Pon una fecha", "error");
      return;
    }
    editarVariasVerificaciones(ids, { fecha, hora, soloDia, responsable });
    toast(`${ids.length} comprobaciones actualizadas`, "ok");
    onHecho();
    onClose();
  };

  return (
    <div className="space-y-4">
      <p className="rounded-xl bg-canvas px-3 py-2.5 text-[12.5px] text-ink-2">
        Vas a cambiar <strong>{ids.length}</strong> comprobaciones a la vez.
      </p>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Nueva fecha">
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="field-input" />
        </Field>
        <Field label="Hora">
          <input
            type="time"
            value={hora}
            disabled={soloDia}
            onChange={(e) => setHora(e.target.value)}
            className="field-input disabled:opacity-50"
          />
        </Field>
      </div>

      <label className="flex items-center gap-2.5 text-[13.5px] font-medium text-ink">
        <input
          type="checkbox"
          checked={soloDia}
          onChange={(e) => setSoloDia(e.target.checked)}
          className="h-4 w-4 rounded border-line"
        />
        Cambiar solo el día (mantener la hora de cada una)
      </label>

      <Field label="Quién lo hizo">
        <select value={responsable} onChange={(e) => setResponsable(e.target.value)} className="field-input">
          <option value="">— No cambiar —</option>
          {perfiles.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </Field>

      <div className="flex gap-2 pt-1">
        <Button className="flex-1" onClick={guardar}>
          Guardar cambios
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

export default function EditarVarias({ ids, onClose, onHecho }) {
  const { esAdmin } = useSession();
  if (!esAdmin || !ids || ids.length === 0) return null;
  return (
    <Sheet open onClose={onClose} title="Editar varias comprobaciones">
      <Formulario ids={ids} onClose={onClose} onHecho={onHecho} />
    </Sheet>
  );
}
