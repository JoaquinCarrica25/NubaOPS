// ============================================================
// Nuba Ops — Editor de revisiones (solo administrador)
// ============================================================
// Sobrescribe la revisión directamente. No añade etiquetas,
// marcas ni registro de cambios.
// ============================================================

import { useState } from "react";
import { useSession } from "../context/SessionContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { editarRevisionLimpieza, editarVerificacion } from "../lib/api.js";
import { aInputs, deInputs } from "../lib/fechas.js";
import { Button, Field, Segmented, Sheet } from "./ui.jsx";

function Formulario({ tipo, registro, onClose }) {
  const { perfiles } = useSession();
  const { toast } = useToast();

  const inicial = aInputs(registro.fecha);
  const [fecha, setFecha] = useState(inicial.fecha);
  const [hora, setHora] = useState(inicial.hora);
  const [responsable, setResponsable] = useState(registro.responsable || "");
  const [notas, setNotas] = useState(registro.notas || "");
  const [resultado, setResultado] = useState(
    registro.no_aplica ? "no_aplica" : registro.funciona === false ? "fallo" : "ok"
  );
  const [patron, setPatron] = useState(registro.patron_accion || "");
  const [reporte, setReporte] = useState(Boolean(registro.hay_reporte));

  const esResolucion = tipo === "verificacion" && registro.tipo === "resolucion";
  const opciones = !responsable || perfiles.includes(responsable) ? perfiles : [responsable, ...perfiles];

  const guardar = () => {
    if (!fecha) {
      toast("Pon una fecha", "error");
      return;
    }
    const iso = deInputs(fecha, hora);
    if (tipo === "limpieza") {
      editarRevisionLimpieza(registro.id, { fecha: iso, responsable, notas, hay_reporte: reporte });
    } else {
      editarVerificacion(registro.id, {
        fecha: iso,
        responsable,
        notas,
        ...(esResolucion ? {} : { resultado, patron_accion: patron }),
      });
    }
    toast("Guardado", "ok");
    onClose();
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <Field label="Fecha">
          <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="field-input" />
        </Field>
        <Field label="Hora">
          <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="field-input" />
        </Field>
      </div>

      <Field label="Quién lo hizo">
        <select value={responsable} onChange={(e) => setResponsable(e.target.value)} className="field-input">
          <option value="">—</option>
          {opciones.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </Field>

      {tipo === "verificacion" && !esResolucion && (
        <>
          <div>
            <span className="field-label">Resultado</span>
            <Segmented
              value={resultado}
              onChange={setResultado}
              options={[
                { value: "ok", label: "OK" },
                { value: "fallo", label: "Fallo" },
                { value: "no_aplica", label: "No aplica" },
              ]}
            />
          </div>
          {resultado === "fallo" && (
            <Field label="Patrón de acción">
              <textarea
                rows={2}
                value={patron}
                onChange={(e) => setPatron(e.target.value)}
                className="field-input resize-none"
              />
            </Field>
          )}
        </>
      )}

      {tipo === "limpieza" && (
        <label className="flex items-center gap-2.5 text-[13.5px] font-medium text-ink">
          <input
            type="checkbox"
            checked={reporte}
            onChange={(e) => setReporte(e.target.checked)}
            className="h-4 w-4 rounded border-line"
          />
          Hay algo que reportar
        </label>
      )}

      <Field label="Notas">
        <textarea
          rows={3}
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          className="field-input resize-none"
        />
      </Field>

      <div className="flex gap-2 pt-1">
        <Button className="flex-1" onClick={guardar}>
          Guardar
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

// tipo: "verificacion" | "limpieza". registro null = cerrado.
export default function EditarRevision({ tipo, registro, onClose }) {
  const { esAdmin } = useSession();
  if (!esAdmin || !registro) return null;
  return (
    <Sheet open onClose={onClose} title="Editar revisión">
      <Formulario key={registro.id} tipo={tipo} registro={registro} onClose={onClose} />
    </Sheet>
  );
}
