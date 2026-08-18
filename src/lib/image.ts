import { estadoDe, horasGrupo, totalHoras, totalPersonas, type Grupo, type Opciones } from "../types";
import { fmtNum, formatoMes, hoyTexto, promedio } from "./format";

const INK = "#17253B";
const INK_MED = "#33486A";
const INK_SOFT = "#8296B1";
const PINE = "#12745B";
const PINE_DARK = "#0E5C48";
const PINE_BG = "#DCEFE7";
const PINE_LIGHT = "#EEF7F2";
const GOLD = "#E2A33D";
const ZEBRA = "#F4F7F4";
const LINE = "#E3E9E3";

const DISPLAY = '"Bricolage Grotesque"';
const BODY = '"IBM Plex Sans"';

export interface ParamsInforme {
  grupos: Grupo[];
  mes: string;
  opciones: Opciones;
  titulo: string;
}

async function cargarFuentes() {
  const cargas = [
    `800 30px ${DISPLAY}`,
    `700 19px ${DISPLAY}`,
    `700 17px ${DISPLAY}`,
    `600 15px ${BODY}`,
    `400 15px ${BODY}`,
    `700 15px ${BODY}`,
    `700 12px ${BODY}`,
  ].map((f) => document.fonts.load(f));
  await Promise.all([...cargas, document.fonts.ready]);
}

function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

interface Col {
  x: number;
  w: number;
}

function columnas(pad: number, contentW: number) {
  const num = 46;
  const estado = 240;
  const meta = 84;
  const horas = 118;
  const flex = (contentW - num - estado - meta - horas) / 2;
  let x = pad;
  const cols: Record<"num" | "nombre" | "apellido" | "estado" | "meta" | "horas", Col> = {
    num: { x, w: num },
    nombre: { x: (x += num), w: flex },
    apellido: { x: (x += flex), w: flex },
    estado: { x: (x += flex), w: estado },
    meta: { x: (x += estado), w: meta },
    horas: { x: (x += meta), w: horas },
  };
  return cols;
}

export async function renderInformePNG(p: ParamsInforme): Promise<Blob> {
  await cargarFuentes();

  const W = 1240;
  const pad = 56;
  const contentW = W - pad * 2;
  const cols = columnas(pad, contentW);

  const chips: string[] = [];
  if (p.opciones.totalHoras) chips.push("Horas totales");
  if (p.opciones.promedioGrupo) chips.push("Promedio por grupo");
  if (p.opciones.promedioIndividuo) chips.push("Promedio por individuo");

  const horas = totalHoras(p.grupos);
  const personas = totalPersonas(p.grupos);
  const cualquierOpcion = chips.length > 0;

  // ---- cálculo de altura ----
  let H = 146; // banda superior
  H += chips.length ? 54 : 26;
  for (const g of p.grupos) {
    H += 46 + 44 + Math.max(g.personas.length, 1) * 40 + 46 + 28;
  }
  if (cualquierOpcion) {
    H += 58;
    if (p.opciones.totalHoras) H += 86;
    if (p.opciones.promedioGrupo) H += 30 + p.grupos.length * 40 + 48;
    if (p.opciones.promedioIndividuo) H += 86;
  }
  H += 118; // pie con firma

  const canvas = document.createElement("canvas");
  canvas.width = W * 2;
  canvas.height = H * 2;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas no disponible");
  ctx.scale(2, 2);
  ctx.textBaseline = "middle";

  // fondo
  ctx.fillStyle = "#FFFFFF";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#E1E7E1";
  ctx.lineWidth = 2;
  ctx.strokeRect(1, 1, W - 2, H - 2);

  // ---- cabecera ----
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, W, 140);
  ctx.fillStyle = PINE;
  ctx.fillRect(0, 140, W, 6);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = `800 30px ${DISPLAY}`;
  ctx.fillText(p.titulo, pad, 58);

  ctx.fillStyle = "#A9B8CD";
  ctx.font = `400 15px ${BODY}`;
  ctx.fillText(
    `${formatoMes(p.mes)}   ·   ${p.grupos.length} ${p.grupos.length === 1 ? "grupo" : "grupos"}   ·   ${personas} publicadores   ·   ${fmtNum(horas)} horas`,
    pad,
    94,
  );

  // marca esquina
  ctx.fillStyle = GOLD;
  ctx.font = `700 11px ${BODY}`;
  const marca = "REGISTRO DE SERVICIO DEL CAMPO";
  ctx.fillText(marca, W - pad - ctx.measureText(marca).width, 50);
  ctx.fillStyle = PINE_BG;
  ctx.fillRect(W - pad - 64, 68, 64, 4);
  ctx.fillStyle = GOLD;
  ctx.fillRect(W - pad - 64, 68, 26, 4);

  let y = 146 + (chips.length ? 14 : 20);

  // ---- chips de opciones ----
  if (chips.length) {
    let cx = pad;
    ctx.font = `600 12.5px ${BODY}`;
    for (const chip of chips) {
      const w = ctx.measureText(chip).width + 40;
      rr(ctx, cx, y, w, 30, 15);
      ctx.fillStyle = PINE_LIGHT;
      ctx.fill();
      ctx.strokeStyle = PINE_BG;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.fillStyle = PINE;
      ctx.beginPath();
      ctx.arc(cx + 16, y + 15, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#FFFFFF";
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(cx + 13.6, y + 15);
      ctx.lineTo(cx + 15.4, y + 17);
      ctx.lineTo(cx + 18.6, y + 12.8);
      ctx.stroke();
      ctx.fillStyle = PINE_DARK;
      ctx.fillText(chip, cx + 28, y + 15.5);
      cx += w + 10;
    }
    y += 54;
  }

  // ---- grupos ----
  const maxHorasGrupo = Math.max(...p.grupos.map((g) => horasGrupo(g)), 1);

  p.grupos.forEach((g) => {
    const hGrupo = horasGrupo(g);

    // título de grupo
    ctx.fillStyle = PINE;
    rr(ctx, pad, y + 4, 6, 22, 3);
    ctx.fill();
    ctx.fillStyle = INK;
    ctx.font = `700 19px ${DISPLAY}`;
    ctx.fillText(g.nombre, pad + 18, y + 16);
    ctx.fillStyle = INK_SOFT;
    ctx.font = `600 13px ${BODY}`;
    const der = `${g.personas.length} integrantes  ·  ${fmtNum(hGrupo)} h`;
    ctx.fillText(der, W - pad - ctx.measureText(der).width, y + 16);
    y += 46;

    // cabecera de tabla
    ctx.fillStyle = INK;
    ctx.fillRect(pad, y, contentW, 44);
    ctx.fillStyle = "#FFFFFF";
    ctx.font = `700 12px ${BODY}`;
    const centrado = (texto: string, col: Col, cy: number) => {
      ctx.fillText(texto, col.x + col.w / 2 - ctx.measureText(texto).width / 2, cy);
    };
    const derecha = (texto: string, col: Col, cy: number) => {
      ctx.fillText(texto, col.x + col.w - 14 - ctx.measureText(texto).width, cy);
    };
    centrado("N.º", cols.num, y + 22);
    ctx.textAlign = "left";
    ctx.fillText("NOMBRE", cols.nombre.x + 14, y + 22);
    ctx.fillText("APELLIDO", cols.apellido.x + 14, y + 22);
    ctx.fillText("ESTADO", cols.estado.x + 14, y + 22);
    centrado("META", cols.meta, y + 22);
    derecha("HORAS", cols.horas, y + 22);
    y += 44;

    // filas
    if (g.personas.length === 0) {
      ctx.fillStyle = ZEBRA;
      ctx.fillRect(pad, y, contentW, 40);
      ctx.strokeStyle = LINE;
      ctx.lineWidth = 1;
      ctx.strokeRect(pad, y, contentW, 40);
      ctx.fillStyle = INK_SOFT;
      ctx.font = `italic 400 14px ${BODY}`;
      ctx.fillText("Sin integrantes registrados", pad + 14, y + 20);
      y += 40;
    } else {
      g.personas.forEach((per, i) => {
        const est = estadoDe(per.estadoId);
        if (i % 2 === 1) {
          ctx.fillStyle = ZEBRA;
          ctx.fillRect(pad, y, contentW, 40);
        }
        ctx.strokeStyle = LINE;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(pad, y + 40);
        ctx.lineTo(pad + contentW, y + 40);
        ctx.stroke();

        ctx.fillStyle = INK_SOFT;
        ctx.font = `400 13px ${BODY}`;
        centrado(String(i + 1), cols.num, y + 19);

        ctx.fillStyle = INK;
        ctx.font = `600 14.5px ${BODY}`;
        ctx.fillText(per.nombre, cols.nombre.x + 14, y + 19);
        ctx.font = `400 14.5px ${BODY}`;
        ctx.fillStyle = INK_MED;
        ctx.fillText(per.apellido, cols.apellido.x + 14, y + 19);
        ctx.font = `500 13px ${BODY}`;
        ctx.fillStyle = INK_MED;
        ctx.fillText(est.corto, cols.estado.x + 14, y + 19);
        ctx.fillStyle = INK_SOFT;
        centrado(est.meta > 0 ? `${est.meta} h` : "—", cols.meta, y + 19);

        ctx.fillStyle = INK;
        ctx.font = `700 15px ${BODY}`;
        derecha(fmtNum(per.horas), cols.horas, y + 15);

        // mini barra de progreso
        if (est.meta > 0) {
          const pct = Math.min(per.horas / est.meta, 1);
          const bw = cols.horas.w - 28;
          const bx = cols.horas.x + 14;
          rr(ctx, bx, y + 27, bw, 4, 2);
          ctx.fillStyle = "#E6ECE6";
          ctx.fill();
          if (pct > 0) {
            rr(ctx, bx, y + 27, Math.max(bw * pct, 4), 4, 2);
            ctx.fillStyle = pct >= 1 ? PINE : GOLD;
            ctx.fill();
          }
        }
        y += 40;
      });
    }

    // subtotal
    ctx.fillStyle = PINE_BG;
    ctx.fillRect(pad, y, contentW, 46);
    ctx.fillStyle = PINE_DARK;
    ctx.font = `700 14px ${BODY}`;
    ctx.fillText(`Subtotal ${g.nombre}`, pad + 14, y + 23);
    ctx.font = `700 16px ${BODY}`;
    derecha(`${fmtNum(hGrupo)} h`, cols.horas, y + 23);
    y += 46 + 28;
  });

  // ---- resumen ----
  if (cualquierOpcion) {
    ctx.fillStyle = INK;
    ctx.font = `700 17px ${DISPLAY}`;
    ctx.fillText("Resumen general", pad, y + 8);
    ctx.fillStyle = GOLD;
    ctx.fillRect(pad, y + 26, 40, 4);
    ctx.fillStyle = PINE_BG;
    ctx.fillRect(pad + 40, y + 26, contentW - 40, 4);
    y += 58;

    if (p.opciones.totalHoras) {
      ctx.fillStyle = INK_SOFT;
      ctx.font = `700 11.5px ${BODY}`;
      ctx.fillText("HORAS TOTALES — SUMA DE TODOS LOS GRUPOS", pad, y + 4);
      ctx.fillStyle = PINE;
      ctx.font = `800 42px ${DISPLAY}`;
      const numTotal = `${fmtNum(horas)} h`;
      const anchoTotal = ctx.measureText(numTotal).width;
      ctx.fillText(numTotal, pad, y + 48);
      ctx.fillStyle = INK_SOFT;
      ctx.font = `400 13px ${BODY}`;
      const nota = `${p.grupos.length} ${p.grupos.length === 1 ? "grupo" : "grupos"} · ${personas} publicadores`;
      ctx.fillText(nota, pad + anchoTotal + 26, y + 52);
      y += 86;
    }

    if (p.opciones.promedioGrupo) {
      ctx.fillStyle = INK_SOFT;
      ctx.font = `700 11.5px ${BODY}`;
      ctx.fillText("PROMEDIO POR GRUPO", pad, y + 2);
      y += 26;
      p.grupos.forEach((g) => {
        const hG = horasGrupo(g);
        ctx.fillStyle = INK;
        ctx.font = `600 14px ${BODY}`;
        ctx.fillText(g.nombre, pad, y + 14);
        const val = `${fmtNum(hG)} h`;
        ctx.font = `700 14px ${BODY}`;
        ctx.fillText(val, W - pad - ctx.measureText(val).width, y + 14);
        const bx = pad + 170;
        const bw = W - pad - 170 - 90;
        rr(ctx, bx, y + 9, bw, 9, 4.5);
        ctx.fillStyle = "#E6ECE6";
        ctx.fill();
        const pct = hG / maxHorasGrupo;
        if (pct > 0) {
          rr(ctx, bx, y + 9, Math.max(bw * pct, 9), 9, 4.5);
          ctx.fillStyle = PINE;
          ctx.fill();
        }
        y += 40;
      });
      ctx.fillStyle = PINE_LIGHT;
      rr(ctx, pad, y, contentW, 40, 8);
      ctx.fill();
      ctx.fillStyle = PINE_DARK;
      ctx.font = `700 14px ${BODY}`;
      ctx.fillText(`Promedio por grupo (${p.grupos.length})`, pad + 14, y + 20);
      const promG = `${fmtNum(promedio(horas, p.grupos.length))} h`;
      ctx.fillText(promG, W - pad - 14 - ctx.measureText(promG).width, y + 20);
      y += 48 + 12;
    }

    if (p.opciones.promedioIndividuo) {
      ctx.fillStyle = INK_SOFT;
      ctx.font = `700 11.5px ${BODY}`;
      ctx.fillText("PROMEDIO POR INDIVIDUO", pad, y + 4);
      ctx.fillStyle = INK;
      ctx.font = `800 42px ${DISPLAY}`;
      const promI = `${fmtNum(promedio(horas, personas))} h`;
      const anchoPromI = ctx.measureText(promI).width;
      ctx.fillText(promI, pad, y + 48);
      ctx.fillStyle = INK_SOFT;
      ctx.font = `400 13px ${BODY}`;
      ctx.fillText(`entre ${personas} publicadores`, pad + anchoPromI + 26, y + 52);
      y += 86;
    }
  }

  // ---- pie ----
  ctx.strokeStyle = LINE;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(pad, H - 92);
  ctx.lineTo(W - pad, H - 92);
  ctx.stroke();
  ctx.fillStyle = INK_SOFT;
  ctx.font = `400 12.5px ${BODY}`;
  ctx.fillText(`Generado el ${hoyTexto()}`, pad, H - 60);
  ctx.fillText("Los datos se registran en este dispositivo.", pad, H - 38);

  const fx = W - pad - 220;
  ctx.strokeStyle = INK_MED;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(fx, H - 52);
  ctx.lineTo(fx + 220, H - 52);
  ctx.stroke();
  ctx.fillStyle = INK_MED;
  ctx.font = `600 12.5px ${BODY}`;
  const sec = "Secretario";
  ctx.fillText(sec, fx + 110 - ctx.measureText(sec).width / 2, H - 36);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => {
      if (blob) resolve(blob);
      else reject(new Error("No se pudo generar la imagen"));
    }, "image/png");
  });
}
