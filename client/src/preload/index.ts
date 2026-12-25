import { contextBridge, ipcRenderer } from 'electron';
import { Channel, type StudioBridge } from '../bridge/bridge';

function subscribe<T>(channel: Channel): (listener: (value: T) => void) => void {
  return (listener) => { ipcRenderer.on(channel, (_event, value: T) => listener(value)); };
}

const studio: StudioBridge = {
  viewer: {
    start: () => ipcRenderer.send(Channel.ViewerStart),
    onProject: subscribe(Channel.Project),
    onGo: subscribe(Channel.Go),
    onExportStatus: subscribe(Channel.ExportStatus),
    reportPosition: (position) => ipcRenderer.send(Channel.Position, position),
    onRecentProjects: subscribe(Channel.RecentProjects),
    createProject: () => ipcRenderer.send(Channel.CreateProject),
    chooseProject: () => ipcRenderer.send(Channel.ChooseProject),
    openRecentProject: (folder) => ipcRenderer.send(Channel.OpenRecentProject, folder),
    findInstallCommand: () => ipcRenderer.invoke(Channel.FindInstallCommand),
    exportVideo: () => ipcRenderer.send(Channel.ExportVideo),
    showExport: () => ipcRenderer.send(Channel.ShowExport),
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
