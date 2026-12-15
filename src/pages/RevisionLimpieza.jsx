// ============================================================
// Nuba Ops — Revisión de Limpieza
// ============================================================

import { useMemo, useState, useSyncExternalStore } from "react";
import { AlertTriangle, CheckCircle2, Pencil, Sparkles } from "lucide-react";
import { useDb } from "../hooks/useNuba.js";
import { useSession } from "../context/SessionContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import { registrarRevisionLimpieza } from "../lib/api.js";
import { URGENCIAS } from "../lib/seed.js";
import { aInputs, deInputs } from "../lib/fechas.js";
import { ahora, ahoraISO, getOffset, subscribeReloj } from "../lib/reloj.js";
import { fechaHora, hace } from "../lib/format.js";
import { Button, Card, EmptyState, Field, IconButton, Pill, Segmented, Sheet, Stat } from "../components/ui.jsx";
import EditarRevision from "../components/EditarRevision.jsx";

function FormRevision({ apto, onClose }) {
  const { perfil, perfiles, esAdmin } = useSession();
  const { toast } = useToast();
  const [inicio] = useState(() => aInputs(ahoraISO()));
  const [responsable, setResponsable] = useState(perfil || perfiles[0]);
  const [fecha, setFecha] = useState(inicio.fecha);
  const [hora, setHora] = useState(inicio.hora);
  const [notas, setNotas] = useState("");
  const [reportar, setReportar] = useState(false);
  const [urgencia, setUrgencia] = useState("media");

  const guardar = () => {
    if (reportar && !notas.trim()) {
      toast("Describe qué hay que reportar", "error");
      return;
    }
    registrarRevisionLimpieza({
      apartamento_id: apto.id,
      responsable,
      fecha: esAdmin ? deInputs(fecha, hora) : undefined,
      notas,
      reportar,
      urgencia,
    });
    toast(reportar ? "Revisión guardada y reporte creado en Incidencias" : "Revisión guardada", "ok");
    onClose();
  };

  return (
    <div className="space-y-4">
      <Field label="Quién ha revisado">
        <select value={responsable} onChange={(e) => setResponsable(e.target.value)} className="field-input">
          {perfiles.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </Field>

      {esAdmin ? (
        <div className="grid grid-cols-2 gap-3">
          <Field label="Fecha">
            <input type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} className="field-input" />
          </Field>
          <Field label="Hora">
            <input type="time" value={hora} onChange={(e) => setHora(e.target.value)} className="field-input" />
          </Field>
        </div>
      ) : (
        <p className="rounded-xl bg-canvas px-3 py-2.5 text-[12.5px] text-ink-2">
          Se registrará con la fecha y hora de ahora mismo.
        </p>
      )}

      <label className="flex items-center gap-2.5 text-[13.5px] font-medium text-ink">
        <input
          type="checkbox"
          checked={reportar}
          onChange={(e) => setReportar(e.target.checked)}
          className="h-4 w-4 rounded border-line"
        />
        Hay algo que reportar
      </label>

      {reportar && (
        <div>
          <span className="field-label">Urgencia</span>
          <Segmented
            value={urgencia}
            onChange={setUrgencia}
            options={URGENCIAS.map((u) => ({ value: u.value, label: u.label }))}
          />
          <p className="mt-1.5 text-[11.5px] text-ink-3">Se creará una incidencia en este apartamento.</p>
        </div>
      )}

      <Field label={reportar ? "¿Qué hay que reportar?" : "Notas (opcional)"}>
        <textarea
          rows={3}
          value={notas}
          onChange={(e) => setNotas(e.target.value)}
          placeholder={reportar ? "Ej: Mancha en el sofá" : "Observaciones de la revisión"}
          className="field-input resize-none"
        />
      </Field>

      <div className="flex gap-2 pt-1">
        <Button className="flex-1" onClick={guardar}>
          Guardar revisión
        </Button>
        <Button variant="ghost" onClick={onClose}>
          Cancelar
        </Button>
      </div>
    </div>
  );
}

export default function RevisionLimpieza() {
  const db = useDb();
  const { esAdmin } = useSession();
  const offset = useSyncExternalStore(subscribeReloj, getOffset);
  const [filtro, setFiltro] = useState("todos");
  const [aptoSel, setAptoSel] = useState(null);
  const [editando, setEditando] = useState(null);

  const filas = useMemo(() => {
    const hoy = ahora().toDateString();
    const todas = db.revisiones_limpieza || [];
    return db.apartamentos.map((a) => {
      const lista = todas
        .filter((r) => r.apartamento_id === a.id)
        .sort((x, y) => new Date(y.fecha) - new Date(x.fecha));
      const ultima = lista[0] || null;
      return {
        apto: a,
        lista,
        ultima,
        hoy: Boolean(ultima && new Date(ultima.fecha).toDateString() === hoy),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db.apartamentos, db.revisiones_limpieza, offset]);

  const revisadosHoy = filas.filter((f) => f.hoy).length;
  const conReporte = filas.filter((f) => f.ultima?.hay_reporte).length;

  const visibles = filas.filter((f) => {
    if (filtro === "pendientes") return !f.hoy;
    if (filtro === "reporte") return f.ultima?.hay_reporte;
    return true;
  });

  const aptoActivo = aptoSel ? db.apartamentos.find((a) => a.id === aptoSel) : null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-2.5">
        <Stat label="Apartamentos" value={filas.length} icon={Sparkles} />
        <Stat label="Revisados hoy" value={revisadosHoy} icon={CheckCircle2} tone="ok" />
        <Stat label="Con reporte" value={conReporte} icon={AlertTriangle} tone={conReporte ? "bad" : "ink"} />
      </div>

      <div className="no-scrollbar overflow-x-auto">
        <Segmented
          value={filtro}
          onChange={setFiltro}
          options={[
            { value: "todos", label: "Todos", count: filas.length },
            { value: "pendientes", label: "Sin revisar hoy", count: filas.length - revisadosHoy },
            { value: "reporte", label: "Con reporte", count: conReporte },
          ]}
        />
      </div>

      {visibles.length === 0 ? (
        <Card>
          <EmptyState icon={Sparkles} title="Nada que mostrar" text="Cambia el filtro para ver más apartamentos." />
        </Card>
      ) : (
        <div className="space-y-2.5">
          {visibles.map(({ apto, lista, ultima, hoy }) => (
            <Card key={apto.id} className="p-3.5">
              <div className="flex items-start gap-3">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-[14px] font-bold tracking-tight text-ink">{apto.nombre}</p>
                    <Pill tone={hoy ? "ok" : "neutral"} dot>
                      {hoy ? "Revisado hoy" : ultima ? `Revisado ${hace(ultima.fecha)}` : "Sin revisar"}
                    </Pill>
                    {ultima?.hay_reporte && <Pill tone="bad">Con reporte</Pill>}
                  </div>
                </div>
                <Button size="sm" variant={hoy ? "outline" : "primary"} onClick={() => setAptoSel(apto.id)}>
                  <Sparkles size={14} /> Marcar revisado
                </Button>
              </div>

              {lista.length > 0 && (
                <ul className="mt-2.5 space-y-1">
                  {lista.slice(0, 3).map((r) => (
                    <li key={r.id} className="flex items-start gap-2 rounded-lg bg-canvas px-2.5 py-1.5">
                      <div className="min-w-0 flex-1">
                        <p className="text-[11.5px] text-ink-2">
                          {fechaHora(r.fecha)} · {r.responsable || "—"}
                        </p>
                        {r.notas && (
                          <p className={r.hay_reporte ? "text-[11.5px] text-bad" : "text-[11.5px] text-ink-3"}>
                            {r.hay_reporte ? "Reporte: " : ""}
                            {r.notas}
                          </p>
                        )}
                      </div>
                      {esAdmin && (
                        <IconButton label="Editar" className="h-7 w-7" onClick={() => setEditando(r)}>
                          <Pencil size={13} />
                        </IconButton>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          ))}
        </div>
      )}

      <Sheet
        open={Boolean(aptoActivo)}
        onClose={() => setAptoSel(null)}
        title={aptoActivo ? `Revisión · ${aptoActivo.nombre}` : "Revisión"}
      >
        {aptoActivo && <FormRevision key={aptoActivo.id} apto={aptoActivo} onClose={() => setAptoSel(null)} />}
      </Sheet>

      <EditarRevision tipo="limpieza" registro={editando} onClose={() => setEditando(null)} />
    </div>
  );
}
