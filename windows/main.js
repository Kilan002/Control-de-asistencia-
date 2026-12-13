const { app, BrowserWindow, shell, Menu } = require('electron');
const path = require('path');

const APP_URL = process.env.CONTROL_DOCENTE_URL || 'https://kilan002.github.io/Control-de-asistencia-/';
const APP_ORIGIN = new URL(APP_URL).origin;
const modoSmoke = process.argv.includes('--smoke');

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1100,
    height: 820,
    minWidth: 480,
    minHeight: 640,
    backgroundColor: '#14532d',
    show: false,
    title: 'Control Docente',
    icon: path.join(__dirname, 'icono.png'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      spellcheck: false
    }
  });

  Menu.setApplicationMenu(null);
  ventana.loadURL(APP_URL);
  ventana.once('ready-to-show', () => ventana.show());

  // Los enlaces externos se abren en el navegador del sistema, no dentro de la app.
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });

  // Solo se navega dentro del sitio de la aplicación; cualquier otro destino va al navegador.
  ventana.webContents.on('will-navigate', (evento, url) => {
    if (new URL(url).origin !== APP_ORIGIN) {
      evento.preventDefault();
      shell.openExternal(url);
    }
  });

  if (modoSmoke) {
    ventana.webContents.on('did-finish-load', () => {
      console.log('SMOKE_OK cargó ' + APP_URL);
      app.quit();
    });
    ventana.webContents.on('did-fail-load', (e, codigo, desc) => {
      console.error('SMOKE_FAIL ' + codigo + ' ' + desc);
      app.exit(1);
    });
  }

  return ventana;
}

app.whenReady().then(() => {
  crearVentana();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) crearVentana();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
