import { Picker } from './Picker.tsx';
import { VoiceControls } from './VoiceControls.tsx';
import { isZh } from './i18n.ts';
import { useSpeech, useUI, useEditor } from './state.ts';
import { RuntimeSelect, RuntimeDescription } from './RuntimeSelect.tsx';
import { hideConsole } from './console.ts';
export function Settings() {
  const fontSize = useUI(s => s.fontSize);
  const mute = useSpeech(s => s.mute);
  const feedback = useSpeech(s => s.voiceFeedback);
  const outputOpen = useUI(s => s.outputOpen);
  const mode = useSpeech(s => s.modeController);
  const open = useUI(s => s.sidebar === 'sidebar-4');
  return (
    <div
      id="sidebar-4"
      style={{ display: open ? 'block' : 'none' }}
      className="tabcontent"
    >
      <div className="sidebar-top-title">
        <p>Settings</p>
      </div>
      <button
        className="nav-title"
        id="voice-controller-title"
        aria-controls="voice-controller"
        aria-expanded="true"
      >
        Voice
      </button>
      <VoiceControls />
      <button
        className="nav-title"
        id="mode-controller-title"
        aria-controls="mode-controller"
        aria-expanded="true"
      >
        Mode
      </button>
      <div className="navbar" id="mode-controller">
        <span id="character-mode" className="navbar-toggle">
          Character Mode
          <label className="switch">
            <input
              checked={mode === 'charSpeak'}
              onChange={e =>
                useSpeech.setState({
                  modeController: e.target.checked ? 'charSpeak' : 'easySpeak'
                })
              }
              id="character-mode-input"
              type="checkbox"
            />
            <span className="slider round"></span>
          </label>
        </span>

        <span id="code-mode" className="navbar-toggle">
          Code Mode
          <label className="switch">
            <input
              checked={mode === 'codeSpeak'}
              onChange={e =>
                useSpeech.setState({
                  modeController: e.target.checked ? 'codeSpeak' : 'easySpeak'
                })
              }
              id="code-mode-input"
              type="checkbox"
            />
            <span className="slider round"></span>
          </label>
        </span>

        <span id="music-mode" className="navbar-toggle">
          Music Mode
          <label className="switch">
            <input
              checked={mode === 'musicSpeak'}
              onChange={e =>
                useSpeech.setState({
                  modeController: e.target.checked ? 'musicSpeak' : 'easySpeak'
                })
              }
              id="music-mode-input"
              type="checkbox"
            />
            <span className="slider round"></span>
          </label>
        </span>

        <span id="overview-mode" className="navbar-toggle">
          Overview Mode
          <label className="switch">
            <input
              checked={mode === 'overSpeak'}
              onChange={e =>
                useSpeech.setState({
                  modeController: e.target.checked ? 'overSpeak' : 'easySpeak'
                })
              }
              id="overview-mode-input"
              type="checkbox"
            />
            <span className="slider round"></span>
          </label>
        </span>
      </div>

      <button
        className="nav-title"
        id="accessibility-controller-title"
        aria-controls="accessibility-controller"
        aria-expanded="true"
      >
        Accessibility
      </button>
      <div className="navbar" id="accessibility-controller">
        <span id="voice-feedback" className="navbar-toggle">
          Voice Feedback
          <label className="switch">
            <input
              id="voice-feedback-input"
              checked={feedback}
              onChange={e =>
                useSpeech.setState({ voiceFeedback: e.target.checked })
              }
              type="checkbox"
            />
            <span className="slider round"></span>
          </label>
        </span>
        <span id="voice-cue" className="navbar-toggle">
          Voice Cue
          <label className="switch">
            <input id="voice-cue-input" type="checkbox" />
            <span className="slider round"></span>
          </label>
        </span>

        <span id="spot-light" className="navbar-toggle">
          Spotlight
          <label className="switch">
            <input id="spot-light-input" type="checkbox" />
            <span className="slider round"></span>
          </label>
        </span>

        <span id="linear-index" className="navbar-toggle">
          Linear Index
          <label className="switch">
            <input id="linear-index-input" type="checkbox" />
            <span className="slider round"></span>
          </label>
        </span>

        <div className="option">
          <label htmlFor="font-size-input">Editor size</label>
          <Picker
            id="font-size-input"
            label={isZh() ? '编辑器字号' : 'Editor size'}
            value={String(fontSize)}
            options={[14, 16, 18, 20, 24, 28, 32, 40].map(n => ({
              value: String(n),
              label: n + ' px'
            }))}
            onChange={value => {
              const fontSize = Number(value);
              useUI.setState({ fontSize });
              for (const { editor } of useEditor.getState().files)
                editor.updateOptions({
                  fontSize,
                  lineHeight: Math.round(fontSize * 1.6)
                });
            }}
          />
        </div>
        <span id="mute" className="navbar-toggle" style={{ display: 'none' }}>
          Mute
          <label className="switch">
            <input
              id="mute-input"
              checked={mute}
              onChange={e => useSpeech.setState({ mute: e.target.checked })}
              type="checkbox"
            />
            <span className="slider round"></span>
          </label>
        </span>
      </div>

      <button
        className="nav-title"
        id="theme-controller-title"
        aria-controls="theme-controller"
        aria-expanded="true"
      >
        Theme
      </button>
      <div className="navbar" id="theme-controller">
        <span id="night-mode" className="navbar-toggle">
          Night Mode
          <label className="switch">
            <input id="night-mode-input" type="checkbox" />
            <span className="slider round"></span>
          </label>
        </span>
      </div>

      <button
        className="nav-title"
        id="console-controller-title"
        aria-controls="console-controller"
        aria-expanded="true"
      >
        Runtime
      </button>
      <div className="navbar" id="console-controller">
        <div className="option">
          <label htmlFor="runtime-setting">Engine</label>
          <RuntimeSelect settings />
        </div>
        <RuntimeDescription />
        <span id="open-console-bar" className="navbar-toggle">
          Console Bar
          <label className="switch">
            <input
              id="open-console-input"
              checked={outputOpen}
              onChange={hideConsole}
              type="checkbox"
            />
            <span className="slider round"></span>
          </label>
        </span>
        <span id="hide-log-area" className="navbar-toggle">
          Hide Console Log Area
          <label className="switch">
            <input id="log-area-input" type="checkbox" />
            <span className="slider round"></span>
          </label>
        </span>
        <span id="hide-result-area" className="navbar-toggle">
          Hide Rendering Result Area
          <label className="switch">
            <input id="result-area-input" type="checkbox" />
            <span className="slider round"></span>
          </label>
        </span>
      </div>
    </div>
  );
}
