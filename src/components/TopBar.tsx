import { IconPlus, LogoMark } from "./icons";

interface Props {
  mes: string;
  onMes: (mes: string) => void;
  onNuevoGrupo: () => void;
}

export function TopBar({ mes, onMes, onNuevoGrupo }: Props) {
  return (
    <header className="sticky top-0 z-40 border-b border-ink-800 bg-ink-900/95 backdrop-blur supports-[backdrop-filter]:bg-ink-900/90">
      <div className="mx-auto flex max-w-[1400px] flex-wrap items-center gap-x-5 gap-y-3 px-4 py-3.5 lg:px-8">
        <div className="flex items-center gap-3">
          <LogoMark size={38} className="shrink-0 drop-shadow" />
          <div className="leading-tight">
            <h1 className="font-display text-[19px] font-bold tracking-tight text-white">
              Informe de Servicio
            </h1>
            <p className="text-[11.5px] font-medium text-ink-300">
              Registro de horas por grupo · campo
            </p>
          </div>
        </div>

        <div className="ml-auto flex flex-wrap items-center gap-2.5">
          <label className="flex items-center gap-2 rounded-[10px] border border-ink-700 bg-ink-800 px-3 py-2 transition-colors focus-within:border-pine-500 hover:border-ink-500">
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              className="text-gold-500"
              aria-hidden
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <path d="M16 2v4M8 2v4M3 10h18" />
            </svg>
            <input
              type="month"
              value={mes}
              onChange={(e) => e.target.value && onMes(e.target.value)}
              className="bg-transparent text-[13px] font-semibold text-white outline-none"
              aria-label="Mes del informe"
            />
          </label>

          <button onClick={onNuevoGrupo} className="btn btn-primary py-2!">
            <IconPlus size={15} />
            Nuevo grupo
          </button>
        </div>
      </div>
    </header>
  );
}
