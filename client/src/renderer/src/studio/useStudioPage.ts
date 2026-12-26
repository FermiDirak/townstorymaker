import { useState } from 'react';

export enum StudioPage {
  Editor = 'editor',
  Instructions = 'instructions',
  Assets = 'assets',
  Music = 'music',
  Voice = 'voice',
}

interface PageState {
  folder: string | null;
  page: StudioPage;
  isVideoSeen: boolean;
}

interface OpenProject {
  folder: string | null;
  isEmpty: boolean;
  isWatchable: boolean;
}

export default function useStudioPage({ folder, isEmpty, isWatchable }: OpenProject) {
  const [state, setState] = useState<PageState>({
    folder: null, page: StudioPage.Editor, isVideoSeen: false,
  });
  let current = state;
  if (folder !== state.folder) {
    current = { folder, page: isEmpty ? StudioPage.Instructions : StudioPage.Editor, isVideoSeen: false };
  }
  if (current.page === StudioPage.Editor && isWatchable && !current.isVideoSeen) {
    current = { ...current, isVideoSeen: true };
  }
  if (current !== state) setState(current);

  return {
    page: current.page,
    isVideoNew: isWatchable && !current.isVideoSeen,
    showPage: (page: StudioPage) => setState((latest) => ({ ...latest, page })),
  };
}
