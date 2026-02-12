export const playSystemSound = (type: 'START' | 'COMPLETE' | 'LEVEL_UP') => {
  const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContext) return;
  
  const ctx = new AudioContext();
  const now = ctx.currentTime;
  
  if (type === 'COMPLETE') {
    // Oscillator 1: Main Crystal Chime
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(880, now); // A5
    osc1.frequency.exponentialRampToValueAtTime(1760, now + 0.1); // Slide up to A6
    
    gain1.gain.setValueAtTime(0, now);
    gain1.gain.linearRampToValueAtTime(0.3, now + 0.05);
    gain1.gain.exponentialRampToValueAtTime(0.001, now + 2.0);
    
    osc1.start(now);
    osc1.stop(now + 2.0);
    
    // Oscillator 2: Harmonics
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    
    osc2.type = 'triangle';
    osc2.frequency.setValueAtTime(440, now); // A4
    
    gain2.gain.setValueAtTime(0, now);
    gain2.gain.linearRampToValueAtTime(0.1, now + 0.05);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 1.5);
    
    osc2.start(now);
    osc2.stop(now + 1.5);

  } else if (type === 'LEVEL_UP') {
    // RPG Level Up Fanfare
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    
    // Arpeggio C E G C
    const notes = [523.25, 659.25, 783.99, 1046.50];
    const times = [0, 0.1, 0.2, 0.3];
    
    gain1.gain.setValueAtTime(0.2, now);
    gain1.gain.linearRampToValueAtTime(0, now + 1.5);

    osc1.frequency.setValueAtTime(notes[0], now);
    osc1.frequency.setValueAtTime(notes[1], now + 0.1);
    osc1.frequency.setValueAtTime(notes[2], now + 0.2);
    osc1.frequency.setValueAtTime(notes[3], now + 0.3);
    
    osc1.type = 'square';
    osc1.start(now);
    osc1.stop(now + 1.5);

    // Bass thud
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(110, now);
    osc2.frequency.exponentialRampToValueAtTime(55, now + 0.5);
    
    gain2.gain.setValueAtTime(0.3, now);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
    
    osc2.start(now);
    osc2.stop(now + 0.5);

  } else if (type === 'START') {
    // Mechanical click/blip
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = 'square';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.1);
    
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    
    osc.start(now);
    osc.stop(now + 0.1);
  }
};