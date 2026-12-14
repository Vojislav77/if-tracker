import { contextBridge, ipcRenderer } from 'electron';

contextBridge.exposeInMainWorld('ifTrackerApi', {
  isElectron: true,
  showNotification: (title: string, body: string) =>
    ipcRenderer.invoke('notify:show', title, body) as Promise<boolean>,
  exportCsv: (csvContent: string, defaultName: string) =>
    ipcRenderer.invoke('export:csv', csvContent, defaultName) as Promise<{
      saved: boolean;
      filePath?: string;
    }>,
  setThemeBackground: (theme: 'light' | 'dark') =>
    ipcRenderer.invoke('window:setThemeBackground', theme) as Promise<void>,
});
