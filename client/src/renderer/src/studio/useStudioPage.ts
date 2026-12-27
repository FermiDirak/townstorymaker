import { useState } from 'react';
import { InstructionStep } from './InstructionsPage';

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
  isStarted: boolean;
  openStep: InstructionStep | null;
}

interface OpenProject {
  folder: string | null;
  isEmpty: boolean;
  isStarted: boolean;
  isWatchable: boolean;
}

export default function useStudioPage({
  folder, isEmpty, isStarted, isWatchable,
}: OpenProject) {
  const [state, setState] = useState<PageState>({
    folder: null, page: StudioPage.Editor, isVideoSeen: false, isStarted: false, openStep: InstructionStep.SetUp,
  });
  let current = state;
  if (folder !== state.folder) {
    current = {
      ...current, folder, page: isEmpty ? StudioPage.Instructions : StudioPage.Editor, isVideoSeen: false, isStarted: false, openStep: InstructionStep.SetUp,
    };
  }
  if (isStarted && !current.isStarted) {
    current = { ...current, isStarted: true, openStep: InstructionStep.Polish };
  }
  if (current.page === StudioPage.Editor && isWatchable && !current.isVideoSeen) {
    current = { ...current, isVideoSeen: true };
  }
  if (current !== state) setState(current);

  return {
    page: current.page,
    openStep: current.openStep,
    isVideoNew: isWatchable && !current.isVideoSeen,
    showPage: (page: StudioPage) => setState((latest) => ({ ...latest, page })),
    showStep: (openStep: InstructionStep | null) => setState((latest) => ({ ...latest, openStep })),
  };
}
