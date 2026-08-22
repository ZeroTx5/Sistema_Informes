export interface Estado {
  id: string;
  label: string;
  corto: string;
  meta: number; // horas meta (0 = sin meta)
}

export const ESTADOS: Estado[] = [
  { id: "publicador", label: "Publicador", corto: "Publicador", meta: 0 },
  { id: "pa-15", label: "Precursor Auxiliar (15 h)", corto: "P. Auxiliar (15)", meta: 15 },
  { id: "pa-30", label: "Precursor Auxiliar (30 h)", corto: "P. Auxiliar (30)", meta: 30 },
  { id: "regular", label: "Precursor Regular", corto: "P. Regular", meta: 50 },
  { id: "especial", label: "Precursor Especial (90 h)", corto: "P. Especial (90)", meta: 90 },
];

export function estadoDe(id: string): Estado {
  return ESTADOS.find((e) => e.id === id) ?? ESTADOS[0];
}

export interface Persona {
  id: string;
  nombre: string;
  apellido: string;
  estadoId: string;
  horas: number;
}

export interface Grupo {
  id: string;
  nombre: string;
  personas: Persona[];
}

export interface Opciones {
  totalHoras: boolean;
  promedioGrupo: boolean;
  promedioIndividuo: boolean;
}

export interface AppData {
  mes: string; // formato YYYY-MM
  grupos: Grupo[];
  activoId: string;
  opciones: Opciones;
}

export const horasGrupo = (g: Grupo) =>
  g.personas.reduce((acc, p) => acc + (Number.isFinite(p.horas) ? p.horas : 0), 0);

export const totalPersonas = (grupos: Grupo[]) =>
  grupos.reduce((acc, g) => acc + g.personas.length, 0);

export const totalHoras = (grupos: Grupo[]) => grupos.reduce((acc, g) => acc + horasGrupo(g), 0);
