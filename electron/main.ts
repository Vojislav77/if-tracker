import { app, BrowserWindow, dialog, ipcMain, Menu, Notification } from 'electron';
import fs from 'fs';
import path from 'path';

let mainWindow: BrowserWindow | null = null;

function resolveIconPath(): string {
  const candidates = [
    path.join(__dirname, '..', 'assets', 'icon.png'),
    path.join(process.resourcesPath || '', 'assets', 'icon.png'),
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  return candidates[0];
}

function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1020,
    height: 700,
    minWidth: 520,
    minHeight: 620,
    title: 'IF Tracker',
    icon: resolveIconPath(),
    backgroundColor: '#f4f5f8',
    autoHideMenuBar: true,
    show: false,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
  });

  Menu.setApplicationMenu(null);

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  const devUrl =
    process.env.VITE_DEV_SERVER_URL ||
    (process.env.NODE_ENV === 'development' ? 'http://localhost:5173' : '');

  if (devUrl) {
    mainWindow.loadURL(devUrl);
  } else {
    mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.setAppUserModelId('com.vojislav77.iftracker');

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

ipcMain.handle('notify:show', (_event, title: string, body: string) => {
  if (Notification.isSupported()) {
    const icon = resolveIconPath();
    new Notification({
      title,
      body,
      icon: fs.existsSync(icon) ? icon : undefined,
    }).show();
    return true;
  }
  return false;
});

ipcMain.handle('export:csv', async (_event, csvContent: string, defaultName: string) => {
  if (!mainWindow) return { saved: false };
  const result = await dialog.showSaveDialog(mainWindow, {
    title: 'Export Fasting History',
    defaultPath: defaultName,
    filters: [{ name: 'CSV Files', extensions: ['csv'] }],
  });
  if (result.canceled || !result.filePath) {
    return { saved: false };
  }
  fs.writeFileSync(result.filePath, csvContent, 'utf-8');
  return { saved: true, filePath: result.filePath };
});

ipcMain.handle('window:setThemeBackground', (_event, theme: 'light' | 'dark') => {
  if (!mainWindow) return;
  mainWindow.setBackgroundColor(theme === 'dark' ? '#191c22' : '#f4f5f8');
});
