import { app, BrowserWindow, dialog, Menu, shell } from 'electron';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import { startServer } from '../build/server.mjs';

const root = fileURLToPath(new URL('../', import.meta.url));
const smokeTest = process.argv.includes('--smoke-test');
const port = smokeTest ? 39183 : 39182;
const origin = `http://127.0.0.1:${port}`;
let server;

async function openConfiguration() {
  const directory = app.getPath('userData');
  await mkdir(directory, { recursive: true });
  const file = path.join(directory, '.env');
  try {
    await writeFile(file, '# Opcional: clave propia de Gemini para imágenes y audio\nGEMINI_API_KEY=\n', { flag: 'wx' });
  } catch (error) {
    if (error.code !== 'EEXIST') throw error;
  }
  const message = await shell.openPath(directory);
  if (message) throw new Error(message);
}

async function startDesktop() {
  loadEnv({ path: path.join(app.getPath('userData'), '.env'), quiet: true });
  server = await startServer({ port, webRoot: path.join(root, 'dist') });

  Menu.setApplicationMenu(Menu.buildFromTemplate([
    {
      label: 'MarkItDown Studio',
      submenu: [
        { label: 'Abrir configuración de Gemini', click: () => openConfiguration().catch(error => dialog.showErrorBox('Configuración', error.message)) },
        { type: 'separator' }, { role: 'quit' },
      ],
    },
    { role: 'editMenu' },
  ]));

  const window = new BrowserWindow({
    title: 'MarkItDown Studio', width: 1160, height: 840, minWidth: 760, minHeight: 520,
    show: false, webPreferences: { contextIsolation: true, sandbox: true, nodeIntegration: false },
  });
  window.webContents.on('will-navigate', (event, url) => {
    if (new URL(url).origin !== origin) event.preventDefault();
  });
  window.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });
  await window.loadURL(origin);
  if (!smokeTest) {
    window.show();
    return;
  }

  const authorVisible = await window.webContents.executeJavaScript(`
    new Promise(resolve => {
      const ready = () => document.body?.innerText.includes('Autor: Javier Almeida');
      const timer = setInterval(() => { if (ready()) { clearInterval(timer); resolve(true); } }, 50);
      setTimeout(() => { clearInterval(timer); resolve(ready()); }, 8000);
    })
  `);
  const csv = new FormData();
  csv.set('file', new Blob(['Nombre,Nota\nE01,0'], { type: 'text/csv' }), 'prueba.csv');
  const response = await fetch(`${origin}/api/convert`, { method: 'POST', body: csv, signal: AbortSignal.timeout(8000) });
  if (!authorVisible || !response.ok || !(await response.json()).markdown?.includes('| E01 | 0 |')) {
    throw new Error('La interfaz o la conversión local no pasó la prueba.');
  }
  const pdf = new FormData();
  pdf.set('file', new Blob([await readFile(path.join(root, 'desktop', 'smoke.pdf'))], { type: 'application/pdf' }), 'prueba.pdf');
  const pdfResponse = await fetch(`${origin}/api/convert`, { method: 'POST', body: pdf, signal: AbortSignal.timeout(15000) });
  if (!pdfResponse.ok || !(await pdfResponse.json()).markdown?.includes('Prueba local de conversion PDF')) {
    throw new Error('La conversión local de PDF no pasó la prueba.');
  }
  app.exit(0);
}

if (!app.requestSingleInstanceLock()) {
  app.quit();
} else {
  app.on('second-instance', () => BrowserWindow.getAllWindows()[0]?.focus());
  app.on('window-all-closed', () => app.quit());
  app.on('before-quit', () => {
    server?.closeAllConnections();
    server?.close();
  });
  app.whenReady().then(startDesktop).catch(error => {
    console.error(error);
    if (!smokeTest) dialog.showErrorBox('MarkItDown Studio', error.message);
    app.exit(1);
  });
}
