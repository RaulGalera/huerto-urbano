const { app, BrowserWindow, protocol, net, session, shell, Menu } = require('electron');
const path = require('path');
const { pathToFileURL } = require('url');

const ESQUEMA = 'app';
const HOST = 'huerto';
const PERMISOS = ['geolocation'];
const raiz = app.isPackaged ? path.join(process.resourcesPath, 'web') : path.join(__dirname, '..', 'dist');

protocol.registerSchemesAsPrivileged([
  {
    scheme: ESQUEMA,
    privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true, stream: true },
  },
]);

function archivoDe(url) {
  const ruta = decodeURIComponent(new URL(url).pathname);
  const archivo = path.normalize(path.join(raiz, ruta));
  if (archivo !== raiz && !archivo.startsWith(raiz + path.sep)) return null;
  return archivo;
}

async function servir(peticion) {
  const archivo = archivoDe(peticion.url);
  if (!archivo) return new Response('', { status: 403 });
  const r = await net.fetch(pathToFileURL(archivo).toString()).catch(() => null);
  if (r && r.ok) return r;
  return net.fetch(pathToFileURL(path.join(raiz, 'index.html')).toString());
}

function esExterna(url) {
  return /^(https:|mailto:)/.test(url);
}

function limitarPermisos(sesion) {
  sesion.setPermissionRequestHandler((_, permiso, responder) => responder(PERMISOS.includes(permiso)));
  sesion.setPermissionCheckHandler((_, permiso) => PERMISOS.includes(permiso));
}

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1200,
    height: 820,
    minWidth: 380,
    minHeight: 600,
    title: 'Huerto Urbano',
    icon: path.join(__dirname, 'icono.png'),
    backgroundColor: '#ffffff',
    autoHideMenuBar: true,
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true },
  });
  ventana.once('ready-to-show', () => ventana.show());
  ventana.webContents.setWindowOpenHandler(({ url }) => {
    if (esExterna(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  ventana.webContents.on('will-navigate', (e, url) => {
    if (url.startsWith(ESQUEMA + '://' + HOST + '/')) return;
    e.preventDefault();
    if (esExterna(url)) shell.openExternal(url);
  });
  ventana.loadURL(ESQUEMA + '://' + HOST + '/');
  return ventana;
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => {
    const [ventana] = BrowserWindow.getAllWindows();
    if (!ventana) return;
    if (ventana.isMinimized()) ventana.restore();
    ventana.focus();
  });

  app.whenReady().then(() => {
    Menu.setApplicationMenu(null);
    limitarPermisos(session.defaultSession);
    protocol.handle(ESQUEMA, servir);
    crearVentana();
    app.on('activate', () => {
      if (BrowserWindow.getAllWindows().length === 0) crearVentana();
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') app.quit();
  });
}
