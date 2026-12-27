import { contextBridge, ipcRenderer, webUtils } from 'electron';
import { Channel, type StudioBridge } from '../bridge/bridge';

function subscribe<T>(channel: Channel): (listener: (value: T) => void) => void {
  return (listener) => { ipcRenderer.on(channel, (_event, value: T) => listener(value)); };
}

const studio: StudioBridge = {
  viewer: {
    start: () => ipcRenderer.send(Channel.ViewerStart),
    onProject: subscribe(Channel.Project),
    onRequest: subscribe(Channel.Request),
    onExportStatus: subscribe(Channel.ExportStatus),
    onAgentStatus: subscribe(Channel.AgentStatus),
    reportPosition: (position) => ipcRenderer.send(Channel.Position, position),
    onRecentProjects: subscribe(Channel.RecentProjects),
    createProject: () => ipcRenderer.send(Channel.CreateProject),
    chooseProject: () => ipcRenderer.send(Channel.ChooseProject),
    openRecentProject: (folder) => ipcRenderer.send(Channel.OpenRecentProject, folder),
    exportVideo: () => ipcRenderer.send(Channel.ExportVideo),
    onExports: subscribe(Channel.Exports),
    watchExport: (fileName) => ipcRenderer.send(Channel.WatchExport, fileName),
    showExport: (fileName) => ipcRenderer.send(Channel.ShowExport, fileName),
    loadExportThumbnail: (fileName) => ipcRenderer.invoke(Channel.LoadExportThumbnail, fileName),
    showAssets: () => ipcRenderer.send(Channel.ShowAssets),
    showPreviewMenu: (state) => ipcRenderer.invoke(Channel.ShowPreviewMenu, state),
    saveScreenshot: (screenshot) => ipcRenderer.send(Channel.SaveScreenshot, screenshot),
    openLink: (url) => ipcRenderer.send(Channel.OpenLink, url),
    onUpdateReady: subscribe(Channel.UpdateReady),
    restartToUpdate: () => ipcRenderer.send(Channel.RestartToUpdate),
  },
  music: {
    onSongs: subscribe(Channel.Songs),
    add: (files) => ipcRenderer.send(Channel.AddSongs, files.map((file) => webUtils.getPathForFile(file))),
    choose: () => ipcRenderer.send(Channel.ChooseSongs),
    delete: (fileName) => ipcRenderer.send(Channel.DeleteSong, fileName),
    showFolder: () => ipcRenderer.send(Channel.ShowMusicFolder),
    openLink: (url) => ipcRenderer.send(Channel.OpenLink, url),
    loadThumbnail: (songURL) => ipcRenderer.invoke(Channel.LoadThumbnail, songURL),
  },
  voice: {
    checkFish: () => ipcRenderer.invoke(Channel.CheckFish),
    installFish: () => ipcRenderer.invoke(Channel.InstallFish),
    signInToFish: () => ipcRenderer.invoke(Channel.SignInToFish),
    openLink: (url) => ipcRenderer.send(Channel.OpenLink, url),
  },
  worker: {
    start: () => ipcRenderer.send(Channel.WorkerStart),
    onJob: subscribe(Channel.Job),
    reportProgress: (percent) => ipcRenderer.send(Channel.JobProgress, percent),
    write: (data, position) => ipcRenderer.invoke(Channel.JobWrite, data, position),
    reply: (jobId, reply) => ipcRenderer.send(Channel.JobReply, jobId, reply),
  },
};

contextBridge.exposeInMainWorld('studio', studio);
