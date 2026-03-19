/* eslint-disable no-unused-vars */
const { app, BrowserWindow, Tray, Menu, Notification } = require('electron');
const { ipcMain } = require("electron");
const url = require('url');
const path = require('path');

let mainWindow;
let tray = null;
let isQuitting = false;

function createMainWindow() {
    mainWindow = new BrowserWindow({
        title: 'Iano',
        width: 400,
        height: 400,
        frame: false,
        resizable: false,
        transparent: true,
        icon: path.join(__dirname, 'icon.ico'),
        titleBarStyle: process.platform === 'darwin' ? 'hidden' : undefined,
        webPreferences: {
            preload: path.join(__dirname, "preload.js"), 
            contextIsolation: true,  
            nodeIntegration: false,  
        }
    });

    const startUrl = url.format({
        pathname: path.join(__dirname, '../build/index.html'), 
        protocol: 'file:',
        slashes: true,
    });

    if (process.platform === 'darwin' && typeof mainWindow.setWindowButtonVisibility === 'function') {
        mainWindow.setWindowButtonVisibility(false);
    }
    mainWindow.setMenuBarVisibility(false);
    mainWindow.loadURL(startUrl);

    tray = new Tray(path.join(__dirname, 'icon.ico')); 
    const contextMenu = Menu.buildFromTemplate([
        { label: 'Show App', click: () => mainWindow.show() },
        { type: 'separator' },
        { label: 'Quit', click: () => {
            isQuitting = true;
            app.quit();
        }}
    ]);
    tray.setContextMenu(contextMenu);
    tray.on('double-click', () => mainWindow.show());

    ipcMain.on('send-notification', (event, data) => {
    new Notification({
        title: data.title || 'Iano Affirmation', 
        body: data.body || data.message, 
        icon: path.join(__dirname, 'icon.ico')
    }).show();
});

    ipcMain.on('close-app', () => {
        mainWindow.hide();
        
        if (Notification.isSupported()) {
            new Notification({
                title: 'Iano is still here',
                body: 'I will stay here to support you!',
            }).show();
        }
    });

    mainWindow.on('close', (event) => {
        if (!isQuitting) {
            event.preventDefault();
            mainWindow.hide();
        }
    });

    ipcMain.on('minimize-window', () => {
        if (mainWindow) {
            mainWindow.minimize();
        }
    });
}

app.whenReady().then(createMainWindow)

app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
        createMainWindow();
    }
});