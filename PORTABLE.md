# Informe de Servicio — Guía de instalación portable

La aplicación está compilada en la carpeta **`dist/`**. Es una **PWA**: se puede
instalar como aplicación de escritorio en **Windows** y como app de pantalla
completa en **Android**, y funciona **sin conexión** después de la primera carga.

> ⚠️ No abras `dist/index.html` con doble clic: la app necesita servirse por HTTP.
> Usa el lanzador `iniciar-app.bat` (Windows) o cualquier servidor estático.

---

## 1 · En Windows (app instalable)

1. Copia **todo el proyecto** (o al menos `dist/` + `iniciar-app.bat`) al equipo.
2. Instala [Node.js LTS](https://nodejs.org) si no lo tienes (también sirve Python 3).
3. Haz doble clic en **`iniciar-app.bat`**.
   - Se abre `http://localhost:4173` en tu navegador.
4. Dentro de la app pulsa el botón dorado **«Instalar app»**
   (o en Edge: `⋯ → Aplicaciones → Instalar Informe de Servicio`;
   en Chrome: icono de instalación a la derecha de la barra de direcciones).
5. Confirma. La app queda en el **menú Inicio** y en el escritorio, con ventana
   propia. La próxima vez ábrela directamente desde ahí — **funciona offline**.

### Versión USB (sin instalar nada más)
- Lleva la carpeta `dist/` en una memoria USB.
- En cualquier PC con Node.js: `npx serve dist -l 4173` y abre `http://localhost:4173`.
- Con Python: `python -m http.server 4173 --directory dist`.

---

## 2 · En Android (app en la pantalla de inicio)

### Opción A — Publicar la carpeta `dist/` (recomendada, 2 minutos)
1. En tu PC entra en **https://app.netlify.com/drop** (gratis; alternativas:
   GitHub Pages, Cloudflare Pages, Vercel).
2. Arrastra la carpeta **`dist/`** a la página. Obtienes una URL `https://…`.
3. Abre esa URL en **Chrome** en el teléfono.
4. Pulsa **«Instalar app»** dentro de la aplicación, o
   `⋮ → Instalar aplicación` (en versiones antiguas: «Añadir a pantalla de inicio»).
5. El icono aparece en tu pantalla de inicio; se abre a pantalla completa y
   **funciona sin conexión**.

### Opción B — Sin internet, por cable USB (avanzada)
1. En el teléfono: activa **Opciones de desarrollador → Depuración USB**.
2. En la PC corre `iniciar-app.bat` (la app queda en `http://localhost:4173`).
3. Conecta el teléfono y ejecuta: `adb reverse tcp:4173 tcp:4173`
   (necesitas [Platform Tools](https://developer.android.com/tools/releases/platform-tools)).
4. En Chrome del teléfono abre **`http://localhost:4173`** e instálala igual que arriba.

---

## 3 · Llevar tus datos de un dispositivo a otro

Cada dispositivo guarda sus propios registros (almacenamiento local del navegador).
Para moverlos:

1. En el equipo de origen: pie de página → **«Respaldar»** → se descarga un
   archivo `respaldo-informe-servicio-AAAA-MM-DD.json`.
2. Copia ese archivo al otro equipo (USB, correo, WhatsApp…).
3. En el equipo de destino: pie de página → **«Restaurar»** → elige el archivo.

---

## 4 · Actualizar la aplicación

1. Tras cualquier cambio en el código: `npm run build` (regenera `dist/`).
2. Vuelve a servir o publicar la nueva carpeta `dist/`.
3. El service worker se actualiza solo en la siguiente visita; la app instalada
   muestra la versión nueva al reabrirla.

---

## Resolución de problemas

| Síntoma | Solución |
| --- | --- |
| El navegador muestra una página en blanco al abrir el archivo directamente | Sirve la carpeta con `iniciar-app.bat` o `npx serve dist` |
| No aparece «Instalar app» | Ya está instalada, o el navegador no ofrece instalación (Firefox no la soporta): usa Edge o Chrome |
| En Android pide cuenta en Netlify | Usa modo incógnito o crea una cuenta gratuita; la URL sigue funcionando igual |
| Olvidé mis datos en otro navegador | Los datos viven en el navegador/dispositivo; usa «Respaldar / Restaurar» para moverlos |
