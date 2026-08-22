interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

let eventoDiferido: BeforeInstallPromptEvent | null = null;

/** Detecta si la app ya corre como aplicación instalada (standalone). */
export function esAplicacionInstalada(): boolean {
  if (window.matchMedia("(display-mode: standalone)").matches) return true;
  if (window.matchMedia("(display-mode: window-controls-overlay)").matches) return true;
  const nav = navigator as Navigator & { standalone?: boolean };
  return nav.standalone === true;
}

/**
 * Registra los listeners de instalación.
 * `onDisponible` se dispara cuando el navegador ofrece la instalación;
 * `onInstalada` cuando el usuario confirma.
 */
export function inicializarInstalacion(
  onDisponible: () => void,
  onInstalada: () => void,
): () => void {
  const alPrompt = (e: Event) => {
    e.preventDefault();
    eventoDiferido = e as BeforeInstallPromptEvent;
    onDisponible();
  };
  const alInstalar = () => {
    eventoDiferido = null;
    onInstalada();
  };
  window.addEventListener("beforeinstallprompt", alPrompt);
  window.addEventListener("appinstalled", alInstalar);
  return () => {
    window.removeEventListener("beforeinstallprompt", alPrompt);
    window.removeEventListener("appinstalled", alInstalar);
  };
}

/** Muestra el diálogo nativo de instalación. Devuelve true si se aceptó. */
export async function solicitarInstalacion(): Promise<boolean> {
  if (!eventoDiferido) return false;
  try {
    await eventoDiferido.prompt();
    const eleccion = await eventoDiferido.userChoice;
    eventoDiferido = null;
    return eleccion.outcome === "accepted";
  } catch {
    return false;
  }
}

export function instalacionDisponible(): boolean {
  return eventoDiferido !== null;
}
