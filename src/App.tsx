import { useEffect, useRef, useState } from "react";
import {
  estadoDe,
  horasGrupo,
  totalPersonas,
  type AppData,
  type Grupo,
  type Opciones,
  type Persona,
} from "./types";
import {
  esAplicacionInstalada,
  inicializarInstalacion,
  solicitarInstalacion,
} from "./lib/install";
import { InstallGuide } from "./components/InstallGuide";
import { IconDownload, IconUpload, IconWifiOff } from "./components/icons";
import { mesActual, uid, fmtNum, descargarBlob } from "./lib/format";
import { useLocalStorage } from "./lib/useLocalStorage";
import { exportarExcelGeneral, exportarExcelGrupo } from "./lib/excel";
import { renderInformePNG } from "./lib/image";
import { TopBar } from "./components/TopBar";
import { StatsBar } from "./components/StatsBar";
import { GroupTabs } from "./components/GroupTabs";
import { PersonForm, type NuevaPersona } from "./components/PersonForm";
import { PersonTable } from "./components/PersonTable";
import { ReportPreview } from "./components/ReportPreview";
import { ToastShelf, useToasts } from "./components/Toasts";

const CLAVE = "informe-servicio-v1";

function grupoBase(nombre: string): Grupo {
  return { id: uid(), nombre, personas: [] };
}

function datosIniciales(): AppData {
  const g = grupoBase("Grupo 1");
  return {
    mes: mesActual(),
    grupos: [g],
    activoId: g.id,
    opciones: { totalHoras: true, promedioGrupo: true, promedioIndividuo: true },
  };
}

function persona(nombre: string, apellido: string, estadoId: string, horas: number): Persona {
  return { id: uid(), nombre, apellido, estadoId, horas };
}

function datosEjemplo(): AppData {
  const g1 = grupoBase("Grupo 1");
  const g2 = grupoBase("Grupo 2");
  const g3 = grupoBase("Grupo 3");
  g1.personas = [
    persona("María", "Fernández", "pa-30", 30),
    persona("José", "Ramírez", "publicador", 8),
    persona("Ana", "Castillo", "regular", 52),
    persona("Luis", "Morales", "publicador", 5.5),
  ];
  g2.personas = [
    persona("Carmen", "Ortiz", "pa-15", 15),
    persona("David", "Peña", "especial", 90),
    persona("Rosa", "Jiménez", "publicador", 11),
  ];
  g3.personas = [
    persona("Pedro", "Salazar", "regular", 47),
    persona("Lucía", "Vargas", "pa-30", 28),
  ];
  return {
    mes: mesActual(),
    grupos: [g1, g2, g3],
    activoId: g1.id,
    opciones: { totalHoras: true, promedioGrupo: true, promedioIndividuo: true },
  };
}

function validar(v: unknown): AppData {
  const base = datosIniciales();
  if (!v || typeof v !== "object") return base;
  const d = v as Partial<AppData>;
  if (!Array.isArray(d.grupos) || d.grupos.length === 0) return base;

  const grupos: Grupo[] = d.grupos
    .filter((g): g is Grupo => Boolean(g) && typeof (g as Grupo).id === "string")
    .map((g) => ({
      id: g.id,
      nombre: typeof g.nombre === "string" && g.nombre.trim() ? g.nombre : "Grupo",
      personas: Array.isArray(g.personas)
        ? g.personas
            .filter((p): p is Persona => Boolean(p) && typeof (p as Persona).id === "string")
            .map((p) => ({
              id: p.id,
              nombre: String(p.nombre ?? ""),
              apellido: String(p.apellido ?? ""),
              estadoId: estadoDe(String(p.estadoId)).id,
              horas: Number.isFinite(Number(p.horas)) ? Number(p.horas) : 0,
            }))
        : [],
    }));

  if (grupos.length === 0) return base;

  const opciones: Opciones = {
    totalHoras: d.opciones?.totalHoras ?? true,
    promedioGrupo: d.opciones?.promedioGrupo ?? true,
    promedioIndividuo: d.opciones?.promedioIndividuo ?? true,
  };

  return {
    mes: typeof d.mes === "string" && /^\d{4}-\d{2}$/.test(d.mes) ? d.mes : mesActual(),
    grupos,
    activoId: grupos.some((g) => g.id === d.activoId) ? (d.activoId as string) : grupos[0].id,
    opciones,
  };
}

function siguienteNumeroGrupos(grupos: Grupo[]): number {
  let max = 0;
  grupos.forEach((g) => {
    const m = g.nombre.match(/(\d+)\s*$/);
    if (m) max = Math.max(max, parseInt(m[1], 10));
  });
  return Math.max(max + 1, grupos.length + 1);
}

export default function App() {
  const [data, setData] = useLocalStorage<AppData>(CLAVE, datosIniciales(), validar);
  const { toasts, push, dismiss } = useToasts();
  const [resaltarId, setResaltarId] = useState<string | null>(null);
  const [exportandoGeneral, setExportandoGeneral] = useState<"excel" | "png" | null>(null);
  const [exportandoGrupo, setExportandoGrupo] = useState<"excel" | "png" | null>(null);
  const [puedeInstalarse, setPuedeInstalarse] = useState(false);
  const [instalada, setInstalada] = useState<boolean>(() => esAplicacionInstalada());
  const [guiaAbierta, setGuiaAbierta] = useState(false);
  const [enLinea, setEnLinea] = useState<boolean>(() => navigator.onLine);

  useEffect(() => {
    const alConectar = () => setEnLinea(true);
    const alDesconectar = () => setEnLinea(false);
    window.addEventListener("online", alConectar);
    window.addEventListener("offline", alDesconectar);
    return () => {
      window.removeEventListener("online", alConectar);
      window.removeEventListener("offline", alDesconectar);
    };
  }, []);

  useEffect(
    () =>
      inicializarInstalacion(
        () => setPuedeInstalarse(true),
        () => {
          setInstalada(true);
          setPuedeInstalarse(false);
          push("ok", "Aplicación instalada: ya puedes abrirla sin navegador y sin conexión.");
        },
      ),
    [push],
  );

  const manejarInstalacion = async () => {
    const aceptada = await solicitarInstalacion();
    if (aceptada) {
      setInstalada(true);
      setPuedeInstalarse(false);
      push("ok", "Aplicación instalada correctamente.");
    } else {
      setGuiaAbierta(true);
    }
  };

  const grupoActivo =
    data.grupos.find((g) => g.id === data.activoId) ?? data.grupos[0];
  const hayDatos = totalPersonas(data.grupos) > 0;

  // ---------- personas ----------
  const agregarPersona = (nueva: NuevaPersona) => {
    const p = persona(nueva.nombre, nueva.apellido, nueva.estadoId, nueva.horas);
    setData((prev) => ({
      ...prev,
      grupos: prev.grupos.map((g) =>
        g.id === grupoActivo.id ? { ...g, personas: [...g.personas, p] } : g,
      ),
    }));
    setResaltarId(p.id);
    push("ok", `${p.nombre} ${p.apellido} se registró en ${grupoActivo.nombre}.`);
  };

  const actualizarPersona = (personaId: string, parche: Partial<Persona>) => {
    setData((prev) => ({
      ...prev,
      grupos: prev.grupos.map((g) =>
        g.id === grupoActivo.id
          ? { ...g, personas: g.personas.map((p) => (p.id === personaId ? { ...p, ...parche } : p)) }
          : g,
      ),
    }));
  };

  const quitarPersona = (personaId: string) => {
    const objetivo = grupoActivo.personas.find((p) => p.id === personaId);
    setData((prev) => ({
      ...prev,
      grupos: prev.grupos.map((g) =>
        g.id === grupoActivo.id
          ? { ...g, personas: g.personas.filter((p) => p.id !== personaId) }
          : g,
      ),
    }));
    if (objetivo) push("info", `${objetivo.nombre} ${objetivo.apellido} salió de ${grupoActivo.nombre}.`);
  };

  // ---------- grupos ----------
  const crearGrupo = () => {
    setData((prev) => {
      const g = grupoBase(`Grupo ${siguienteNumeroGrupos(prev.grupos)}`);
      push("ok", `Se creó ${g.nombre}. Ya puedes registrar personas.`);
      return { ...prev, grupos: [...prev.grupos, g], activoId: g.id };
    });
  };

  const renombrarGrupo = (id: string, nombre: string) => {
    setData((prev) => ({
      ...prev,
      grupos: prev.grupos.map((g) => (g.id === id ? { ...g, nombre } : g)),
    }));
    push("ok", `Grupo renombrado a “${nombre}”.`);
  };

  const eliminarGrupo = (id: string) => {
    if (data.grupos.length <= 1) {
      push("error", "Debe existir al menos un grupo. Renómbralo si lo necesitas.");
      return;
    }
    const objetivo = data.grupos.find((g) => g.id === id);
    setData((prev) => {
      const restantes = prev.grupos.filter((g) => g.id !== id);
      return {
        ...prev,
        grupos: restantes,
        activoId: prev.activoId === id ? restantes[0].id : prev.activoId,
      };
    });
    if (objetivo) push("info", `Se eliminó ${objetivo.nombre} con ${objetivo.personas.length} registros.`);
  };

  // ---------- exportaciones ----------
  const exportarGeneralExcel = async () => {
    if (!hayDatos) {
      push("error", "Agrega al menos una persona antes de exportar.");
      return;
    }
    setExportandoGeneral("excel");
    try {
      await exportarExcelGeneral(data);
      push("ok", "Excel descargado: informe general + una hoja por grupo.");
    } catch {
      push("error", "No se pudo generar la hoja de cálculo.");
    } finally {
      setExportandoGeneral(null);
    }
  };

  const exportarGeneralPng = async () => {
    if (!hayDatos) {
      push("error", "Agrega al menos una persona antes de exportar.");
      return;
    }
    setExportandoGeneral("png");
    try {
      const blob = await renderInformePNG({
        grupos: data.grupos,
        mes: data.mes,
        opciones: data.opciones,
        titulo: "Informe General de Servicio",
      });
      descargarBlob(blob, `informe-servicio-${data.mes}.png`);
      push("ok", "Imagen PNG del informe general descargada.");
    } catch {
      push("error", "No se pudo generar la imagen.");
    } finally {
      setExportandoGeneral(null);
    }
  };

  const exportarGrupoExcel = async () => {
    if (grupoActivo.personas.length === 0) {
      push("error", `${grupoActivo.nombre} no tiene personas registradas todavía.`);
      return;
    }
    setExportandoGrupo("excel");
    try {
      await exportarExcelGrupo(grupoActivo, data.mes);
      push("ok", `Excel de ${grupoActivo.nombre} descargado (${fmtNum(horasGrupo(grupoActivo))} h).`);
    } catch {
      push("error", "No se pudo generar la hoja de cálculo del grupo.");
    } finally {
      setExportandoGrupo(null);
    }
  };

  const exportarGrupoPng = async () => {
    if (grupoActivo.personas.length === 0) {
      push("error", `${grupoActivo.nombre} no tiene personas registradas todavía.`);
      return;
    }
    setExportandoGrupo("png");
    try {
      const blob = await renderInformePNG({
        grupos: [grupoActivo],
        mes: data.mes,
        opciones: data.opciones,
        titulo: `Informe de Servicio — ${grupoActivo.nombre}`,
      });
      descargarBlob(blob, `informe-${grupoActivo.nombre.toLowerCase().replace(/\s+/g, "-")}-${data.mes}.png`);
      push("ok", `Imagen de ${grupoActivo.nombre} descargada.`);
    } catch {
      push("error", "No se pudo generar la imagen del grupo.");
    } finally {
      setExportandoGrupo(null);
    }
  };

  const cargarEjemplo = () => {
    setData(datosEjemplo());
    push("ok", "Datos de ejemplo cargados en 3 grupos. Explóralos y reemplázalos con tus datos.");
  };

  // ---------- respaldo de datos ----------
  const inputRespaldo = useRef<HTMLInputElement>(null);

  const respaldarDatos = () => {
    const contenido = JSON.stringify(
      {
        app: "informe-servicio",
        version: 1,
        exportadoEl: new Date().toISOString(),
        datos: data,
      },
      null,
      2,
    );
    descargarBlob(
      new Blob([contenido], { type: "application/json" }),
      `respaldo-informe-servicio-${new Date().toISOString().slice(0, 10)}.json`,
    );
    push("ok", "Respaldo descargado. Guárdalo o llévalo a otro dispositivo.");
  };

  const restaurarDatos = (archivo: File) => {
    const lector = new FileReader();
    lector.onload = () => {
      try {
        const crudo: unknown = JSON.parse(String(lector.result));
        const dentro =
          crudo && typeof crudo === "object" && "datos" in crudo
            ? (crudo as { datos: unknown }).datos
            : crudo;
        setData(validar(dentro));
        push("ok", "Datos restaurados correctamente.");
      } catch {
        push("error", "Ese archivo no es un respaldo válido.");
      }
    };
    lector.onerror = () => push("error", "No se pudo leer el archivo.");
    lector.readAsText(archivo);
  };

  return (
    <div className="min-h-screen">
      <TopBar
        mes={data.mes}
        onMes={(mes) => setData((prev) => ({ ...prev, mes }))}
        onNuevoGrupo={crearGrupo}
        instalacionDisponible={puedeInstalarse && !instalada}
        instalada={instalada}
        onInstalar={manejarInstalacion}
        onAbrirGuia={() => setGuiaAbierta(true)}
      />

      <main className="mx-auto max-w-[1400px] px-4 pb-14 pt-5 lg:px-8">
        <StatsBar grupos={data.grupos} />

        <div className="mt-5 grid items-start gap-6 lg:grid-cols-[minmax(0,7fr)_minmax(0,6fr)]">
          {/* -------- columna de captura -------- */}
          <section className="anim-rise min-w-0" style={{ animationDelay: "60ms" }}>
            <GroupTabs
              grupos={data.grupos}
              activoId={grupoActivo.id}
              onSeleccionar={(id) => setData((prev) => ({ ...prev, activoId: id }))}
              onRenombrar={renombrarGrupo}
              onEliminar={eliminarGrupo}
              onCrear={crearGrupo}
            />

            <div className="panel -mt-px p-4 sm:p-5">
              <PersonForm grupoNombre={grupoActivo.nombre} onAgregar={agregarPersona} />

              <div className="my-5 border-t border-dashed border-line" />

              <PersonTable
                grupo={grupoActivo}
                resaltarId={resaltarId}
                onHoras={(pid, horas) => actualizarPersona(pid, { horas })}
                onEstado={(pid, estadoId) => actualizarPersona(pid, { estadoId })}
                onEliminar={quitarPersona}
                onExportarExcel={exportarGrupoExcel}
                onExportarPng={exportarGrupoPng}
                exportando={exportandoGrupo}
              />
            </div>

            <p className="mt-3 px-1 text-[11.5px] font-medium leading-relaxed text-ink-400">
              Consejo: cambia las horas directamente en la tabla y el informe de la derecha se
              actualiza al instante. Todo queda guardado en este dispositivo.
            </p>
          </section>

          {/* -------- columna del informe -------- */}
          <ReportPreview
            grupos={data.grupos}
            mes={data.mes}
            opciones={data.opciones}
            hayDatos={hayDatos}
            exportando={exportandoGeneral}
            onOpciones={(opciones) => setData((prev) => ({ ...prev, opciones }))}
            onExportarExcel={exportarGeneralExcel}
            onExportarPng={exportarGeneralPng}
            onCargarEjemplo={cargarEjemplo}
          />
        </div>

        <footer className="mt-12 flex flex-col items-center gap-3 border-t border-line pt-5">
          <span
            className={`anim-pop inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11.5px] font-bold ${
              enLinea
                ? "border-pine-100 bg-pine-50 text-pine-700"
                : "border-gold-500/35 bg-gold-100 text-gold-600"
            }`}
          >
            {enLinea ? (
              <>
                <span className="relative flex h-2 w-2">
                  <span className="live-dot" />
                </span>
                Conectado · los cambios se guardan al instante
              </>
            ) : (
              <>
                <IconWifiOff size={12} />
                Sin conexión · la app sigue funcionando con tus datos
              </>
            )}
          </span>

          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-[0.1em] text-ink-400">
              Tus datos
            </span>
            <button
              onClick={respaldarDatos}
              className="btn btn-outline py-1.5! text-[12px]!"
              title="Descargar todos los grupos y horas en un archivo JSON"
            >
              <IconDownload size={13} />
              Respaldar
            </button>
            <button
              onClick={() => inputRespaldo.current?.click()}
              className="btn btn-outline py-1.5! text-[12px]!"
              title="Cargar un respaldo JSON en este dispositivo"
            >
              <IconUpload size={13} />
              Restaurar
            </button>
            <input
              ref={inputRespaldo}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const archivo = e.target.files?.[0];
                if (archivo) restaurarDatos(archivo);
                e.target.value = "";
              }}
            />
          </div>

          <p className="text-[11.5px] font-medium text-ink-400">
            Informe de Servicio · registro de horas por grupo · los datos nunca salen de tu navegador
          </p>
        </footer>
      </main>

      <InstallGuide abierto={guiaAbierta} onCerrar={() => setGuiaAbierta(false)} />
      <ToastShelf toasts={toasts} onDismiss={dismiss} />
    </div>
  );
}
