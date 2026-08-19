import { useEffect, useState } from "react";
import { IconMonitor, IconPhone, IconUsb, IconWifiOff, IconX } from "./icons";

type Pestana = "windows" | "android" | "portable";

interface Paso {
  texto: React.ReactNode;
}

const CONTENIDO: Record<
  Pestana,
  { icono: React.ReactNode; titulo: string; pasos: Paso[]; nota: string }
> = {
  windows: {
    icono: <IconMonitor size={15} />,
    titulo: "Aplicación de escritorio en Windows",
    pasos: [
      {
        texto: (
          <>
            Abre esta página en <strong>Microsoft Edge</strong> o <strong>Google Chrome</strong>.
          </>
        ),
      },
      {
        texto: (
          <>
            Pulsa el botón <strong>«Instalar app»</strong> de la barra superior (o el menú{" "}
            <strong>⋯ → Aplicaciones → Instalar</strong> del navegador).
          </>
        ),
      },
      {
        texto: (
          <>
            Confirma la instalación: aparecerá en el <strong>menú Inicio</strong> y en la barra de
            tareas.
          </>
        ),
      },
      {
        texto: (
          <>
            Lánzala cuando quieras: se abre en su <strong>propia ventana</strong>, sin navegador, y
            funciona <strong>sin internet</strong>.
          </>
        ),
      },
    ],
    nota: "Tras la primera visita, todo queda en caché: puedes apagar el router y la app seguirá cargando al instante.",
  },
  android: {
    icono: <IconPhone size={15} />,
    titulo: "Aplicación en Android",
    pasos: [
      {
        texto: (
          <>
            Abre la dirección de la app en <strong>Google Chrome</strong> (Android 8 o superior).
          </>
        ),
      },
      {
        texto: (
          <>
            Toca el menú <strong>⋮</strong> y elige <strong>«Instalar aplicación»</strong> (o
            «Añadir a la pantalla de inicio»).
          </>
        ),
      },
      {
        texto: (
          <>
            Acepta: se creará el <strong>icono en tu pantalla de inicio</strong>, igual que cualquier
            otra app.
          </>
        ),
      },
      {
        texto: (
          <>
            Ábrela desde el icono: se muestra a <strong>pantalla completa</strong> y funciona{" "}
            <strong>sin conexión</strong>, ideal para el trabajo de campo.
          </>
        ),
      },
    ],
    nota: "Los informes que descargues (Excel y PNG) se guardan en la carpeta Descargas de tu teléfono.",
  },
  portable: {
    icono: <IconUsb size={15} />,
    titulo: "Llevar la app en una memoria USB",
    pasos: [
      {
        texto: (
          <>
            En tu equipo de desarrollo ejecuta <strong>npm run build</strong>: se generará la carpeta{" "}
            <strong>dist</strong> con toda la aplicación.
          </>
        ),
      },
      {
        texto: (
          <>
            Copia <strong>dist</strong> a una memoria USB o a cualquier carpeta compartida.
          </>
        ),
      },
      {
        texto: (
          <>
            En el equipo de destino, sirve la carpeta con un servidor local, por ejemplo{" "}
            <strong>npx serve dist</strong> o <strong>python -m http.server</strong> dentro de ella.
          </>
        ),
      },
      {
        texto: (
          <>
            Abre <strong>http://localhost</strong> en Edge o Chrome e instala la app: queda lista
            para usarse <strong>sin internet</strong> en cualquier equipo de la red.
          </>
        ),
      },
    ],
    nota: "Cada equipo guarda sus propios registros en el navegador (localStorage); los datos nunca salen del dispositivo.",
  },
};

export function InstallGuide({ abierto, onCerrar }: { abierto: boolean; onCerrar: () => void }) {
  const [pestana, setPestana] = useState<Pestana>("windows");

  useEffect(() => {
    if (!abierto) return;
    const alTeclear = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", alTeclear);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", alTeclear);
      document.body.style.overflow = "";
    };
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  const actual = CONTENIDO[pestana];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-ink-900/55 p-0 backdrop-blur-[3px] sm:items-center sm:p-6"
      onClick={onCerrar}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Cómo instalar la aplicación"
        onClick={(e) => e.stopPropagation()}
        className="anim-pop panel w-full max-w-[560px] overflow-hidden rounded-b-none sm:rounded-b-[16px]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-line bg-paper/70 px-5 py-4">
          <div className="leading-tight">
            <h2 className="font-display text-[18px] font-bold tracking-tight text-ink-900">
              Usar como aplicación
            </h2>
            <p className="text-[12px] font-medium text-ink-400">
              Instalable en Windows y Android · funciona sin conexión
            </p>
          </div>
          <button className="icon-btn" onClick={onCerrar} aria-label="Cerrar guía">
            <IconX size={16} />
          </button>
        </div>

        <div className="px-5 pt-4">
          <div className="grid grid-cols-3 gap-1.5 rounded-[12px] bg-ink-100 p-1.5">
            {(Object.keys(CONTENIDO) as Pestana[]).map((clave) => {
              const c = CONTENIDO[clave];
              const activa = pestana === clave;
              return (
                <button
                  key={clave}
                  onClick={() => setPestana(clave)}
                  className={`flex items-center justify-center gap-1.5 rounded-[9px] px-2 py-2 text-[12.5px] font-bold capitalize transition-all duration-200 ${
                    activa
                      ? "bg-white text-pine-700 shadow-sm"
                      : "text-ink-500 hover:text-ink-800"
                  }`}
                  aria-pressed={activa}
                >
                  {c.icono}
                  {clave === "portable" ? "Portable" : clave}
                </button>
              );
            })}
          </div>
        </div>

        <div key={pestana} className="anim-rise px-5 py-5" style={{ animationDuration: "0.3s" }}>
          <p className="mb-3 text-[13px] font-bold text-ink-800">{actual.titulo}</p>
          <ol className="flex flex-col gap-2.5">
            {actual.pasos.map((paso, i) => (
              <li key={i} className="flex items-start gap-3">
                <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-pine-100 text-[12px] font-bold text-pine-700 tabular-nums">
                  {i + 1}
                </span>
                <p className="text-[13.5px] font-medium leading-relaxed text-ink-600">
                  {paso.texto}
                </p>
              </li>
            ))}
          </ol>

          <div className="mt-4 flex items-start gap-2.5 rounded-[10px] border border-gold-500/30 bg-gold-100 px-3.5 py-3">
            <span className="mt-0.5 shrink-0 text-gold-600">
              <IconWifiOff size={15} />
            </span>
            <p className="text-[12.5px] font-medium leading-relaxed text-ink-700">{actual.nota}</p>
          </div>
        </div>

        <div className="border-t border-line-soft bg-paper/60 px-5 py-3 text-right">
          <button className="btn btn-ink py-2! text-[12.5px]!" onClick={onCerrar}>
            Entendido
          </button>
        </div>
      </div>
    </div>
  );
}
