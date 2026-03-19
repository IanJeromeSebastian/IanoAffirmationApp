const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("electronAPI", {
  closeApp: () => ipcRenderer.send("close-app"),
  minimizeApp: () => ipcRenderer.send('minimize-window'),
  sendNotification: (data) => ipcRenderer.send('send-notification', data),
});