const { app, BrowserWindow, dialog, ipcMain, shell } = require("electron");
const path = require("node:path");
const fs = require("node:fs");

const isDev = !app.isPackaged;
let mainWindow;

function databasePath() {
  // Per-user application data directory; works offline and requires no server.
  return path.join(
    app.getPath("userData"),
    "data",
    "mesjid-ar-rehman-database.json",
  );
}

function ensureDataDirectory() {
  fs.mkdirSync(path.dirname(databasePath()), { recursive: true });
}

function backupDirectory() {
  return path.join(app.getPath("userData"), "backups");
}

function createAutomaticBackup(source) {
  if (!fs.existsSync(source)) return;
  const folder = backupDirectory();
  fs.mkdirSync(folder, { recursive: true });
  const day = new Date().toISOString().slice(0, 10);
  const target = path.join(folder, `automatic-${day}.json`);
  if (!fs.existsSync(target))
    fs.copyFileSync(source, target, fs.constants.COPYFILE_EXCL);
  const backups = fs
    .readdirSync(folder)
    .filter((name) => name.startsWith("automatic-") && name.endsWith(".json"))
    .sort();
  while (backups.length > 14) {
    const oldest = backups.shift();
    if (oldest) fs.unlinkSync(path.join(folder, oldest));
  }
}

function createRestoreSafetyBackup(source) {
  if (!fs.existsSync(source)) return;
  const folder = backupDirectory();
  fs.mkdirSync(folder, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  fs.copyFileSync(source, path.join(folder, `before-restore-${stamp}.json`));
}

function isValidDatabase(data) {
  return Boolean(
    data &&
    typeof data === "object" &&
    Array.isArray(data.users) &&
    Array.isArray(data.students) &&
    Array.isArray(data.teachers) &&
    Array.isArray(data.properties),
  );
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 980,
    minHeight: 680,
    show: false,
    title: "Merkez Darul Qur'an Management",
    backgroundColor: "#f5f3ed",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.cjs"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  mainWindow.once("ready-to-show", () => mainWindow.show());
  if (isDev) mainWindow.loadURL("http://127.0.0.1:5173");
  else mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith("https://") || url.startsWith("http://"))
      shell.openExternal(url);
    return { action: "deny" };
  });
}

ipcMain.handle("database:load", () => {
  ensureDataDirectory();
  const file = databasePath();
  if (!fs.existsSync(file)) return null;
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch (error) {
    const quarantine = `${file}.corrupt-${Date.now()}`;
    try {
      fs.copyFileSync(file, quarantine);
    } catch {}
    dialog.showErrorBox(
      "Database could not be read",
      `The database file could not be parsed. A protected copy was saved as:\n${quarantine}\n\nThe app will open with its starter data. Do not delete the damaged copy until recovery has been attempted.\n\n${error.message}`,
    );
    return null;
  }
});

ipcMain.handle("database:save", (_, data) => {
  ensureDataDirectory();
  const file = databasePath();
  if (!isValidDatabase(data))
    throw new Error("Refusing to save invalid database structure.");
  const temp = `${file}.tmp`;
  createAutomaticBackup(file);
  fs.writeFileSync(temp, JSON.stringify(data, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
  fs.renameSync(temp, file);
  return true;
});

ipcMain.handle("database:location", () => databasePath());
ipcMain.handle("database:open-folder", async () => {
  ensureDataDirectory();
  return shell.openPath(path.dirname(databasePath()));
});

ipcMain.handle("database:restore", async () => {
  ensureDataDirectory();
  const result = await dialog.showOpenDialog(mainWindow, {
    title: "Restore mosque database backup",
    properties: ["openFile"],
    filters: [{ name: "JSON database backup", extensions: ["json"] }],
  });
  if (result.canceled || !result.filePaths[0]) return { canceled: true };
  let restored;
  try {
    restored = JSON.parse(fs.readFileSync(result.filePaths[0], "utf8"));
  } catch {
    throw new Error("This backup is not valid JSON and cannot be restored.");
  }
  if (!isValidDatabase(restored))
    throw new Error(
      "This file does not contain a valid mosque database backup.",
    );
  const destination = databasePath();
  createRestoreSafetyBackup(destination);
  const temp = `${destination}.restore.tmp`;
  fs.writeFileSync(temp, JSON.stringify(restored, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
  fs.renameSync(temp, destination);
  return { canceled: false, path: result.filePaths[0], data: restored };
});

ipcMain.handle("database:backup", async () => {
  ensureDataDirectory();
  const result = await dialog.showSaveDialog(mainWindow, {
    title: "Back up mosque database",
    defaultPath: `mesjid-backup-${new Date().toISOString().slice(0, 10)}.json`,
    filters: [{ name: "JSON database backup", extensions: ["json"] }],
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  const source = databasePath();
  if (fs.existsSync(source)) fs.copyFileSync(source, result.filePath);
  else
    fs.writeFileSync(
      result.filePath,
      JSON.stringify(
        { users: [], students: [], teachers: [], properties: [], exams: [] },
        null,
        2,
      ),
    );
  return { canceled: false, path: result.filePath };
});

ipcMain.handle("print:page", async (event) => {
  const target = BrowserWindow.fromWebContents(event.sender);
  if (!target || target.isDestroyed())
    return { success: false, error: "Print window is unavailable." };
  return new Promise((resolve) => {
    target.webContents.print(
      { silent: false, printBackground: true },
      (success, failureReason) =>
        resolve({
          success,
          error: success
            ? undefined
            : failureReason || "Printing was cancelled or failed.",
        }),
    );
  });
});

ipcMain.handle("pdf:export", async (event, title) => {
  const parent = BrowserWindow.fromWebContents(event.sender);
  const safeTitle = String(title || "report")
    .replace(/[\\/:*?"<>|]/g, "-")
    .slice(0, 80);
  const result = await dialog.showSaveDialog(parent, {
    title: `Export ${safeTitle}`,
    defaultPath: `${safeTitle.replaceAll(" ", "-")}.pdf`,
    filters: [{ name: "PDF documents", extensions: ["pdf"] }],
  });
  if (result.canceled || !result.filePath) return { canceled: true };
  const data = await event.sender.printToPDF({
    printBackground: true,
    pageSize: "A4",
    landscape: true,
    margins: { top: 0.35, bottom: 0.35, left: 0.35, right: 0.35 },
  });
  fs.writeFileSync(result.filePath, data);
  return { canceled: false, path: result.filePath };
});

app.whenReady().then(() => {
  ensureDataDirectory();
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
