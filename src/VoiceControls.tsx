import { Picker } from './Picker.tsx';
import { useEffect, useState } from 'react';
import { Volume2, RotateCcw } from 'lucide-react';
import { useSpeech } from './state.ts';
import { isZh, t } from './i18n.ts';
import { easySpeak } from './speech.ts';

function VoiceSlider({ name }: { name: 'rate' | 'pitch' }) {
  const value = useSpeech(s => s[name]);
  const rate = name === 'rate';
  const display = value.toFixed(1) + (rate ? '×' : '');
  const fill = ((value - 0.1) / 1.9) * 100;
  return (
    <div className="voice-slider">
      <label htmlFor={name}>{t(rate ? 'Rate' : 'Pitch')}</label>
      <span aria-hidden="true">{display}</span>
      <input
        id={name}
        type="range"
        min=".1"
        max="2"
        step=".1"
        value={value}
        aria-valuetext={display}
        style={{
          backgroundImage:
            'linear-gradient(to right,var(--accent) ' +
            fill +
            '%,var(--line) ' +
            fill +
            '%)'
        }}
        onChange={e =>
          useSpeech.setState({ [name]: e.currentTarget.valueAsNumber })
        }
      />
    </div>
  );
}

export function VoiceControls() {
  const zh = isZh();
  const voice = useSpeech(s => s.voice);
  const [selection, setSelection] = useState(() => {
    try {
      return localStorage.getItem('monaco-speech:voice') || 'default';
    } catch {
      return 'default';
    }
  });
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  useEffect(() => {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const refresh = () => {
      const list = synth
        .getVoices()
        .sort((a, b) => a.name.localeCompare(b.name));
      setVoices(list);
      useSpeech.setState({
        voice: list.find(v => v.voiceURI === selection) ?? null
      });
    };
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => synth.removeEventListener('voiceschanged', refresh);
  }, [selection]);
  const reset = zh ? '重置语速和音调' : 'Reset rate and pitch';
  return (
    <div className="navbar" id="voice-controller">
      <Picker
        id="voice-picker"
        className="voice-select"
        label={zh ? '语音' : 'Voice'}
        value={voice?.voiceURI || 'default'}
        onChange={uri => {
          setSelection(uri);
          try {
            localStorage.setItem('monaco-speech:voice', uri);
          } catch {
            /* Keep the selection in memory when storage is unavailable. */
          }
        }}
        options={[
          {
            value: 'default',
            label: zh ? '自动（中英文）' : 'Auto (Chinese / English)'
          },
          ...voices.map(v => ({
            value: v.voiceURI,
            label: v.name,
            detail: v.lang
          }))
        ]}
      />
      <VoiceSlider name="rate" />
      <VoiceSlider name="pitch" />
      <div className="voice-actions">
        <button
          id="preview-voice"
          onClick={() =>
            easySpeak(
              (voice?.lang.startsWith('zh') ?? zh)
                ? '你好，这是当前的朗读声音。'
                : 'Hello, this is your reading voice.'
            )
          }
        >
          <Volume2 aria-hidden />
          {zh ? '试听声音' : 'Test voice'}
        </button>
        <button
          id="reset-voice"
          title={reset}
          aria-label={reset}
          onClick={() => useSpeech.setState({ rate: 1, pitch: 1 })}
        >
          <RotateCcw aria-hidden />
        </button>
      </div>
    </div>
  );
}
