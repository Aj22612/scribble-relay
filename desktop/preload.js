// Lets squadarcade.net know it's running inside the desktop app (so it hides "Get the app").
const { contextBridge } = require('electron');
contextBridge.exposeInMainWorld('squadArcadeApp', { version: '1.0.0', platform: process.platform });
