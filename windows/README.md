# Aplicación de escritorio para Windows

Programa de escritorio de **Control Docente** para PC con Windows. Es una ventana
dedicada (hecha con [Electron](https://www.electronjs.org/)) que abre la misma
aplicación publicada en la web, sin la barra del navegador y con su propio icono.

Como el backend y la base de datos están en la nube, el programa **necesita
conexión a internet** para funcionar. Al cargar la web publicada, siempre muestra
la versión más reciente sin tener que volver a generar el `.exe`.

## Requisitos

- [Node.js](https://nodejs.org/) instalado.
- Para **generar** el `.exe`, basta una Mac o una PC con Windows (ver abajo).
- Para **usar** el `.exe`, una PC con Windows de 64 bits.

## Probar en esta computadora

```bash
cd windows
npm install
npm start
```

Se abre la ventana de la aplicación. Esto sirve para probar en Mac o Windows antes
de generar el instalable.

## Opción A: generar el instalador (Setup.exe) — recomendado

```bash
cd windows
npm install
npm run dist:win
```

Queda el archivo **`windows/dist-installer/Control Docente Setup 1.0.0.exe`**. Es un
instalador clásico de Windows (NSIS): al ejecutarlo deja elegir la carpeta, crea el
acceso directo en el escritorio y en el menú de inicio, y aparece en "Agregar o
quitar programas" para desinstalarlo. Se puede generar tanto desde Mac como desde
Windows.

## Opción B: versión portátil (carpeta con el .exe)

```bash
cd windows
npm install
npm run build:win
```

Queda una carpeta en `windows/dist/Control Docente-win32-x64/`. Dentro está
**`Control Docente.exe`**. Para entregarla, se comprime esa carpeta completa en un ZIP;
en la PC con Windows se descomprime y se abre el `.exe`. No necesita instalación, pero
la carpeta debe viajar completa (el `.exe` solo no funciona).

## Cambiar la dirección de la aplicación

Por defecto abre `https://kilan002.github.io/Control-de-asistencia-/`. Para apuntar
a otra dirección sin volver a generar el programa, se define la variable de entorno
`CONTROL_DOCENTE_URL` antes de abrirlo.
