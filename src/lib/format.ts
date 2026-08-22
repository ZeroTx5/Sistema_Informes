export function uid(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function mesActual(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

/** "2026-03" -> "Marzo de 2026" */
export function formatoMes(iso: string): string {
  const [y, m] = iso.split("-").map(Number);
  if (!y || !m) return "";
  const texto = new Date(y, m - 1, 1).toLocaleDateString("es-ES", {
    month: "long",
    year: "numeric",
  });
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function hoyTexto(): string {
  return new Date().toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/** 12 -> "12", 12.5 -> "12.5" */
export function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return "0";
  const red = Math.round(n * 10) / 10;
  return red.toLocaleString("es-ES", { maximumFractionDigits: 1 });
}

export function fmtInt(n: number): string {
  return Math.round(n).toLocaleString("es-ES");
}

/** Promedio redondeado a 1 decimal */
export function promedio(total: number, cant: number): number {
  if (cant <= 0) return 0;
  return Math.round((total / cant) * 10) / 10;
}

export function descargarBlob(blob: Blob, nombre: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 4000);
}
