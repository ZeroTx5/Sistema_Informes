import { useRef, useState } from "react";
import { ESTADOS, estadoDe } from "../types";
import { IconCheck, IconPlus } from "./icons";

export interface NuevaPersona {
  nombre: string;
  apellido: string;
  estadoId: string;
  horas: number;
}

interface Props {
  grupoNombre: string;
  onAgregar: (p: NuevaPersona) => void;
}

interface Errores {
  nombre?: string;
  apellido?: string;
  horas?: string;
}

export function PersonForm({ grupoNombre, onAgregar }: Props) {
  const [nombre, setNombre] = useState("");
  const [apellido, setApellido] = useState("");
  const [estadoId, setEstadoId] = useState("publicador");
  const [horas, setHoras] = useState("0");
  const [errores, setErrores] = useState<Errores>({});
  const nombreRef = useRef<HTMLInputElement>(null);

  const estado = estadoDe(estadoId);

  const cambiarEstado = (id: string) => {
    setEstadoId(id);
    setHoras(String(estadoDe(id).meta));
    setErrores((e) => ({ ...e, horas: undefined }));
  };

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    const errs: Errores = {};
    if (!nombre.trim()) errs.nombre = "Escribe el nombre.";
    if (!apellido.trim()) errs.apellido = "Escribe el apellido.";
    const num = Number(horas.replace(",", "."));
    if (horas.trim() === "" || !Number.isFinite(num) || num < 0) {
      errs.horas = "Horas inválidas (0 o más).";
    }
    setErrores(errs);
    if (Object.keys(errs).length > 0) return;

    onAgregar({
      nombre: nombre.trim(),
      apellido: apellido.trim(),
      estadoId,
      horas: Math.round(num * 10) / 10,
    });
    setNombre("");
    setApellido("");
    setErrores({});
    nombreRef.current?.focus();
  };

  return (
    <form onSubmit={enviar} noValidate>
      <div className="mb-3.5 flex items-center justify-between gap-3">
        <div>
          <h3 className="font-display text-[16px] font-bold tracking-tight text-ink-900">
            Registrar participación
          </h3>
          <p className="text-[12.5px] font-medium text-ink-400">
            Se agregará a <span className="font-bold text-pine-700">{grupoNombre}</span>
          </p>
        </div>
        <span
          className={`chip ${
            estado.meta > 0
              ? "border border-pine-100 bg-pine-50 text-pine-700"
              : "border border-line bg-paper text-ink-500"
          }`}
        >
          {estado.meta > 0 ? (
            <>
              <IconCheck size={11} /> Meta: {estado.meta} h
            </>
          ) : (
            "Sin meta de horas"
          )}
        </span>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-[1fr_1fr_1.25fr_92px_auto]">
        <div>
          <label className="label" htmlFor="f-nombre">
            Nombre
          </label>
          <input
            id="f-nombre"
            ref={nombreRef}
            className={`input ${errores.nombre ? "input-error" : ""}`}
            placeholder="Ej.: María"
            value={nombre}
            autoComplete="off"
            onChange={(e) => {
              setNombre(e.target.value);
              if (errores.nombre) setErrores((er) => ({ ...er, nombre: undefined }));
            }}
          />
          {errores.nombre && (
            <p className="anim-rise mt-1 text-[11.5px] font-semibold text-danger-600">
              {errores.nombre}
            </p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="f-apellido">
            Apellido
          </label>
          <input
            id="f-apellido"
            className={`input ${errores.apellido ? "input-error" : ""}`}
            placeholder="Ej.: Fernández"
            value={apellido}
            autoComplete="off"
            onChange={(e) => {
              setApellido(e.target.value);
              if (errores.apellido) setErrores((er) => ({ ...er, apellido: undefined }));
            }}
          />
          {errores.apellido && (
            <p className="anim-rise mt-1 text-[11.5px] font-semibold text-danger-600">
              {errores.apellido}
            </p>
          )}
        </div>

        <div>
          <label className="label" htmlFor="f-estado">
            Estado de servicio
          </label>
          <select
            id="f-estado"
            className="select"
            value={estadoId}
            onChange={(e) => cambiarEstado(e.target.value)}
          >
            {ESTADOS.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="label" htmlFor="f-horas">
            Horas
          </label>
          <input
            id="f-horas"
            type="number"
            min="0"
            step="0.5"
            inputMode="decimal"
            className={`input text-right font-bold tabular-nums ${errores.horas ? "input-error" : ""}`}
            value={horas}
            onChange={(e) => {
              setHoras(e.target.value);
              if (errores.horas) setErrores((er) => ({ ...er, horas: undefined }));
            }}
          />
          {errores.horas && (
            <p className="anim-rise mt-1 text-[11.5px] font-semibold text-danger-600">
              {errores.horas}
            </p>
          )}
        </div>

        <div className="flex items-end">
          <button type="submit" className="btn btn-primary w-full xl:w-auto">
            <IconPlus size={15} />
            Agregar
          </button>
        </div>
      </div>
    </form>
  );
}
