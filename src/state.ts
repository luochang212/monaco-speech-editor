import { create } from 'zustand';
import type { editor } from 'monaco-editor';
type ReadingMode =
  'easySpeak' | 'charSpeak' | 'codeSpeak' | 'overSpeak' | 'musicSpeak';
type Editor = editor.IStandaloneCodeEditor;
export interface WorkspaceFile {
  fileId: string;
  fileName: string;
  deleted: boolean;
  editor: Editor;
  editorLanguage: string;
}

export const useEditor = create(() => ({
  files: [] as WorkspaceFile[],
  activeId: 0,
  currentLineNumber: 1,
  currentColumnNumber: 1
}));
export function updateFile(
  id: number,
  patch: Partial<Pick<WorkspaceFile, 'fileName' | 'deleted' | 'editorLanguage'>>
) {
  useEditor.setState(({ files }) => ({
    files: files.map((file, i) => (i === id - 1 ? { ...file, ...patch } : file))
  }));
}
export function activeFile() {
  const { files, activeId } = useEditor.getState();
  return files[activeId - 1];
}
export function currentEditor() {
  return activeFile().editor;
}
export const useSpeech = create(() => ({
  modeController: 'codeSpeak' as ReadingMode,
  voice: null as SpeechSynthesisVoice | null,
  rate: 1,
  pitch: 1,
  voiceFeedback: false,
  voiceCueToggle: false,
  mute: false,
  musicToggle: false,
  paused: false,
  playing: false
}));
export const useUI = create(() => ({
  sidebar: '',
  fontSize: 16,
  outputOpen: false,
  logOnly: false,
  runtime: 'auto' as 'auto' | 'page' | 'worker'
}));
export const switchIds = [
  'voice-cue-input',
  'character-mode-input',
  'code-mode-input',
  'music-mode-input',
  'overview-mode-input',
  'voice-feedback-input',
  'night-mode-input',
  'open-console-input',
  'log-area-input',
  'result-area-input'
];
