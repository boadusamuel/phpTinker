const { ipcRenderer } = require('electron');

// Since contextIsolation is false, we can directly expose to window
if (typeof window !== 'undefined') {
  window.require = require;
  
  // Expose electronAPI directly to window
  window.electronAPI = {
    getUserDataPath: () => ipcRenderer.invoke('get-user-data-path'),
    readFile: (filePath) => ipcRenderer.invoke('read-file', filePath),
    writeFile: (filePath, content) => ipcRenderer.invoke('write-file', filePath, content),
    listSnippets: () => ipcRenderer.invoke('list-snippets'),
    saveSnippet: (name, content) => ipcRenderer.invoke('save-snippet', name, content),
    deleteSnippet: (name) => ipcRenderer.invoke('delete-snippet', name),
    installPackage: (packageName) => ipcRenderer.invoke('install-package', packageName),
    uninstallPackage: (packageName) => ipcRenderer.invoke('uninstall-package', packageName),
    loadSettings: () => ipcRenderer.invoke('load-settings'),
    saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
    executeCode: (code, userDataPath, magicComments) => ipcRenderer.invoke('execute-code', code, userDataPath, magicComments),
    stopExecution: () => ipcRenderer.invoke('stop-execution'),
    listInstalledPackages: () => ipcRenderer.invoke('list-installed-packages'),
    showMessageBox: (options) => ipcRenderer.invoke('show-message-box', options),
    getResourcesPath: () => ipcRenderer.invoke('get-resources-path'),
    getAppPath: () => ipcRenderer.invoke('get-app-path')
  };
}

