import { useEffect, useRef, useState } from "react";
import { estadoDe, horasGrupo, totalHoras, totalPersonas, type Grupo } from "../types";
import { fmtNum, promedio } from "../lib/format";
import { IconCheck, IconClock, IconLayers, IconTrend, IconUsers } from "./icons";

function useCountUp(target: number, dur = 700) {
  const [val, setVal] = useState(target);
  const prev = useRef(target);
  useEffect(() => {
    const desde = prev.current;
    prev.current = target;
    if (desde === target) return;
    let raf = 0;
    const t0 = performance.now();
    const tick = (t: number) => {
      const k = Math.min((t - t0) / dur, 1);
      const ease = 1 - Math.pow(1 - k, 3);
      setVal(desde + (target - desde) * ease);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, dur]);
  return val;
}

function Celda({
  icono,
  valor,
  sufijo,
  etiqueta,
  nota,
}: {
  icono: React.ReactNode;
  valor: string;
  sufijo?: string;
  etiqueta: string;
  nota?: React.ReactNode;
}) {
  return (
    <div className="flex items-center gap-3.5 px-4 py-4 sm:px-5">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[11px] border border-line bg-paper text-pine-600">
        {icono}
      </span>
      <div className="min-w-0 leading-tight">
        <p className="font-display text-[22px] font-bold tracking-tight text-ink-900 tabular-nums">
          {valor}
          {sufijo && <span className="ml-1 text-[13px] font-semibold text-ink-400">{sufijo}</span>}
        </p>
        <p className="truncate text-[11px] font-bold uppercase tracking-[0.08em] text-ink-400">
          {etiqueta}
        </p>
        {nota && <p className="text-[11.5px] font-medium text-pine-600">{nota}</p>}
      </div>
    </div>
  );
}

export function StatsBar({ grupos }: { grupos: Grupo[] }) {
  const horas = totalHoras(grupos);
  const personas = totalPersonas(grupos);
  const cumplen = grupos.reduce(
    (acc, g) =>
      acc +
      g.personas.filter((p) => {
        const meta = estadoDe(p.estadoId).meta;
        return meta > 0 && p.horas >= meta;
      }).length,
    0,
  );
  const conMeta = grupos.reduce(
    (acc, g) => acc + g.personas.filter((p) => estadoDe(p.estadoId).meta > 0).length,
    0,
  );

  const horasAnim = useCountUp(horas);
  const promAnim = useCountUp(promedio(horas, personas));

  return (
    <section
      aria-label="Resumen"
      className="anim-rise panel grid grid-cols-2 divide-line-soft [&>*]:border-line-soft max-lg:[&>*:nth-child(n+3)]:border-t max-lg:[&>*:nth-child(odd)]:border-r lg:grid-cols-4 lg:divide-x"
    >
      <Celda
        icono={<IconLayers size={18} />}
        valor={String(grupos.length)}
        etiqueta="Grupos"
        nota={`${grupos.reduce((a, g) => a + (g.personas.length ? 1 : 0), 0)} con registros`}
      />
      <Celda
        icono={<IconUsers size={18} />}
        valor={String(personas)}
        etiqueta="Publicadores"
      />
      <Celda
        icono={<IconClock size={18} />}
        valor={fmtNum(horasAnim)}
        sufijo="h"
        etiqueta="Horas totales"
      />
      <Celda
        icono={<IconTrend size={18} />}
        valor={fmtNum(promAnim)}
        sufijo="h"
        etiqueta="Promedio individual"
        nota={
          conMeta > 0 ? (
            <span className="inline-flex items-center gap-1">
              <IconCheck size={11} /> {cumplen} de {conMeta} cumplen su meta
            </span>
          ) : undefined
        }
      />
    </section>
  );
}
