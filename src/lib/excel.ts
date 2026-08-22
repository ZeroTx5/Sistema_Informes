import ExcelJS from "exceljs";
import {
  estadoDe,
  horasGrupo,
  totalHoras,
  totalPersonas,
  type AppData,
  type Grupo,
} from "../types";
import { descargarBlob, fmtNum, formatoMes, promedio } from "./format";

const INK = "FF17253B";
const INK_SOFT = "FFE4EAF2";
const PINE = "FF12745B";
const PINE_SOFT = "FFEEF7F2";
const PINE_MID = "FFDCEFE7";
const GOLD = "FFF9ECD4";
const ZEBRA = "FFF4F7F4";
const LINE = "FFD9E0DA";

const BORDE = {
  top: { style: "thin" as const, color: { argb: LINE } },
  left: { style: "thin" as const, color: { argb: LINE } },
  bottom: { style: "thin" as const, color: { argb: LINE } },
  right: { style: "thin" as const, color: { argb: LINE } },
};

const ANCHOS = [
  { width: 6 },
  { width: 24 },
  { width: 24 },
  { width: 27 },
  { width: 10 },
  { width: 11 },
];

const TITULO_FONT = { name: "Bricolage Grotesque", size: 15, bold: true, color: { argb: "FFF4FBF8" } };
const TEXTO_FONT = { name: "IBM Plex Sans", size: 11 };

function nombreHojaSeguro(base: string, usados: Set<string>): string {
  let limpio = base.replace(/[\\/?*\[\]:]/g, "").trim().slice(0, 26);
  if (!limpio) limpio = "Grupo";
  let final = limpio;
  let i = 2;
  while (usados.has(final.toLowerCase())) {
    final = `${limpio.slice(0, 23)} ${i}`;
    i += 1;
  }
  usados.add(final.toLowerCase());
  return final;
}

function banda(ws: ExcelJS.Worksheet, fila: number, texto: string, sub?: string) {
  ws.mergeCells(`A${fila}:F${fila}`);
  const celda = ws.getCell(`A${fila}`);
  celda.value = texto;
  celda.font = TITULO_FONT;
  celda.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  celda.fill = { type: "pattern", pattern: "solid", fgColor: { argb: INK } };
  ws.getRow(fila).height = 30;
  for (let col = 1; col <= 6; col += 1) {
    ws.getRow(fila).getCell(col).fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: INK },
    };
  }
  if (sub) {
    ws.mergeCells(`A${fila + 1}:F${fila + 1}`);
    const subCelda = ws.getCell(`A${fila + 1}`);
    subCelda.value = sub;
    subCelda.font = { name: "IBM Plex Sans", size: 10.5, italic: true, color: { argb: "FF0E5C48" } };
    subCelda.alignment = { vertical: "middle", indent: 1 };
    subCelda.fill = { type: "pattern", pattern: "solid", fgColor: { argb: PINE_MID } };
    ws.getRow(fila + 1).height = 21;
    for (let col = 1; col <= 6; col += 1) {
      ws.getRow(fila + 1).getCell(col).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: PINE_MID },
      };
    }
  }
}

function filaCabecera(ws: ExcelJS.Worksheet, fila: number, suave = false) {
  const etiquetas = ["N.º", "Nombre", "Apellido", "Estado", "Meta", "Horas"];
  etiquetas.forEach((t, i) => {
    const c = ws.getRow(fila).getCell(i + 1);
    c.value = t;
    c.font = { name: "IBM Plex Sans", size: 11, bold: true, color: { argb: suave ? INK : "FFFFFFFF" } };
    c.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: suave ? INK_SOFT : INK },
    };
    c.border = BORDE;
    c.alignment = {
      vertical: "middle",
      horizontal: i >= 4 ? "center" : i === 0 ? "center" : "left",
      indent: i > 0 && i < 4 ? 1 : 0,
    };
  });
  ws.getRow(fila).height = 22;
}

function filaPersona(ws: ExcelJS.Worksheet, fila: number, idx: number, p: { nombre: string; apellido: string; estadoId: string; horas: number }, zebra: boolean) {
  const est = estadoDe(p.estadoId);
  const valores: (string | number)[] = [
    idx,
    p.nombre,
    p.apellido,
    est.label,
    est.meta > 0 ? est.meta : "—",
    p.horas,
  ];
  valores.forEach((v, i) => {
    const c = ws.getRow(fila).getCell(i + 1);
    c.value = v;
    c.font = { ...TEXTO_FONT, bold: i === 5 };
    c.border = BORDE;
    c.alignment = {
      vertical: "middle",
      horizontal: i === 0 ? "center" : i >= 4 ? "center" : "left",
      indent: i > 0 && i < 4 ? 1 : 0,
    };
    if (zebra) {
      c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: ZEBRA } };
    }
  });
  ws.getRow(fila).height = 20;
}

function filaSubtotal(ws: ExcelJS.Worksheet, fila: number, etiqueta: string, horas: number, fondo = PINE_MID, colorTexto = "FF0E5C48") {
  ws.mergeCells(`A${fila}:E${fila}`);
  const celda = ws.getCell(`A${fila}`);
  celda.value = etiqueta;
  celda.font = { name: "IBM Plex Sans", size: 11, bold: true, color: { argb: colorTexto } };
  celda.alignment = { vertical: "middle", indent: 1 };
  const horasC = ws.getRow(fila).getCell(6);
  horasC.value = horas;
  horasC.font = { name: "IBM Plex Sans", size: 12, bold: true, color: { argb: colorTexto } };
  horasC.alignment = { vertical: "middle", horizontal: "center" };
  for (let col = 1; col <= 6; col += 1) {
    const c = ws.getRow(fila).getCell(col);
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: fondo } };
    c.border = BORDE;
  }
  ws.getRow(fila).height = 23;
}

function filaResumen(ws: ExcelJS.Worksheet, fila: number, etiqueta: string, valor: string, destacado = false) {
  ws.mergeCells(`A${fila}:E${fila}`);
  const celda = ws.getCell(`A${fila}`);
  celda.value = etiqueta;
  celda.font = { name: "IBM Plex Sans", size: 11, bold: destacado };
  celda.alignment = { vertical: "middle", indent: 1 };
  const valorC = ws.getRow(fila).getCell(6);
  valorC.value = valor;
  valorC.font = { name: "IBM Plex Sans", size: destacado ? 12 : 11, bold: true, color: { argb: "FF12745B" } };
  valorC.alignment = { vertical: "middle", horizontal: "center" };
  for (let col = 1; col <= 6; col += 1) {
    ws.getRow(fila).getCell(col).border = BORDE;
    if (destacado) {
      ws.getRow(fila).getCell(col).fill = {
        type: "pattern",
        pattern: "solid",
        fgColor: { argb: GOLD },
      };
    }
  }
  ws.getRow(fila).height = destacado ? 25 : 20;
}

function crearLibro(): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Informe de Servicio";
  wb.created = new Date();
  return wb;
}

function hojaDeGrupo(wb: ExcelJS.Workbook, grupo: Grupo, mes: string) {
  const ws = wb.addWorksheet(nombreHojaSeguro(grupo.nombre, new Set(wb.worksheets.map((w) => w.name.toLowerCase()))), {
    views: [{ showGridLines: false }],
  });
  ws.columns = ANCHOS;
  banda(
    ws,
    1,
    `Informe de Servicio — ${grupo.nombre}`,
    `${formatoMes(mes)}  ·  ${grupo.personas.length} integrantes  ·  ${fmtNum(horasGrupo(grupo))} horas`,
  );
  filaCabecera(ws, 4);
  let f = 5;
  grupo.personas.forEach((p, i) => {
    filaPersona(ws, f, i + 1, p, i % 2 === 1);
    f += 1;
  });
  if (grupo.personas.length === 0) {
    ws.mergeCells(`A${f}:F${f}`);
    const c = ws.getCell(`A${f}`);
    c.value = "Sin integrantes registrados";
    c.font = { ...TEXTO_FONT, italic: true, color: { argb: "FF8296B1" } };
    c.alignment = { vertical: "middle", indent: 1 };
    c.border = BORDE;
    f += 1;
  }
  filaSubtotal(ws, f, `Total ${grupo.nombre}`, horasGrupo(grupo));
}

function hojaGeneral(wb: ExcelJS.Workbook, data: AppData) {
  const ws = wb.addWorksheet("Informe General", { views: [{ showGridLines: false }] });
  ws.columns = ANCHOS;
  const personas = totalPersonas(data.grupos);
  const horas = totalHoras(data.grupos);
  banda(
    ws,
    1,
    "Informe General de Servicio",
    `${formatoMes(data.mes)}  ·  ${data.grupos.length} grupos  ·  ${personas} publicadores  ·  ${fmtNum(horas)} horas`,
  );

  let f = 4;
  data.grupos.forEach((g, gi) => {
    ws.mergeCells(`A${f}:E${f}`);
    const cab = ws.getCell(`A${f}`);
    cab.value = `${g.nombre}  (${g.personas.length} integrantes)`;
    cab.font = { name: "Bricolage Grotesque", size: 12, bold: true, color: { argb: "FFF4FBF8" } };
    cab.alignment = { vertical: "middle", indent: 1 };
    const hCab = ws.getRow(f).getCell(6);
    hCab.value = `${fmtNum(horasGrupo(g))} h`;
    hCab.font = { name: "IBM Plex Sans", size: 11, bold: true, color: { argb: "FFF4FBF8" } };
    hCab.alignment = { vertical: "middle", horizontal: "center" };
    for (let col = 1; col <= 6; col += 1) {
      ws.getRow(f).getCell(col).fill = { type: "pattern", pattern: "solid", fgColor: { argb: PINE } };
    }
    ws.getRow(f).height = 24;
    f += 1;

    filaCabecera(ws, f, true);
    f += 1;

    if (g.personas.length === 0) {
      ws.mergeCells(`A${f}:F${f}`);
      const c = ws.getCell(`A${f}`);
      c.value = "Sin integrantes registrados";
      c.font = { ...TEXTO_FONT, italic: true, color: { argb: "FF8296B1" } };
      c.alignment = { vertical: "middle", indent: 1 };
      c.border = BORDE;
      f += 1;
    } else {
      g.personas.forEach((p, i) => {
        filaPersona(ws, f, i + 1, p, i % 2 === 1);
        f += 1;
      });
    }
    filaSubtotal(ws, f, `Subtotal ${g.nombre}`, horasGrupo(g), gi % 2 === 0 ? PINE_MID : PINE_SOFT);
    f += 2; // separador
  });

  const { opciones } = data;
  if (opciones.totalHoras || opciones.promedioGrupo || opciones.promedioIndividuo) {
    ws.mergeCells(`A${f}:F${f}`);
    const titulo = ws.getCell(`A${f}`);
    titulo.value = "Resumen general";
    titulo.font = { name: "Bricolage Grotesque", size: 12, bold: true, color: { argb: "FFFFFFFF" } };
    titulo.alignment = { vertical: "middle", indent: 1 };
    for (let col = 1; col <= 6; col += 1) {
      ws.getRow(f).getCell(col).fill = { type: "pattern", pattern: "solid", fgColor: { argb: INK } };
    }
    ws.getRow(f).height = 24;
    f += 1;

    if (opciones.totalHoras) {
      filaResumen(ws, f, "Horas totales (suma de todos los grupos)", `${fmtNum(horas)} h`, true);
      f += 1;
    }
    if (opciones.promedioGrupo) {
      data.grupos.forEach((g) => {
        filaResumen(ws, f, `${g.nombre} — ${g.personas.length} integrantes`, `${fmtNum(horasGrupo(g))} h`);
        f += 1;
      });
      filaResumen(ws, f, `Promedio por grupo (${data.grupos.length} grupos)`, `${fmtNum(promedio(horas, data.grupos.length))} h`, true);
      f += 1;
    }
    if (opciones.promedioIndividuo) {
      filaResumen(
        ws,
        f,
        `Promedio por individuo (${personas} publicadores)`,
        `${fmtNum(promedio(horas, personas))} h`,
        true,
      );
      f += 1;
    }
  }
}

function guardar(wb: ExcelJS.Workbook, nombre: string) {
  return wb.xlsx.writeBuffer().then((buffer) => {
    descargarBlob(
      new Blob([buffer as unknown as BlobPart], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      nombre,
    );
  });
}

export function exportarExcelGeneral(data: AppData): Promise<void> {
  const wb = crearLibro();
  hojaGeneral(wb, data);
  data.grupos.forEach((g) => hojaDeGrupo(wb, g, data.mes));
  return guardar(wb, `informe-servicio-${data.mes}.xlsx`);
}

export function exportarExcelGrupo(grupo: Grupo, mes: string): Promise<void> {
  const wb = crearLibro();
  hojaDeGrupo(wb, grupo, mes);
  return guardar(wb, `informe-${grupo.nombre.toLowerCase().replace(/\s+/g, "-")}-${mes}.xlsx`);
}
