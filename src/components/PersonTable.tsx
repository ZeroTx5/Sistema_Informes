import { useEffect, useRef, useState } from "react";
import { ESTADOS, estadoDe, horasGrupo, type Grupo, type Persona } from "../types";
import { fmtNum } from "../lib/format";
import { IconCheck, IconDownload, IconImage, IconTrash, IconUsers } from "./icons";

interface Props {
  grupo: Grupo;
  resaltarId: string | null;
  onHoras: (personaId: string, horas: number) => void;
  onEstado: (personaId: string, estadoId: string) => void;
  onEliminar: (personaId: string) => void;
  onExportarExcel: () => void;
  onExportarPng: () => void;
  exportando: "excel" | "png" | null;
}

function Barra({ horas, meta }: { horas: number; meta: number }) {
  if (meta <= 0) {
    return (
      <span className="text-[11px] font-semibold uppercase tracking-wide text-ink-300">
        {horas > 0 ? "Informó" : "Sin meta"}
      </span>
    );
  }
  const pct = Math.min((horas / meta) * 100, 100);
  const cumplida = horas >= meta;
  return (
    <div className="flex items-center gap-2">
      <div className="h-[7px] w-20 overflow-hidden rounded-full bg-ink-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ease-out ${
            cumplida ? "bg-pine-500" : "bg-gold-500"
          }`}
          style={{ width: `${Math.max(pct, horas > 0 ? 6 : 0)}%` }}
        />
      </div>
      <span
        className={`w-10 text-right text-[11.5px] font-bold tabular-nums ${
          cumplida ? "text-pine-600" : "text-ink-400"
        }`}
      >
        {Math.round(pct)}%
      </span>
    </div>
  );
}

export function PersonTable({
  grupo,
  resaltarId,
  onHoras,
  onEstado,
  onEliminar,
  onExportarExcel,
  onExportarPng,
  exportando,
}: Props) {
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const temp = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (temp.current) window.clearTimeout(temp.current);
    },
    [],
  );

  const pedirConfirmacion = (id: string) => {
    setConfirmando(id);
    if (temp.current) window.clearTimeout(temp.current);
    temp.current = window.setTimeout(() => setConfirmando(null), 2600);
  };

  const total = horasGrupo(grupo);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line-soft pb-3">
        <p className="text-[12px] font-bold uppercase tracking-[0.09em] text-ink-400">
          Informe del grupo · {grupo.personas.length}{" "}
          {grupo.personas.length === 1 ? "persona" : "personas"}
        </p>
        <div className="flex items-center gap-1.5">
          <button
            onClick={onExportarExcel}
            disabled={exportando !== null}
            className="btn btn-outline px-2.5! py-1.5! text-[12px]!"
            title="Descargar este grupo en Excel"
          >
            {exportando === "excel" ? <span className="spinner border-ink-300! border-t-ink-700!" /> : <IconDownload size={13} />}
            Excel
          </button>
          <button
            onClick={onExportarPng}
            disabled={exportando !== null}
            className="btn btn-outline px-2.5! py-1.5! text-[12px]!"
            title="Descargar este grupo como imagen"
          >
            {exportando === "png" ? <span className="spinner border-ink-300! border-t-ink-700!" /> : <IconImage size={13} />}
            Imagen
          </button>
        </div>
      </div>

      {grupo.personas.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[12px] border-[1.5px] border-dashed border-ink-200 bg-paper/60 px-6 py-10 text-center">
          <span className="flex h-11 w-11 items-center justify-center rounded-full bg-ink-100 text-ink-400">
            <IconUsers size={20} />
          </span>
          <p className="text-[14px] font-bold text-ink-700">Todavía no hay nadie en {grupo.nombre}</p>
          <p className="max-w-[300px] text-[12.5px] font-medium text-ink-400">
            Usa el formulario de arriba para registrar el primer nombre y sus horas.
          </p>
        </div>
      ) : (
        <div className="thin-scroll overflow-x-auto">
          <table className="w-full min-w-[620px] border-collapse text-left">
            <thead>
              <tr className="text-[10.5px] font-bold uppercase tracking-[0.09em] text-ink-400">
                <th className="w-8 py-2.5 pr-1 text-center">#</th>
                <th className="py-2.5 pr-3">Nombre</th>
                <th className="py-2.5 pr-3">Apellido</th>
                <th className="py-2.5 pr-3">Estado</th>
                <th className="py-2.5 pr-2 text-center">Meta</th>
                <th className="py-2.5 pr-3 text-right">Horas</th>
                <th className="py-2.5 pr-2">Avance</th>
                <th className="w-10 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {grupo.personas.map((p: Persona, i: number) => {
                const est = estadoDe(p.estadoId);
                const cumplida = est.meta > 0 && p.horas >= est.meta;
                return (
                  <tr
                    key={p.id}
                    style={{ animationDelay: `${Math.min(i * 40, 320)}ms` }}
                    className={`anim-row border-t border-line-soft transition-colors hover:bg-pine-50/60 ${
                      p.id === resaltarId ? "anim-flash" : ""
                    }`}
                  >
                    <td className="py-2 pr-1 text-center text-[12px] font-semibold tabular-nums text-ink-300">
                      {i + 1}
                    </td>
                    <td className="py-2 pr-3 text-[13.5px] font-bold text-ink-900">{p.nombre}</td>
                    <td className="py-2 pr-3 text-[13.5px] font-medium text-ink-700">{p.apellido}</td>
                    <td className="py-2 pr-3">
                      <select
                        value={p.estadoId}
                        onChange={(e) => onEstado(p.id, e.target.value)}
                        className="cursor-pointer rounded-lg border border-line bg-white px-2 py-1.5 text-[12px] font-semibold text-ink-700 outline-none transition-colors hover:border-ink-300 focus:border-pine-600"
                        aria-label={`Estado de ${p.nombre} ${p.apellido}`}
                      >
                        {ESTADOS.map((e) => (
                          <option key={e.id} value={e.id}>
                            {e.corto}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-2 pr-2 text-center text-[12.5px] font-semibold tabular-nums text-ink-400">
                      {est.meta > 0 ? `${est.meta} h` : "—"}
                    </td>
                    <td className="py-2 pr-3 text-right">
                      <span className="inline-flex items-center justify-end gap-1.5">
                        {cumplida && (
                          <span className="anim-pop flex h-4.5 w-4.5 items-center justify-center rounded-full bg-pine-500 text-white">
                            <IconCheck size={10} />
                          </span>
                        )}
                        <input
                          type="number"
                          min="0"
                          step="0.5"
                          inputMode="decimal"
                          value={Number.isFinite(p.horas) ? p.horas : 0}
                          onChange={(e) => {
                            const n = Number(e.target.value.replace(",", "."));
                            onHoras(p.id, Number.isFinite(n) && n >= 0 ? Math.round(n * 10) / 10 : 0);
                          }}
                          className="input-raw w-16 text-right text-[13.5px] font-bold text-ink-900"
                          aria-label={`Horas de ${p.nombre} ${p.apellido}`}
                        />
                      </span>
                    </td>
                    <td className="py-2 pr-2">
                      <Barra horas={p.horas} meta={est.meta} />
                    </td>
                    <td className="py-2 text-right">
                      {confirmando === p.id ? (
                        <button
                          className="anim-pop rounded-md bg-danger-500 px-2 py-1 text-[11px] font-bold text-white hover:bg-danger-600"
                          onClick={() => {
                            setConfirmando(null);
                            onEliminar(p.id);
                          }}
                        >
                          ¿Seguro?
                        </button>
                      ) : (
                        <button
                          className="icon-btn hover:bg-danger-100! hover:text-danger-600!"
                          onClick={() => pedirConfirmacion(p.id)}
                          aria-label={`Eliminar a ${p.nombre} ${p.apellido}`}
                          title="Quitar del grupo"
                        >
                          <IconTrash size={14} />
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {grupo.personas.length > 0 && (
        <div className="mt-3 flex items-center justify-between rounded-[10px] bg-pine-100/60 px-4 py-2.5">
          <p className="text-[13px] font-bold text-pine-700">Total {grupo.nombre}</p>
          <p className="font-display text-[17px] font-bold tabular-nums text-pine-700">
            {fmtNum(total)} <span className="text-[12px] font-semibold">h</span>
          </p>
        </div>
      )}
    </div>
  );
}
