# monaco-speech-editor

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

[中文文档](https://github.com/luochang212/monaco-speech-editor/tree/master/docs)

Monaco Speech Editor is an online code editor for visually impaired people. It provides several built-in functions to make it easy to read, edit and compile.

![](./images/open-sidebar.png)

## Quick Start

Try the editor out [on my website](https://luochang212.github.io/monaco-speech-editor/).

## Run Locally

Use Node.js 24. Download the repository. The editor uses React, Zustand, strict TypeScript and Vite. Run `npm run typecheck` for type checks alone. The production build also runs this check.

```
git clone https://github.com/luochang212/monaco-speech-editor.git
cd monaco-speech-editor
npm install
npm run dev
```

Open the URL printed by Vite. Append `?lang=zh` for Chinese.

### Local workspace

Import opens copies of one or more text files. Changes to contents, names, language, the active file and deleted files are saved in this browser's local storage for this site. Refresh restores the workspace without executing saved code. Use Download to keep a separate copy. Clearing site data removes the workspace. If storage is full or another tab saved a different workspace, download changes before leaving.

### Frontend structure

- `src/App.tsx` composes the sidebar, settings, toolbar and console. React renders the file list and keeps the Monaco host mounted across panel changes.
- `src/state.ts` exposes three Zustand stores. Components subscribe to individual values. Keyboard handlers and the editor and speech engines use the same stores via `getState()` and `setState()`.
- `src/main.tsx` mounts React before initializing Monaco, speech synthesis, shortcuts and the remaining DOM integrations. Monaco owns the editor contents and cursor events.

### Listening and navigation

Auto uses Tingting for Chinese and Samantha for English when available, with browser fallback. Use Test voice to compare voices. Manual selections persist in this browser.

- Ctrl+Alt+Space opens Spotlight. Up/down select, left/right toggle and announce the new state. Ctrl+Alt+I opens Linear Index. Left/right repeat the shortcut, Enter runs it. Escape restores focus. On macOS use Option for Alt. The same features are available in the sidebar if your screen reader reserves these keys.
- Ctrl+Alt+V toggles Overview. Ctrl+Alt+D summarizes the file. Ctrl+Alt+P reports indentation and enclosing structures at the first nonblank character. JavaScript, TypeScript and HTML with inline JavaScript use Lezer. Other languages retain line and character information. Counts cover simple variable declarations and can be incomplete for destructuring or unfinished syntax.
- Ctrl+Alt+M toggles Music. Web Audio synthesizes the original pairs of cues locally. Ctrl+Alt+S stops playback. Tab leaves Monaco. Use the editor command palette to change Tab focus mode.
- Ctrl+Alt+R runs the active buffer. Ctrl+Alt+B toggles output without running code. Auto previews HTML and sends JavaScript and TypeScript to JS Worker. Monaco checks single-file TypeScript scripts and compiles them to JavaScript before execution in either runtime. Compilation errors appear in the log with line and column numbers. Module imports and package resolution are unsupported. Select Browser explicitly for scripts that need the DOM. Browser runs HTML or JavaScript in a sandboxed frame with a DOM. JS Worker runs JavaScript without a DOM in a dedicated worker inside an isolated frame, with a 10 second limit. Stop ends the embedded session. Ctrl+Alt+E reads the rendered page and Ctrl+Alt+L reads logs. Only run trusted code. Browser mode still permits external requests and long-running scripts that may block the tab.
- Explorer → Local versions explicitly saves snapshots to `~/.monaco-speech.sqlite` via localhost during development or preview. The browser stores the lookup key. The same filename and language share the last 20 versions in that browser origin. Renaming or clearing site data breaks the association. Open a version as a separate buffer. Download important files before leaving. Static hosting has no version service.
- Run `npm run build`, then `npm run preview -- --port 4193`. In another terminal run `npm run smoke` with Chrome installed. This writes a test snapshot and checks keyboard navigation, playback sequencing with mocked speech synthesis, console output, recovery and axe results. Screen reader and audio quality testing still require human listeners.

## Features

File Manager:

- Create a file
- Delete a file
- Rename a file
- Upload a file
- Download a file
- Restore a file

Console:

- Display HTML file in an iframe
- Expand or restore the output panel, and clear its console
- Run JavaScript in a dedicated worker
- Display the output of console.log()

Themes:

- Day mode
- Night mode

Accessibility:

- Toolbar: Including Syntax highlighting, Jump to line, play previous line, Play current line, Play next line.

- Reading mode: Including Character Mode, Code Mode, Music Mode, Overview mode.

- Spotlight: It is a list of settings that allows you to turn on or turn off settings.

- Linear Index: It is a list of features and corresponding hotkeys.

## Initialize The Editor with Routers

If you are a visually impaired user, Please open the website above and add a router `#tutorial` after the address to play an audio tutorial automatically. PS: this audio might not be played on google chrome because of [the policy of google chrome](https://www.chromestatus.com/feature/5687444770914304).

If you are a person with normal vision, Please open the website above and add a router `#mute` to disable any autoplay event.

<details>
<summary>Complete list of routers</summary>

| Router          | Setting                                           |
| --------------- | ------------------------------------------------- |
| #load-demo      | Load demo                                         |
| #dark           | Turn on night mode                                |
| #full-screen    | Full screen                                       |
| #run            | Open console bar                                  |
| #tutorial       | Play audio tutorial                               |
| #spotlight      | Turn on spotlight                                 |
| #linear-index   | Turn on linear index                              |
| #character-mode | Turn on character mode                            |
| #code-mode      | Turn on code mode                                 |
| #overview-mode  | Turn on overview mode                             |
| #voice-feedback | Turn on voice feedback                            |
| #voice-cue      | Turn on voice cue                                 |
| #mute           | Disable any autoplay event                        |
| #dark&run       | Turn on night mode and console bar                |
| #dark&mute      | Turn on night mode and disable any autoplay event |

</details>

## Build

```bash
npm run build   # output in dist/
npm run fmt     # format code
npm run lint    # lint check
```

## Dependencies

- [Monaco Editor](https://github.com/microsoft/monaco-editor) 0.55
- [Vite](https://vite.dev) 8
- [Web Speech API](https://w3c.github.io/speech-api/) (browser built-in)

## FAQ

❓Is the editor supported in mobile browsers or mobile web app frameworks?

No, both Monaco Editor and Web Speech API can't work well on mobile browser.

❓How to use routers to configure the initial setting？

For example, If you open [https://luochang212.github.io/monaco-speech-editor/#dark&mute](https://luochang212.github.io/monaco-speech-editor/#dark&mute). Monaco Speech Editor will turn on night mode and disable any autoplay event for you.

## License

MIT License
