// Each pair keeps the original order of piano notes or drum hits.
type Note = number | 'tom' | 'hat' | 'snare' | 'kick';
const score: Record<string, Note[]> = {
  '(': [330, 370],
  ')': [392, 330],
  ';': ['tom'],
  '"': ['hat', 'hat'],
  '<': [349, 466],
  '>': [440, 392],
  '[': ['hat', 'snare'],
  ']': ['snare', 'hat'],
  '{': ['kick', 'snare'],
  '}': ['snare', 'kick']
};
export function* parts(text: string, musical: boolean) {
  // Prefer a sentence or word boundary over cutting an identifier mid-word.
  if (!musical) {
    for (const line of text.split(/\r?\n|\r/u)) {
      let rest = line.trim();
      while (rest.length > 140) {
        const sample = rest.slice(0, 140);
        const boundary = Math.max(
          sample.lastIndexOf('。'),
          sample.lastIndexOf('！'),
          sample.lastIndexOf('？'),
          sample.lastIndexOf('. ')
        );
        let end = boundary >= 45 ? boundary + 1 : sample.lastIndexOf(' ');
        if (end < 45) end = /[\uD800-\uDBFF]$/.test(sample) ? 139 : 140;
        yield { text: rest.slice(0, end) };
        rest = rest.slice(end).trimStart();
      }
      if (rest) yield { text: rest };
    }
    return;
  }
  for (const match of text.matchAll(
    /[();"<>[\]{}]|[^();"<>[\]{}\r\n]{1,140}/gu
  )) {
    const value = match[0];
    if (score[value]) yield { notes: score[value] };
    else if (value.trim()) yield { text: value };
  }
}
let context: AudioContext;
export function audioContext() {
  if (!context) context = new window.AudioContext();
  return context;
}
export function chord(notes: Note[], rate: number, done: () => void) {
  const ctx = audioContext();
  const sources = notes.map((note, i) => {
    const start = ctx.currentTime + (i * 0.19) / rate;
    const noise = note === 'snare' || note === 'hat';
    const duration = (note === 'hat' ? 0.08 : 0.24) / rate;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(noise ? 0.08 : 0.19, start + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    gain.connect(ctx.destination);
    let src;
    if (noise) {
      src = ctx.createBufferSource();
      src.buffer = ctx.createBuffer(
        1,
        Math.ceil(ctx.sampleRate * duration),
        ctx.sampleRate
      );
      const samples = src.buffer.getChannelData(0);
      for (let j = 0; j < samples.length; j++)
        samples[j] = Math.random() * 2 - 1;
      const filter = ctx.createBiquadFilter();
      filter.type = 'highpass';
      filter.frequency.value = note === 'hat' ? 6500 : 1200;
      src.connect(filter).connect(gain);
    } else {
      src = ctx.createOscillator();
      src.frequency.setValueAtTime(
        typeof note === 'number' ? note : note === 'kick' ? 150 : 260,
        start
      );
      if (typeof note === 'string')
        src.frequency.exponentialRampToValueAtTime(
          note === 'kick' ? 48 : 110,
          start + duration
        );
      src.connect(gain);
    }
    src.start(start);
    src.stop(start + duration);
    return src;
  });
  sources.at(-1)!.onended = done;
  return () =>
    sources.forEach(s => {
      s.onended = null;
      s.stop();
    });
}
