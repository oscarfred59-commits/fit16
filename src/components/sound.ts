let ctx: AudioContext | undefined;

/** Must be called from a tap, because phones block sound before one */
export function unlockSound() {
  ctx ??= new AudioContext();
  if (ctx.state === 'suspended') void ctx.resume();
}

export function beep(times: number, on: boolean) {
  navigator.vibrate?.(Array.from({ length: times }, () => [220, 120]).flat());
  if (!on || !ctx || ctx.state !== 'running') return;
  for (let i = 0; i < times; i += 1) {
    const at = ctx.currentTime + i * 0.28;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.setValueAtTime(0.0001, at);
    gain.gain.exponentialRampToValueAtTime(0.35, at + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + 0.22);
  }
}
