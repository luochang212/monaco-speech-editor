import { Sidebar } from './Sidebar.tsx';
import { Toolbar } from './Toolbar.tsx';
import { ConsolePanel } from './Console.tsx';
export function App() {
  return (
    <>
      <Sidebar />
      <Toolbar />
      <div
        id="monaco-speech-editor"
        role="main"
        aria-label="Monaco Speech Editor"
      >
        <h1 className="sr-only">Monaco Speech Editor</h1>
      </div>
      <ConsolePanel /> <div id="overlay"></div>
      <div id="spot-light-canvas"></div>
      <div id="overlay-2"></div>
      <div id="linear-index-canvas">
        <div id="linear-index-1" className="linear-index-div"></div>
        <div id="linear-index-2" className="linear-index-div">
          Speak Document (Ctrl+Alt+D)
        </div>
        <div id="linear-index-3" className="linear-index-div">
          Speak By Line (Ctrl+Alt+P)
        </div>
        <div id="linear-index-4" className="linear-index-div">
          Speak Next Line (Ctrl+Alt+&#8681;)
        </div>
        <div id="linear-index-5" className="linear-index-div">
          Speak previous Line (Ctrl+Alt+&#8679;)
        </div>
        <div id="linear-index-6" className="linear-index-div">
          Speak Console Result (Ctrl+Alt+E)
        </div>
        <div id="linear-index-7" className="linear-index-div">
          Speak Console Log (Ctrl+Alt+L)
        </div>
        <div id="linear-index-8" className="linear-index-div">
          Stop Speaking (Ctrl+Alt+S)
        </div>
        <div id="linear-index-9" className="linear-index-div">
          Search Cursor Position (Ctrl+Alt+C)
        </div>
        <div id="linear-index-10" className="linear-index-div">
          Character Mode (Ctrl+Alt+A)
        </div>
        <div id="linear-index-11" className="linear-index-div">
          Code Mode (Ctrl+Alt+O)
        </div>
        <div id="linear-index-12" className="linear-index-div">
          Music Mode (Ctrl+Alt+M)
        </div>
        <div id="linear-index-13" className="linear-index-div">
          Overview Mode (Ctrl+Alt+V)
        </div>
        <div id="linear-index-14" className="linear-index-div">
          Voice Feedback (Ctrl+Alt+F)
        </div>
        <div id="linear-index-15" className="linear-index-div">
          Voice Cue (Ctrl+Alt+U)
        </div>
        <div id="linear-index-16" className="linear-index-div">
          Console Bar (Ctrl+Alt+B)
        </div>
        <div id="linear-index-17" className="linear-index-div">
          Running Code (Ctrl+Alt+R)
        </div>
        <div id="linear-index-18" className="linear-index-div">
          Night Mode (Ctrl+Alt+N)
        </div>
        <div id="linear-index-19" className="linear-index-div"></div>
      </div>
      <dialog id="versions-dialog" aria-labelledby="versions">
        <p id="versions-status" role="status"></p>
        <button id="versions-save"></button>
        <div id="versions-list"></div>
        <button
          onClick={e => e.currentTarget.closest('dialog')?.close()}
        ></button>
      </dialog>
      <div id="speech-status" role="status"></div>
    </>
  );
}
