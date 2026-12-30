export type TrackName = 'menu' | 'tension' | 'battle' | 'victory' | 'defeat' | 'aethelgard' | 'veridian' | 'chronomach' | 'celestial' | 'weavers' | 'pantheon';

// --- AUDIO CONTEXT & GLOBAL STATE ---
let audioCtx: AudioContext | null = null;
let masterGain: GainNode | null = null;
let compressor: DynamicsCompressorNode | null = null;
let reverbNode: ConvolverNode | null = null;

// Sequencer State
let isPlaying = false;
let currentTrackName: TrackName | null = null;
let nextNoteTime = 0.0;
let current16thNote = 0; 
let measureCount = 0; 
let timerID: number | null = null;
let activeNodes: AudioNode[] = []; 

// Global Settings
let isMutedGlobally = false;
let globalVolume = 0.30; 

// --- MUSIC THEORY HELPERS ---
const mtof = (note: number) => 440 * Math.pow(2, (note - 69) / 12);
const N = null; // Rest

// Composition Helpers
const seq = <T>(...parts: T[][]): T[] => parts.flat();
const rep = <T>(part: T[], times: number): T[] => (Array(times).fill(part) as T[][]).flat();
// Transpose helper
const trans = (part: (number | null)[], semitones: number) => part.map(n => n === null ? null : (n as number) + semitones);

// --- REVERB & FX ---
const createImpulseResponse = (duration: number, decay: number) => {
    if (!audioCtx) return null;
    const length = audioCtx.sampleRate * duration;
    const impulse = audioCtx.createBuffer(2, length, audioCtx.sampleRate);
    const L = impulse.getChannelData(0);
    const R = impulse.getChannelData(1);
    for (let i = 0; i < length; i++) {
        const n = i;
        const e = Math.pow(1 - n / length, decay);
        L[i] = (Math.random() * 2 - 1) * e;
        R[i] = (Math.random() * 2 - 1) * e;
    }
    return impulse;
};

// --- INSTRUMENTS (Sakuraba Style) ---
const Instruments = {
    // Flute with heavy vibrato (The "Golden Sun" voice)
    flute: (ctx: AudioContext, dest: AudioNode, note: number, time: number, dur: number) => {
        const osc = ctx.createOscillator();
        const noise = ctx.createBufferSource();
        const env = ctx.createGain();
        const noiseGain = ctx.createGain();
        const filter = ctx.createBiquadFilter();

        osc.type = 'triangle';
        osc.frequency.value = mtof(note);

        // Vibrato
        const vib = ctx.createOscillator();
        const vibGain = ctx.createGain();
        vib.frequency.value = 6; 
        vibGain.gain.value = 5; 
        vib.connect(vibGain).connect(osc.frequency);
        vib.start(time); 
        vib.stop(time + dur);

        // Breath
        const bSize = ctx.sampleRate * 2;
        const b = ctx.createBuffer(1, bSize, ctx.sampleRate);
        const d = b.getChannelData(0);
        for(let i=0; i<bSize; i++) d[i] = Math.random() * 2 - 1;
        noise.buffer = b;
        noise.loop = true;
        
        const noiseFilter = ctx.createBiquadFilter();
        noiseFilter.type = 'bandpass';
        noiseFilter.frequency.value = 2000;
        noise.connect(noiseFilter).connect(noiseGain);
        noiseGain.gain.value = 0.04; 
        noiseGain.connect(env);

        osc.connect(env);
        env.connect(dest);

        env.gain.setValueAtTime(0, time);
        env.gain.linearRampToValueAtTime(0.25, time + 0.05);
        env.gain.setValueAtTime(0.25, time + dur - 0.05);
        env.gain.linearRampToValueAtTime(0, time + dur + 0.1);

        osc.start(time);
        noise.start(time);
        osc.stop(time + dur + 0.2);
        noise.stop(time + dur + 0.2);
        activeNodes.push(osc, noise, env, vib);
    },

    // Synth Brass (Bright, Punchy)
    brass: (ctx: AudioContext, dest: AudioNode, note: number, time: number, dur: number, vol: number = 0.25) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.value = mtof(note);
        osc2.frequency.value = mtof(note) * 1.005;

        filter.type = 'lowpass';
        filter.Q.value = 3;
        filter.frequency.setValueAtTime(800, time);
        filter.frequency.linearRampToValueAtTime(4000, time + 0.05); // Attack bite
        filter.frequency.exponentialRampToValueAtTime(1000, time + dur);

        env.gain.setValueAtTime(0, time);
        env.gain.linearRampToValueAtTime(vol, time + 0.03);
        env.gain.exponentialRampToValueAtTime(vol * 0.6, time + 0.2);
        env.gain.linearRampToValueAtTime(0, time + dur + 0.05);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(env).connect(dest);
        
        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + dur + 0.2);
        osc2.stop(time + dur + 0.2);
        activeNodes.push(osc1, osc2, env);
    },

    // Fast Pluck / Harp
    harp: (ctx: AudioContext, dest: AudioNode, note: number, time: number, dur: number) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = 'triangle'; 
        osc.frequency.value = mtof(note);

        env.gain.setValueAtTime(0, time);
        env.gain.linearRampToValueAtTime(0.25, time + 0.01);
        env.gain.exponentialRampToValueAtTime(0.001, time + 1.5); 

        osc.connect(env).connect(dest);
        osc.start(time);
        osc.stop(time + 2.0);
        activeNodes.push(osc, env);
    },

    // Driving Bass (Square/Saw)
    bass: (ctx: AudioContext, dest: AudioNode, note: number, time: number, dur: number) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const env = ctx.createGain();

        osc.type = 'sawtooth';
        osc.frequency.value = mtof(note - 12); 

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(150, time);
        filter.frequency.exponentialRampToValueAtTime(1500, time + 0.05); // Slap
        filter.frequency.exponentialRampToValueAtTime(300, time + 0.2);

        env.gain.setValueAtTime(0, time);
        env.gain.linearRampToValueAtTime(0.4, time + 0.02);
        env.gain.linearRampToValueAtTime(0, time + dur + 0.05);

        osc.connect(filter).connect(env).connect(dest);
        osc.start(time);
        osc.stop(time + dur + 0.1);
        activeNodes.push(osc, env);
    },

    strings: (ctx: AudioContext, dest: AudioNode, note: number, time: number, dur: number, vol: number = 0.15) => {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const env = ctx.createGain();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';
        osc1.frequency.value = mtof(note);
        osc2.frequency.value = mtof(note) * 1.01; 

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 2500;

        env.gain.setValueAtTime(0, time);
        env.gain.linearRampToValueAtTime(vol, time + 0.3); 
        env.gain.linearRampToValueAtTime(vol, time + dur - 0.1);
        env.gain.linearRampToValueAtTime(0, time + dur + 0.3);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(env).connect(dest);
        osc1.start(time);
        osc2.start(time);
        osc1.stop(time + dur + 0.5);
        osc2.stop(time + dur + 0.5);
        activeNodes.push(osc1, osc2, env);
    },
    
    drum: (ctx: AudioContext, dest: AudioNode, type: 'kick'|'snare'|'hat'|'timpani', time: number) => {
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        
        if (type === 'kick') {
            osc.frequency.setValueAtTime(120, time);
            osc.frequency.exponentialRampToValueAtTime(0.01, time + 0.5);
            env.gain.setValueAtTime(0.8, time);
            env.gain.exponentialRampToValueAtTime(0.001, time + 0.5);
            osc.connect(env).connect(dest);
        } else if (type === 'snare') {
            const noise = ctx.createBufferSource();
            const bSize = ctx.sampleRate * 0.5;
            const b = ctx.createBuffer(1, bSize, ctx.sampleRate);
            const d = b.getChannelData(0);
            for(let i=0; i<bSize; i++) d[i] = Math.random()*2-1;
            noise.buffer = b;
            const f = ctx.createBiquadFilter();
            f.type = 'highpass';
            f.frequency.value = 1000;
            env.gain.setValueAtTime(0.4, time);
            env.gain.exponentialRampToValueAtTime(0.001, time + 0.25);
            noise.connect(f).connect(env).connect(dest);
            noise.start(time);
            return;
        } else if (type === 'hat') {
             const noise = ctx.createBufferSource();
            const bSize = ctx.sampleRate * 0.1;
            const b = ctx.createBuffer(1, bSize, ctx.sampleRate);
            const d = b.getChannelData(0);
            for(let i=0; i<bSize; i++) d[i] = Math.random()*2-1;
            noise.buffer = b;
            const f = ctx.createBiquadFilter();
            f.type = 'highpass';
            f.frequency.value = 8000;
            env.gain.setValueAtTime(0.15, time);
            env.gain.exponentialRampToValueAtTime(0.001, time + 0.05);
            noise.connect(f).connect(env).connect(dest);
            noise.start(time);
            return;
        } else if (type === 'timpani') {
            osc.type = 'sine';
            osc.frequency.setValueAtTime(80, time);
            osc.frequency.linearRampToValueAtTime(60, time + 0.1); 
            env.gain.setValueAtTime(0.6, time);
            env.gain.linearRampToValueAtTime(0, time + 0.8);
            osc.connect(env).connect(dest);
        }
        osc.start(time);
        osc.stop(time + 1.0);
        activeNodes.push(osc, env);
    }
}

interface TrackData {
    bpm: number;
    loopStartBar: number; 
    sections: {
        name: string;
        bars: number; 
        lead?: (number | null)[]; 
        harmony?: (number | null)[]; 
        bass?: (number | null)[]; 
        drums?: (string | null)[]; 
    }[];
}

// --- GOLDEN SUN STYLE COMPOSITIONS ---

const THEMES: Record<string, TrackData> = {

    // === VERIDIAN ===
    // Style: "Kolima Forest" / "Imil"
    // Sad, Flute lead, Harp arpeggios, distinct B section.
    veridian: {
        bpm: 100,
        loopStartBar: 2,
        sections: [
            {
                name: 'Intro', bars: 2,
                harmony: seq([64,67,71,67, 64,67,71,67, 62,66,69,66, 62,66,69,66], [60,64,67,64, 60,64,67,64, 59,62,66,62, 59,62,66,62]),
                bass: seq([40,N,N,N,N,N,N,N, 38,N,N,N,N,N,N,N], [36,N,N,N,N,N,N,N, 35,N,N,N,N,N,N,N])
            },
            {
                name: 'Theme A', bars: 8,
                lead: seq(
                    [76,N,N,79, 76,N,74,N, 71,N,N,N, N,N,N,N], // Em
                    [69,N,N,71, 74,N,76,N, 74,N,71,N, 69,N,N,N], // D
                    [76,N,N,79, 81,N,79,N, 76,N,74,N, 71,N,N,N], // C
                    [67,N,69,71, 72,N,74,N, 76,N,N,N, 79,N,N,N], // B7 -> E
                    [76,N,N,79, 76,N,74,N, 71,N,N,N, N,N,N,N],
                    [69,N,N,71, 74,N,76,N, 74,N,71,N, 69,N,N,N],
                    [67,N,N,69, 71,N,74,N, 76,N,74,N, 71,N,N,N], 
                    [76,N,N,N, N,N,N,N, N,N,N,N, N,N,N,N]
                ),
                harmony: rep(seq(
                    [64,N,67,N, 64,N,67,N, 62,N,66,N, 62,N,66,N],
                    [60,N,64,N, 60,N,64,N, 59,N,62,N, 59,N,62,N]
                ), 4),
                bass: rep(seq(
                    [40,N,40,N, 40,N,40,N, 38,N,38,N, 38,N,38,N],
                    [36,N,36,N, 36,N,36,N, 35,N,35,N, 35,N,35,N]
                ), 4)
            },
            {
                name: 'Theme B (Key Change)', bars: 8,
                lead: seq(
                    [79,N,79,N, 79,N,77,N, 76,N,N,N, 74,N,N,N], // G Major feel
                    [72,N,72,N, 72,N,74,N, 76,N,N,N, N,N,N,N],
                    [79,N,79,N, 81,N,79,N, 76,N,77,N, 76,N,74,N],
                    [72,N,74,N, 76,N,79,N, 74,N,N,N, N,N,N,N],
                    // Climactic run
                    [84,N,N,N, 83,N,N,N, 81,N,N,N, 79,N,N,N],
                    [77,N,N,N, 76,N,N,N, 74,N,N,N, 72,N,N,N],
                    [71,N,72,N, 74,N,76,N, 77,N,79,N, 81,N,83,N],
                    [84,N,N,N, N,N,N,N, N,N,N,N, N,N,N,N]
                ),
                bass: seq(
                    [43,N,43,N, 43,N,55,N, 42,N,42,N, 42,N,54,N],
                    [41,N,41,N, 41,N,53,N, 40,N,40,N, 40,N,52,N],
                    [43,N,43,N, 43,N,55,N, 42,N,42,N, 42,N,54,N],
                    [41,N,41,N, 41,N,53,N, 40,N,40,N, 40,N,52,N],
                    // Walkdown
                    [48,N,48,N, 47,N,47,N, 45,N,45,N, 43,N,43,N],
                    [41,N,41,N, 40,N,40,N, 38,N,38,N, 36,N,36,N],
                    [35,35,35,35, 35,35,35,35, 35,35,35,35, 35,35,35,35], // Build
                    [47,N,N,N, 47,N,N,N, 47,N,N,N, 47,N,N,N]
                )
            }
        ]
    },

    // === PANTHEON ===
    // Style: "Isaac's Battle Theme"
    // Fast, Trumpets, Driving Drums, Heroic.
    pantheon: {
        bpm: 125,
        loopStartBar: 2,
        sections: [
            {
                name: 'Intro', bars: 2,
                drums: seq(
                    ['snare',N,'snare',N, 'snare',N,'snare',N, 'snare',N,'snare',N, 'snare',N,'snare',N],
                    ['snare','snare','snare','snare', 'snare','snare','snare','snare', 'kick',N,'kick',N, 'kick',N,'kick',N]
                ),
                bass: seq([43,N,N,N, 43,N,N,N, 43,N,N,N, 43,N,N,N], [43,N,N,N, 43,N,N,N, 55,55,55,55, 43,43,43,43])
            },
            {
                name: 'Theme A (Fanfare)', bars: 8,
                lead: seq(
                    [67,N,67,N, 67,71,72,74, 67,N,N,N, N,N,N,N], // G...
                    [76,N,74,N, 72,N,71,N, 72,N,N,N, 67,N,N,N], 
                    [64,N,66,N, 67,N,69,N, 71,N,72,N, 74,N,76,N], // Run up
                    [79,N,N,N, 74,N,N,N, 67,N,N,N, N,N,N,N], // High G
                    // Repeat
                    [67,N,67,N, 67,71,72,74, 67,N,N,N, N,N,N,N],
                    [76,N,74,N, 72,N,71,N, 72,N,N,N, 67,N,N,N],
                    [64,N,66,N, 67,N,69,N, 71,N,72,N, 74,N,76,N],
                    [79,N,N,N, 86,N,N,N, 83,N,N,N, 79,N,N,N] // Higher end
                ),
                bass: rep(seq(
                    [43,N,43,N, 55,N,43,N, 43,N,43,N, 55,N,43,N], // Active G bass
                    [48,N,48,N, 60,N,48,N, 48,N,48,N, 60,N,48,N], // C bass
                    [45,N,45,N, 57,N,45,N, 47,N,47,N, 59,N,47,N], // Am -> Bm
                    [48,N,48,N, 60,N,48,N, 50,N,50,N, 62,N,50,N]  // C -> D
                ), 2),
                drums: rep(seq(
                    ['kick',N,'hat',N, 'snare',N,'hat',N, 'kick',N,'kick',N, 'snare',N,'hat',N]
                ), 8)
            },
            {
                name: 'Theme B (Tension)', bars: 4,
                harmony: seq(
                    [60,63,67,63, 60,63,67,63, 60,63,67,63, 60,63,67,63], // Eb (Mode mixture)
                    [58,62,65,62, 58,62,65,62, 58,62,65,62, 58,62,65,62], // Bb
                    [56,60,63,60, 56,60,63,60, 56,60,63,60, 56,60,63,60], // Ab
                    [55,59,62,59, 55,59,62,59, 55,59,62,59, 55,59,62,59]  // G (Dominant)
                ),
                bass: seq(
                    [39,N,39,N, 39,N,39,N, 39,N,39,N, 39,N,39,N],
                    [34,N,34,N, 34,N,34,N, 34,N,34,N, 34,N,34,N],
                    [32,N,32,N, 32,N,32,N, 32,N,32,N, 32,N,32,N],
                    [31,31,31,31, 31,31,31,31, 43,N,N,N, 43,N,N,N]
                ),
                drums: rep(seq(['kick','kick','snare',N, 'kick','kick','snare',N]), 4)
            }
        ]
    },

    // === AETHELGARD ===
    // Style: Industrial/Battle
    // C Minor. Heavy Syncopated Bass.
    aethelgard: {
        bpm: 120,
        loopStartBar: 2,
        sections: [
            {
                name: 'Intro', bars: 2,
                bass: seq(
                    [36,N,36,N, 36,36,N,36, N,36,N,36, 39,43,36,N],
                    [36,N,36,N, 36,36,N,36, N,36,N,36, 39,43,36,N]
                ),
                drums: rep(seq(['kick',N,N,N, 'kick',N,N,N, 'snare',N,N,N, 'kick',N,N,N]), 2)
            },
            {
                name: 'Riff A', bars: 4,
                lead: seq(
                    [60,N,N,N, 63,N,62,N, 60,N,N,N, 58,N,55,N],
                    [60,N,60,N, 67,N,60,N, 65,N,60,N, 63,N,62,N],
                    [60,N,N,N, 63,N,62,N, 60,N,N,N, 72,N,70,N],
                    [67,65,63,62, 63,62,60,58, 60,N,N,N, N,N,N,N]
                ),
                bass: rep(seq(
                    [36,N,36,36, N,36,N,36, 36,N,36,36, 39,N,38,N]
                ), 4),
                drums: rep(seq(['kick',N,'hat',N, 'snare',N,'hat',N, 'kick',N,'kick',N, 'snare',N,'hat',N]), 4)
            },
            {
                name: 'Riff B', bars: 4,
                harmony: seq(
                    [48,51,55,51, 48,51,55,51, 48,51,55,51, 48,51,55,51], // Cm
                    [46,50,53,50, 46,50,53,50, 46,50,53,50, 46,50,53,50], // Bb
                    [44,48,51,48, 44,48,51,48, 44,48,51,48, 44,48,51,48], // Ab
                    [43,46,50,46, 43,46,50,46, 43,46,50,46, 43,46,50,46]  // G
                ),
                bass: seq(
                    [36,36,36,36, 36,36,36,36, 36,36,36,36, 36,36,36,36],
                    [34,34,34,34, 34,34,34,34, 34,34,34,34, 34,34,34,34],
                    [32,32,32,32, 32,32,32,32, 32,32,32,32, 32,32,32,32],
                    [31,31,31,31, 31,31,31,31, 31,31,31,31, 31,31,31,31]
                ),
                drums: rep(seq(['kick',N,'snare',N, 'kick',N,'snare',N]), 4)
            }
        ]
    },

    // === CHRONOMACH ===
    // Synthwave / Arps
    chronomach: {
        bpm: 135,
        loopStartBar: 0,
        sections: [
            {
                name: 'Theme', bars: 8,
                harmony: rep(seq(
                    [65,68,72,68, 65,68,72,68, 65,68,72,68, 65,68,72,68], // Fm
                    [63,66,70,66, 63,66,70,66, 63,66,70,66, 63,66,70,66], // Eb
                    [61,65,68,65, 61,65,68,65, 61,65,68,65, 61,65,68,65], // Db
                    [60,63,67,63, 60,63,67,63, 60,63,67,63, 60,63,67,63]  // C
                ), 2),
                lead: seq(
                    [77,N,N,N, 72,N,N,N, 68,N,N,N, 65,N,N,N],
                    [75,N,N,N, 70,N,N,N, 66,N,N,N, 63,N,N,N],
                    [73,N,N,N, 68,N,N,N, 65,N,N,N, 61,N,N,N],
                    [72,N,N,N, 67,N,N,N, 63,N,N,N, 60,N,N,N],
                    [77,N,72,N, 77,N,80,N, 72,N,68,N, 72,N,77,N],
                    [75,N,70,N, 75,N,79,N, 70,N,66,N, 70,N,75,N],
                    [73,N,68,N, 73,N,77,N, 68,N,65,N, 68,N,73,N],
                    [72,N,67,N, 72,N,76,N, 67,N,63,N, 67,N,72,N]
                ),
                bass: rep(seq(
                    [41,41,41,41, 41,41,41,41, 41,41,41,41, 41,41,41,41],
                    [39,39,39,39, 39,39,39,39, 39,39,39,39, 39,39,39,39],
                    [37,37,37,37, 37,37,37,37, 37,37,37,37, 37,37,37,37],
                    [36,36,36,36, 36,36,36,36, 36,36,36,36, 36,36,36,36]
                ), 2),
                drums: rep(seq(['kick',N,'hat',N, 'snare',N,'hat',N]), 8)
            }
        ]
    },

    celestial: {
        bpm: 50,
        loopStartBar: 0,
        sections: [{
            name: 'Hymn', bars: 8,
            harmony: seq(
                [60,N,64,N, 67,N,72,N, 60,N,64,N, 67,N,72,N],
                [62,N,66,N, 69,N,74,N, 62,N,66,N, 69,N,74,N],
                [59,N,62,N, 66,N,71,N, 59,N,62,N, 66,N,71,N],
                [60,N,64,N, 67,N,72,N, 60,N,64,N, 67,N,72,N],
                [57,N,60,N, 64,N,69,N, 57,N,60,N, 64,N,69,N],
                [55,N,59,N, 62,N,67,N, 55,N,59,N, 62,N,67,N],
                [53,N,57,N, 60,N,65,N, 53,N,57,N, 60,N,65,N],
                [55,N,59,N, 62,N,67,N, 55,N,59,N, 62,N,67,N]
            ),
            lead: seq(
                [72,N,N,N, N,N,N,N, 76,N,N,N, 79,N,N,N],
                [78,N,N,N, N,N,N,N, 74,N,N,N, N,N,N,N],
                [71,N,N,N, N,N,N,N, 74,N,N,N, N,N,N,N],
                [72,N,N,N, N,N,N,N, 67,N,N,N, N,N,N,N],
                [69,N,N,N, N,N,N,N, 72,N,N,N, 76,N,N,N],
                [67,N,N,N, N,N,N,N, 62,N,N,N, N,N,N,N],
                [65,N,N,N, 67,N,N,N, 69,N,N,N, 71,N,N,N],
                [72,N,N,N, 74,N,N,N, 76,N,N,N, 79,N,N,N]
            ),
            bass: rep(seq([36,N,N,N, N,N,N,N, 36,N,N,N, N,N,N,N]), 8)
        }]
    },
    
    weavers: {
        bpm: 70,
        loopStartBar: 0,
        sections: [{
            name: 'Loop', bars: 8,
            lead: seq(
                [64,N,66,N, 68,N,70,N, 72,N,76,N, 80,N,N,N],
                [N,N,N,N, 60,N,N,N, 56,N,N,N, N,N,N,N],
                [64,66,68,70, 72,N,N,N, 64,66,68,70, 72,N,N,N],
                [60,62,64,66, 68,N,N,N, 56,58,60,62, 64,N,N,N],
                [52,N,56,N, 60,N,64,N, 68,N,72,N, 76,N,N,N],
                [80,N,N,N, 76,N,N,N, 72,N,N,N, 68,N,N,N],
                [64,N,N,N, 66,N,N,N, 68,N,N,N, 70,N,N,N],
                [72,N,N,N, 70,N,N,N, 76,N,N,N, N,N,N,N]
            ),
            harmony: rep(seq(
                [60,N,64,N, 68,N,72,N, 60,N,64,N, 68,N,72,N],
                [56,N,60,N, 64,N,68,N, 56,N,60,N, 64,N,68,N]
            ), 4)
        }]
    }
}

THEMES['menu'] = THEMES['celestial']; 
THEMES['battle'] = { ...THEMES['aethelgard'], bpm: 145 }; 
THEMES['victory'] = { ...THEMES['pantheon'], bpm: 100 }; 
THEMES['defeat'] = { ...THEMES['veridian'], bpm: 60 }; 

// --- ENGINE CORE ---

const initAudio = () => {
    if (!audioCtx) {
        audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        masterGain = audioCtx.createGain();
        compressor = audioCtx.createDynamicsCompressor();
        reverbNode = audioCtx.createConvolver();
        
        reverbNode.buffer = createImpulseResponse(2.5, 3.5); 
        
        const reverbGain = audioCtx.createGain();
        reverbGain.gain.value = 0.4; 
        
        masterGain.gain.value = isMutedGlobally ? 0 : globalVolume;
        
        masterGain.connect(compressor);
        compressor.connect(audioCtx.destination);
        reverbNode.connect(reverbGain);
        reverbGain.connect(masterGain);
    }
    if (audioCtx.state === 'suspended') audioCtx.resume();
};

const playNote = (inst: string, note: number | null | string, time: number, duration: number) => {
    if (!audioCtx || !masterGain || !reverbNode || note === null) return;
    
    const dry = masterGain; 
    const wet = reverbNode; 

    if (typeof note === 'string') {
        Instruments.drum(audioCtx, dry, note as any, time);
        return;
    }

    if (typeof note === 'number') {
        switch (inst) {
            case 'lead': 
                if (currentTrackName === 'veridian') Instruments.flute(audioCtx, wet, note, time, duration);
                else if (currentTrackName === 'pantheon') Instruments.brass(audioCtx, wet, note, time, duration);
                else if (currentTrackName === 'aethelgard') Instruments.brass(audioCtx, dry, note, time, duration * 0.8);
                else if (currentTrackName === 'chronomach') Instruments.harp(audioCtx, dry, note, time, duration * 0.5);
                else Instruments.flute(audioCtx, wet, note, time, duration);
                break;
            case 'harmony':
                if (currentTrackName === 'veridian') Instruments.harp(audioCtx, dry, note, time, duration);
                else if (currentTrackName === 'pantheon') Instruments.brass(audioCtx, wet, note, time, duration, 0.15); // Stabs
                else if (currentTrackName === 'aethelgard') Instruments.strings(audioCtx, wet, note, time, duration * 2);
                else Instruments.harp(audioCtx, dry, note, time, duration);
                break;
            case 'bass':
                Instruments.bass(audioCtx, dry, note, time, duration);
                break;
        }
    }
};

const scheduler = () => {
    if (!audioCtx || !currentTrackName || !isPlaying) return;

    const theme = THEMES[currentTrackName];
    if (!theme) return;

    const secondsPerBeat = 60.0 / theme.bpm;
    const secondsPer16th = secondsPerBeat * 0.25;
    const lookahead = 0.1;

    // FIX: Calculate total bars properly for loop check
    const totalSongBars = theme.sections.reduce((acc, s) => acc + s.bars, 0);

    while (nextNoteTime < audioCtx.currentTime + lookahead) {
        
        // Loop Logic - Reset if we exceed total bars
        if (measureCount >= totalSongBars) {
            measureCount = theme.loopStartBar;
        }

        // 1. Locate current section
        let barCursor = 0;
        let activeSection = theme.sections[0];
        let sectionStartBar = 0;

        for (const s of theme.sections) {
            if (measureCount < barCursor + s.bars) {
                activeSection = s;
                sectionStartBar = barCursor;
                break;
            }
            barCursor += s.bars;
        }

        // 2. Calculate indices
        const barInSection = measureCount - sectionStartBar;
        const noteIndex = (barInSection * 16) + current16thNote;

        // 3. Play Notes
        if (activeSection.lead && activeSection.lead[noteIndex] !== undefined) 
            playNote('lead', activeSection.lead[noteIndex], nextNoteTime, secondsPer16th * 2); 
        
        if (activeSection.harmony && activeSection.harmony[noteIndex] !== undefined) 
            playNote('harmony', activeSection.harmony[noteIndex], nextNoteTime, secondsPer16th);
            
        if (activeSection.bass && activeSection.bass[noteIndex] !== undefined) 
            playNote('bass', activeSection.bass[noteIndex], nextNoteTime, secondsPer16th * 3);
            
        if (activeSection.drums && activeSection.drums[noteIndex] !== undefined) 
            playNote('drum', activeSection.drums[noteIndex], nextNoteTime, secondsPer16th);

        // 4. Advance
        nextNoteTime += secondsPer16th;
        current16thNote++;
        if (current16thNote === 16) {
            current16thNote = 0;
            measureCount++;
        }
    }
    timerID = window.setTimeout(scheduler, 25);
};

export const playMusic = (trackName: string) => { 
    initAudio();
    if (!audioCtx) return;

    const target = THEMES[trackName] ? trackName : 'menu';
    if (currentTrackName === target && isPlaying) return;
    
    if (isPlaying) stopMusic();
    
    currentTrackName = target as TrackName;
    isPlaying = true;
    current16thNote = 0;
    measureCount = 0;
    nextNoteTime = audioCtx.currentTime + 0.1;
    scheduler();
};

export const stopMusic = () => {
    isPlaying = false;
    if (timerID !== null) {
        clearTimeout(timerID);
        timerID = null;
    }
    const now = audioCtx?.currentTime || 0;
    activeNodes.forEach(n => {
        try { 
            if (n instanceof OscillatorNode || n instanceof AudioBufferSourceNode) n.stop(now + 0.1);
            if (n instanceof GainNode) n.gain.linearRampToValueAtTime(0, now + 0.1);
        } catch(e){}
    });
    activeNodes = [];
};

export const toggleMute = (): boolean => {
    initAudio();
    isMutedGlobally = !isMutedGlobally;
    if (masterGain && audioCtx) {
        masterGain.gain.setTargetAtTime(isMutedGlobally ? 0 : globalVolume, audioCtx.currentTime, 0.08);
    }
    return isMutedGlobally;
};

export const setMasterVolume = (volume: number): void => {
    globalVolume = Math.max(0, Math.min(1, volume));
    if (masterGain && audioCtx && !isMutedGlobally) {
        masterGain.gain.setTargetAtTime(globalVolume, audioCtx.currentTime, 0.05);
    }
};

export const getMasterVolume = (): number => globalVolume;

export type SfxType =
    | 'click'
    | 'confirm'
    | 'directive'
    | 'lore'
    | 'alert'
    | 'victory'
    | 'defeat'
    | 'rollTick'
    | 'triumph'
    | 'pyrrhic'
    | 'reversal'
    | 'sectorOp'
    | 'relic';

export const playSfx = (type: SfxType): void => {
    if (isMutedGlobally) return;
    try {
        initAudio();
        if (!audioCtx || !masterGain) return;
        const now = audioCtx.currentTime;
        const jitter = 1 + (Math.random() * 0.1 - 0.05);

        const tone = (freq: number, endFreq: number, dur: number, wave: OscillatorType, vol: number, offset = 0) => {
            if (!audioCtx || !masterGain) return;
            const osc = audioCtx.createOscillator();
            const env = audioCtx.createGain();
            osc.type = wave;
            osc.frequency.setValueAtTime(freq * jitter, now + offset);
            osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq * jitter), now + offset + dur);
            env.gain.setValueAtTime(0.0001, now + offset);
            env.gain.linearRampToValueAtTime(vol, now + offset + 0.012);
            env.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
            osc.connect(env).connect(masterGain);
            osc.start(now + offset);
            osc.stop(now + offset + dur + 0.02);
        };

        switch (type) {
            case 'click':
                tone(520, 390, 0.07, 'triangle', 0.16);
                break;
            case 'rollTick':
                tone(680, 520, 0.04, 'square', 0.1);
                break;
            case 'confirm':
                tone(440, 660, 0.12, 'triangle', 0.2);
                tone(660, 880, 0.14, 'sine', 0.16, 0.06);
                break;
            case 'triumph':
                tone(523, 523, 0.14, 'triangle', 0.24, 0);
                tone(659, 659, 0.16, 'triangle', 0.24, 0.07);
                tone(784, 1046, 0.34, 'sawtooth', 0.18, 0.14);
                tone(1046, 1318, 0.38, 'sine', 0.2, 0.18);
                break;
            case 'pyrrhic':
                tone(440, 415, 0.18, 'triangle', 0.2, 0);
                tone(311, 293, 0.26, 'sawtooth', 0.14, 0.1);
                break;
            case 'reversal':
                tone(180, 62, 0.32, 'sawtooth', 0.3, 0);
                tone(145, 55, 0.38, 'triangle', 0.26, 0.06);
                tone(240, 110, 0.24, 'square', 0.12, 0.12);
                break;
            case 'sectorOp':
                tone(392, 587, 0.14, 'triangle', 0.18, 0);
                tone(587, 784, 0.18, 'sine', 0.15, 0.08);
                break;
            case 'relic':
                tone(330, 494, 0.2, 'sine', 0.2, 0);
                tone(494, 740, 0.26, 'triangle', 0.22, 0.1);
                tone(740, 988, 0.36, 'sine', 0.2, 0.2);
                break;
            case 'directive':
                tone(220, 440, 0.22, 'sawtooth', 0.18);
                tone(554, 880, 0.28, 'triangle', 0.22, 0.08);
                break;
            case 'lore':
                tone(587, 880, 0.24, 'sine', 0.18);
                tone(880, 1174, 0.3, 'triangle', 0.14, 0.1);
                break;
            case 'alert':
                tone(260, 180, 0.22, 'sawtooth', 0.22);
                tone(220, 140, 0.25, 'sawtooth', 0.2, 0.16);
                break;
            case 'victory':
                tone(523, 523, 0.18, 'triangle', 0.22, 0);
                tone(659, 659, 0.18, 'triangle', 0.22, 0.12);
                tone(784, 1046, 0.45, 'triangle', 0.26, 0.24);
                break;
            case 'defeat':
                tone(349, 261, 0.35, 'sawtooth', 0.18, 0);
                tone(261, 174, 0.55, 'triangle', 0.2, 0.22);
                break;
        }
    } catch {
        // Audio context blocked prior to gesture; safe to ignore
    }
};