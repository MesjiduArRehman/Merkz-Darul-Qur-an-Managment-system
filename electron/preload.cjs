const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('desktop', {
  loadDatabase: () => ipcRenderer.invoke('database:load'),
  saveDatabase: (data) => ipcRenderer.invoke('database:save', data),
  exportPdf: (title) => ipcRenderer.invoke('pdf:export', title),
  printPage: () => ipcRenderer.invoke('print:page'),
  getDatabaseLocation: () => ipcRenderer.invoke('database:location'),
  openDatabaseFolder: () => ipcRenderer.invoke('database:open-folder'),
  backupDatabase: () => ipcRenderer.invoke('database:backup'),
  restoreDatabase: () => ipcRenderer.invoke('database:restore'),
})
