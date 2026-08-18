import { useEffect, useRef, useState } from "react";
import type { Grupo } from "../types";
import { IconCheck, IconPencil, IconPlus, IconTrash, IconX } from "./icons";

interface Props {
  grupos: Grupo[];
  activoId: string;
  onSeleccionar: (id: string) => void;
  onRenombrar: (id: string, nombre: string) => void;
  onEliminar: (id: string) => void;
  onCrear: () => void;
}

export function GroupTabs({
  grupos,
  activoId,
  onSeleccionar,
  onRenombrar,
  onEliminar,
  onCrear,
}: Props) {
  const [editando, setEditando] = useState<string | null>(null);
  const [borrador, setBorrador] = useState("");
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const temporizador = useRef<number | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (editando) inputRef.current?.select();
  }, [editando]);

  useEffect(
    () => () => {
      if (temporizador.current) window.clearTimeout(temporizador.current);
    },
    [],
  );

  const iniciarBorrado = (id: string) => {
    setConfirmando(id);
    if (temporizador.current) window.clearTimeout(temporizador.current);
    temporizador.current = window.setTimeout(() => setConfirmando(null), 2800);
  };

  const confirmarNombre = (id: string) => {
    const limpio = borrador.trim();
    if (limpio) onRenombrar(id, limpio);
    setEditando(null);
  };

  return (
    <div className="thin-scroll flex items-stretch gap-1.5 overflow-x-auto pr-1" role="tablist">
      {grupos.map((g) => {
        const activo = g.id === activoId;
        return (
          <div
            key={g.id}
            role="tab"
            aria-selected={activo}
            tabIndex={0}
            onClick={() => onSeleccionar(g.id)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") onSeleccionar(g.id);
            }}
            className={`group/tab relative flex shrink-0 cursor-pointer items-center gap-2 rounded-t-[12px] border border-b-0 px-3.5 pb-2.5 pt-2.5 outline-none transition-all duration-200 ${
              activo
                ? "border-line bg-card shadow-[0_-6px_16px_-12px_rgba(23,37,59,0.35)]"
                : "border-transparent bg-ink-900/[0.045] hover:bg-ink-900/[0.09]"
            }`}
          >
            {activo && (
              <span className="absolute inset-x-2 top-0 h-[3px] rounded-b-full bg-pine-600" />
            )}

            {editando === g.id ? (
              <span className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                <input
                  ref={inputRef}
                  value={borrador}
                  onChange={(e) => setBorrador(e.target.value)}
                  onBlur={() => confirmarNombre(g.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") confirmarNombre(g.id);
                    if (e.key === "Escape") setEditando(null);
                  }}
                  className="w-28 rounded-md border border-pine-600 bg-white px-2 py-1 text-[13px] font-semibold outline-none"
                  aria-label="Nombre del grupo"
                />
                <button
                  className="icon-btn h-6! w-6! text-pine-600!"
                  onClick={() => confirmarNombre(g.id)}
                  aria-label="Guardar nombre"
                >
                  <IconCheck size={13} />
                </button>
                <button
                  className="icon-btn h-6! w-6!"
                  onClick={() => setEditando(null)}
                  aria-label="Cancelar"
                >
                  <IconX size={13} />
                </button>
              </span>
            ) : confirmando === g.id ? (
              <span className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                <span className="text-[12px] font-bold text-danger-600">¿Eliminar?</span>
                <button
                  className="rounded-md bg-danger-500 px-2 py-1 text-[11.5px] font-bold text-white transition-colors hover:bg-danger-600"
                  onClick={() => {
                    setConfirmando(null);
                    onEliminar(g.id);
                  }}
                >
                  Sí
                </button>
                <button className="icon-btn h-6! w-6!" onClick={() => setConfirmando(null)}>
                  <IconX size={13} />
                </button>
              </span>
            ) : (
              <>
                <span
                  className={`text-[13.5px] font-bold tracking-tight ${
                    activo ? "text-ink-900" : "text-ink-500 group-hover/tab:text-ink-800"
                  }`}
                >
                  {g.nombre}
                </span>
                <span
                  className={`rounded-full px-1.5 py-px text-[11px] font-bold tabular-nums ${
                    activo ? "bg-pine-600 text-white" : "bg-ink-200 text-ink-700"
                  }`}
                >
                  {g.personas.length}
                </span>
                <span
                  className="hidden items-center gap-0.5 sm:flex"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    className={`icon-btn h-6! w-6! ${
                      activo ? "opacity-60 hover:opacity-100" : "opacity-0 group-hover/tab:opacity-100"
                    }`}
                    onClick={() => {
                      setBorrador(g.nombre);
                      setEditando(g.id);
                    }}
                    aria-label={`Renombrar ${g.nombre}`}
                    title="Renombrar"
                  >
                    <IconPencil size={12} />
                  </button>
                  <button
                    className={`icon-btn h-6! w-6! hover:bg-danger-100! hover:text-danger-600! ${
                      activo ? "opacity-60 hover:opacity-100" : "opacity-0 group-hover/tab:opacity-100"
                    }`}
                    onClick={() => iniciarBorrado(g.id)}
                    aria-label={`Eliminar ${g.nombre}`}
                    title="Eliminar grupo"
                  >
                    <IconTrash size={12} />
                  </button>
                </span>
              </>
            )}
          </div>
        );
      })}

      <button
        onClick={onCrear}
        className="flex shrink-0 items-center gap-1.5 self-center rounded-[10px] border-[1.5px] border-dashed border-ink-300 px-3 py-1.5 text-[12.5px] font-bold text-ink-500 transition-all hover:border-pine-600 hover:bg-pine-50 hover:text-pine-700 active:scale-95"
      >
        <IconPlus size={13} />
        Grupo
      </button>
    </div>
  );
}
