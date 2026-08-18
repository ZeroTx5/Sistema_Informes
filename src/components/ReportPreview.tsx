import {
  estadoDe,
  horasGrupo,
  totalHoras,
  totalPersonas,
  type Grupo,
  type Opciones,
} from "../types";
import { fmtNum, formatoMes, hoyTexto, promedio } from "../lib/format";
import { IconDownload, IconImage, IconDoc } from "./icons";

interface Props {
  grupos: Grupo[];
  mes: string;
  opciones: Opciones;
  hayDatos: boolean;
  exportando: "excel" | "png" | null;
  onOpciones: (o: Opciones) => void;
  onExportarExcel: () => void;
  onExportarPng: () => void;
  onCargarEjemplo: () => void;
}

function Switch({
  activo,
  onToggle,
  titulo,
  desc,
}: {
  activo: boolean;
  onToggle: () => void;
  titulo: string;
  desc: string;
}) {
  return (
    <button
      role="switch"
      aria-checked={activo}
      onClick={onToggle}
      className={`group flex w-full items-center gap-3 rounded-[10px] border px-3 py-2.5 text-left transition-all duration-200 ${
        activo
          ? "border-pine-100 bg-pine-50"
          : "border-line-soft bg-white hover:border-ink-200"
      }`}
    >
      <span
        className={`relative h-[20px] w-[36px] shrink-0 rounded-full transition-colors duration-200 ${
          activo ? "bg-pine-600" : "bg-ink-200 group-hover:bg-ink-300"
        }`}
      >
        <span
          className={`absolute top-[2.5px] h-[15px] w-[15px] rounded-full bg-white shadow transition-all duration-200 ${
            activo ? "left-[18px]" : "left-[3px]"
          }`}
        />
      </span>
      <span className="min-w-0 leading-tight">
        <span className={`block text-[13px] font-bold ${activo ? "text-pine-700" : "text-ink-700"}`}>
          {titulo}
        </span>
        <span className="block truncate text-[11.5px] font-medium text-ink-400">{desc}</span>
      </span>
    </button>
  );
}

function MiniBarraGrupo({ horas, max }: { horas: number; max: number }) {
  const pct = max > 0 ? (horas / max) * 100 : 0;
  return (
    <div className="h-[8px] flex-1 overflow-hidden rounded-full bg-ink-100">
      <div
        className="h-full rounded-full bg-pine-500 transition-all duration-500 ease-out"
        style={{ width: `${Math.max(pct, horas > 0 ? 4 : 0)}%` }}
      />
    </div>
  );
}

export function ReportPreview({
  grupos,
  mes,
  opciones,
  hayDatos,
  exportando,
  onOpciones,
  onExportarExcel,
  onExportarPng,
  onCargarEjemplo,
}: Props) {
  const horas = totalHoras(grupos);
  const personas = totalPersonas(grupos);
  const maxGrupo = Math.max(...grupos.map((g) => horasGrupo(g)), 1);

  return (
    <aside className="anim-rise flex flex-col gap-4 lg:sticky lg:top-[86px]" style={{ animationDelay: "120ms" }}>
      {/* cabecera + acciones */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="live-dot" />
          <div className="leading-tight">
            <h2 className="font-display text-[17px] font-bold tracking-tight text-ink-900">
              Informe general
            </h2>
            <p className="text-[11.5px] font-semibold uppercase tracking-[0.08em] text-ink-400">
              Vista previa en vivo
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onExportarPng} disabled={exportando !== null} className="btn btn-outline py-2! text-[12.5px]!">
            {exportando === "png" ? (
              <span className="spinner border-ink-300! border-t-ink-700!" />
            ) : (
              <IconImage size={14} />
            )}
            Imagen PNG
          </button>
          <button onClick={onExportarExcel} disabled={exportando !== null} className="btn btn-ink py-2! text-[12.5px]!">
            {exportando === "excel" ? <span className="spinner" /> : <IconDownload size={14} />}
            Hoja de cálculo
          </button>
        </div>
      </div>

      {/* opciones del resumen */}
      <div className="panel p-3">
        <p className="mb-2 px-1 text-[10.5px] font-bold uppercase tracking-[0.1em] text-ink-400">
          Incluir en el informe general
        </p>
        <div className="grid gap-1.5">
          <Switch
            activo={opciones.totalHoras}
            onToggle={() => onOpciones({ ...opciones, totalHoras: !opciones.totalHoras })}
            titulo="Sumar las horas totales"
            desc="Suma de las horas de todos los grupos"
          />
          <Switch
            activo={opciones.promedioGrupo}
            onToggle={() => onOpciones({ ...opciones, promedioGrupo: !opciones.promedioGrupo })}
            titulo="Promedio por grupo"
            desc="Horas de cada grupo y promedio entre grupos"
          />
          <Switch
            activo={opciones.promedioIndividuo}
            onToggle={() => onOpciones({ ...opciones, promedioIndividuo: !opciones.promedioIndividuo })}
            titulo="Promedio por individuo"
            desc="Horas totales divididas entre publicadores"
          />
        </div>
      </div>

      {/* documento */}
      <div className="overflow-hidden rounded-[14px] border border-line bg-white shadow-[var(--shadow-float)]">
        <div className="bg-ink-900 px-6 py-5">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="font-display text-[20px] font-bold leading-tight tracking-tight text-white">
                Informe General de Servicio
              </p>
              <p className="mt-1 text-[12px] font-medium text-ink-300">
                {formatoMes(mes)} · {grupos.length} {grupos.length === 1 ? "grupo" : "grupos"} ·{" "}
                {personas} publicadores · {fmtNum(horas)} horas
              </p>
            </div>
            <span className="mt-1 hidden h-1 w-16 shrink-0 rounded-full bg-gold-500 sm:block" />
          </div>
        </div>
        <div className="h-[5px] bg-pine-600" />

        {!hayDatos ? (
          <div className="flex flex-col items-center gap-3 px-8 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-paper text-ink-300">
              <IconDoc size={22} />
            </span>
            <p className="text-[14.5px] font-bold text-ink-700">El informe aparecerá aquí</p>
            <p className="max-w-[320px] text-[12.5px] font-medium leading-relaxed text-ink-400">
              Registra nombres y horas en cualquier grupo, o prueba con datos de ejemplo para ver el
              informe completo.
            </p>
            <button onClick={onCargarEjemplo} className="btn btn-primary mt-1 py-2! text-[12.5px]!">
              Cargar datos de ejemplo
            </button>
          </div>
        ) : (
          <div className="px-6 py-5">
            {(opciones.totalHoras || opciones.promedioGrupo || opciones.promedioIndividuo) && (
              <div className="mb-5 flex flex-wrap gap-1.5">
                {opciones.totalHoras && (
                  <span className="chip border border-pine-100 bg-pine-50 text-pine-700">Horas totales</span>
                )}
                {opciones.promedioGrupo && (
                  <span className="chip border border-pine-100 bg-pine-50 text-pine-700">Promedio por grupo</span>
                )}
                {opciones.promedioIndividuo && (
                  <span className="chip border border-pine-100 bg-pine-50 text-pine-700">Promedio por individuo</span>
                )}
              </div>
            )}

            {/* grupos */}
            <div className="flex flex-col gap-5">
              {grupos.map((g) => (
                <section key={g.id}>
                  <div className="mb-2 flex items-baseline justify-between gap-3">
                    <h3 className="flex items-center gap-2 font-display text-[15px] font-bold tracking-tight text-ink-900">
                      <span className="inline-block h-[15px] w-[5px] rounded-full bg-pine-600" />
                      {g.nombre}
                    </h3>
                    <p className="text-[11.5px] font-bold tabular-nums text-ink-400">
                      {g.personas.length} integrantes · {fmtNum(horasGrupo(g))} h
                    </p>
                  </div>
                  <div className="overflow-hidden rounded-[10px] border border-line">
                    <table className="w-full border-collapse text-left">
                      <thead>
                        <tr className="bg-ink-900 text-[10px] font-bold uppercase tracking-[0.08em] text-white">
                          <th className="px-3 py-2">Nombre</th>
                          <th className="px-3 py-2">Apellido</th>
                          <th className="hidden px-3 py-2 sm:table-cell">Estado</th>
                          <th className="px-3 py-2 text-center">Meta</th>
                          <th className="px-3 py-2 text-right">Horas</th>
                        </tr>
                      </thead>
                      <tbody>
                        {g.personas.length === 0 ? (
                          <tr>
                            <td colSpan={5} className="bg-paper px-3 py-3 text-[12.5px] font-medium italic text-ink-400">
                              Sin integrantes registrados
                            </td>
                          </tr>
                        ) : (
                          g.personas.map((p, i) => {
                            const est = estadoDe(p.estadoId);
                            return (
                              <tr key={p.id} className={i % 2 === 1 ? "bg-paper/70" : "bg-white"}>
                                <td className="px-3 py-[7px] text-[12.5px] font-bold text-ink-900">{p.nombre}</td>
                                <td className="px-3 py-[7px] text-[12.5px] font-medium text-ink-700">{p.apellido}</td>
                                <td className="hidden px-3 py-[7px] text-[12px] font-medium text-ink-500 sm:table-cell">
                                  {est.corto}
                                </td>
                                <td className="px-3 py-[7px] text-center text-[12px] font-semibold tabular-nums text-ink-400">
                                  {est.meta > 0 ? `${est.meta} h` : "—"}
                                </td>
                                <td className="px-3 py-[7px] text-right text-[13px] font-bold tabular-nums text-ink-900">
                                  {fmtNum(p.horas)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                        <tr className="bg-pine-100/70">
                          <td colSpan={4} className="px-3 py-2 text-[12px] font-bold text-pine-700">
                            Subtotal {g.nombre}
                          </td>
                          <td className="px-3 py-2 text-right text-[13px] font-bold tabular-nums text-pine-700">
                            {fmtNum(horasGrupo(g))}
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </section>
              ))}
            </div>

            {/* resumen */}
            {(opciones.totalHoras || opciones.promedioGrupo || opciones.promedioIndividuo) && (
              <section className="mt-6 border-t-2 border-ink-900 pt-4">
                <h3 className="mb-3 flex items-center gap-2 font-display text-[14px] font-bold uppercase tracking-wide text-ink-900">
                  Resumen general
                  <span className="h-[4px] w-8 rounded-full bg-gold-500" />
                </h3>
                <div className="flex flex-col gap-4">
                  {opciones.totalHoras && (
                    <div className="rounded-[10px] border border-pine-100 bg-pine-50 px-4 py-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.09em] text-pine-700/70">
                        Horas totales · suma de todos los grupos
                      </p>
                      <p className="font-display text-[34px] font-extrabold leading-tight tabular-nums text-pine-600">
                        {fmtNum(horas)} <span className="text-[16px] font-bold">h</span>
                      </p>
                    </div>
                  )}

                  {opciones.promedioGrupo && (
                    <div>
                      <p className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.09em] text-ink-400">
                        Promedio por grupo
                      </p>
                      <div className="flex flex-col gap-2">
                        {grupos.map((g) => (
                          <div key={g.id} className="flex items-center gap-3">
                            <span className="w-24 shrink-0 truncate text-[12.5px] font-bold text-ink-800">
                              {g.nombre}
                            </span>
                            <MiniBarraGrupo horas={horasGrupo(g)} max={maxGrupo} />
                            <span className="w-14 shrink-0 text-right text-[12.5px] font-bold tabular-nums text-ink-700">
                              {fmtNum(horasGrupo(g))} h
                            </span>
                          </div>
                        ))}
                        <div className="mt-1 flex items-center justify-between rounded-[10px] bg-gold-100 px-4 py-2.5">
                          <p className="text-[12.5px] font-bold text-gold-600">
                            Promedio por grupo ({grupos.length})
                          </p>
                          <p className="font-display text-[16px] font-bold tabular-nums text-gold-600">
                            {fmtNum(promedio(horas, grupos.length))} h
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {opciones.promedioIndividuo && (
                    <div className="rounded-[10px] border border-line bg-paper/70 px-4 py-3">
                      <p className="text-[10.5px] font-bold uppercase tracking-[0.09em] text-ink-400">
                        Promedio por individuo
                      </p>
                      <p className="font-display text-[28px] font-extrabold leading-tight tabular-nums text-ink-900">
                        {fmtNum(promedio(horas, personas))} <span className="text-[15px] font-bold">h</span>
                      </p>
                      <p className="text-[12px] font-medium text-ink-400">entre {personas} publicadores</p>
                    </div>
                  )}
                </div>
              </section>
            )}

            {/* pie del documento */}
            <footer className="mt-6 flex items-end justify-between gap-6 border-t border-line pt-4">
              <p className="text-[11px] font-medium leading-relaxed text-ink-400">
                Generado el {hoyTexto()}
                <br />
                Los datos se guardan en este dispositivo.
              </p>
              <div className="text-center">
                <div className="mb-1.5 h-px w-36 bg-ink-500" />
                <p className="text-[11px] font-bold text-ink-500">Secretario</p>
              </div>
            </footer>
          </div>
        )}
      </div>
    </aside>
  );
}
