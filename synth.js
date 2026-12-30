// ---- Design-space constants ----
const DESIGN_W = 600;
const SHIFT_X = 100;

const sharedChannel = new BroadcastChannel('sphere-synth');
let whiteOutsideCount = 0;

let whiteOutsideSnapshot = 0;

const WHITE_OUTSIDE_MIN_INTERVAL_MS = 33;
let lastWhiteOutsideMsgTime = 0;

sharedChannel.onmessage = (e) => {
  if (e.data && e.data.type === 'whiteOutsideCount') {
    whiteOutsideCount = e.data.value;
  }
};

let synths = [];
let lfos = [];
let masterOn = false;
let dragging = null;
let mix = 0.5;

let vcfCutoff = 1000;
let smoothCutoff = 1000;
let vcfDepths = [0, 0];
let smoothVcfDepths = [0, 0];

let slopeMode = 1;

let delayTime = 0.3;
let smoothDelayTime = 0.3;
let delayFeedbackAmt = 0.35;
let smoothDelayFeedback = 0.35;
let delayMix = 0;
let smoothDelayMix = 0;

let reverbSize = 1.8;
let smoothReverbSize = 1.8;
let reverbDecay = 2.5;
let smoothReverbDecay = 2.5;
let reverbMix = 0;
let smoothReverbMix = 0;
let reverbDirty = true;

let smoothMix = 0.5;
let smoothLfoFreq = [1, 5];

let noisePitchDepth = [0, 0];
let smoothNoisePitchDepth = [0, 0];
const MAX_NOISE_PITCH_HZ = 120;
const NOISE_FREQ = 6;

let lfoPhase = [0, 0];
let lastLfoTime = 0;

let distortionAmt = 0;
let smoothDistortionAmt = 0;
const MAX_DISTORTION = 150;

let distortionNode = null;
let distortionCurve = null;

const DISTORTION_CURVE_LEN = 44100;
let distortionCurveBuffer = new Float32Array(DISTORTION_CURVE_LEN);
let lastDistortionAmt = -1;
let lastDistortionMode = -1;

let noiseMixX, noiseMixY;

let distortionMode = 0;
const DISTORTION_MODES = ['off', 'cub', 'hard', 'sinefold', 'asym', 'cheb', 'fold'];
const DISTORTION_MODE_LABELS = ['OFF', 'CUB', 'HARD', 'SINE', 'ASYM', 'CHEB', 'FOLD'];

let distModeBtnX, distModeBtnY;
const DIST_MODE_BTN_R = 10;

let adsr = { a: 0.20, d: 0.30, s: 0.6, r: 0.50 };
let smoothAdsr = { a: 0.20, d: 0.30, s: 0.6, r: 0.50 };
let adsrTrigger = false;
let adsrPulseUntil = 0;
let adsrValue = 0;
let adsrState = 'idle';
let lastEnvTime = 0;

let masterVolume = 0.6;
let smoothMasterVolume = 0.6;

const SEQ_STEPS = 16;
let seqPattern = [];
let seqKnobs = [];
let smoothSeqKnobs = [];
const SEQ_KNOB_RANGE = 100;
let seqBpm = 120;
let smoothSeqBpm = 120;
let seqPlaying = true;
let seqStepIndex = 0;
let seqLastAdvanceTime = 0;

let seqLatchedOffset = 0;
let smoothLatchedOffset = 0;

let seqDotX = [];
let seqDotY;
let seqDotR = 4;
let seqKnobY;
const SEQ_KNOB_R = 5;
let seqPanelY, seqPanelH;
let bpmX, bpmY;
let playX, playY, playW, playH;

const MIN_F = 50, MAX_F = 3000;
const FREQ_STEP = 1;

const KNOB_R = 22;
const FINE_R = 11;
const LFO_R = 11;
const SMALL_R = 11;
const DRAG_RANGE = 120;
const FINE_DRAG_RANGE = 60;
const SMOOTH = 0.18;

const LFO_MIN = 0.05, LFO_MAX = 28;
const MAX_DEPTH_HZ = 50;

const VCF_MIN = 20, VCF_MAX = 3000;
const MAX_VCF_DEPTH_HZ = 400;

const DELAY_TIME_MIN = 0.01, DELAY_TIME_MAX = 3.0;
const REVERB_SIZE_MIN = 0.2, REVERB_SIZE_MAX = 15.0;
const REVERB_DECAY_MIN = 0.5, REVERB_DECAY_MAX = 15.0;

const ADSR_A_MIN = 0.005, ADSR_A_MAX = 2.0;
const ADSR_D_MIN = 0.005, ADSR_D_MAX = 2.0;
const ADSR_R_MIN = 0.005, ADSR_R_MAX = 4.0;

const BPM_MIN = 15, BPM_MAX = 300, BPM_STEP = 1;

const waveOptions = [
  { type: 'sine',     label: '∿' },
  { type: 'sawtooth', label: '◺' },
  { type: 'triangle', label: '△' },
  { type: 'square',   label: '⊓' },
];

const ICON_SIZE = 13;
const ICON_GAP = 2;

let synthX = [];
let fineX, fineY;
let depthX = [];
let depthY = [];
let knobY;
let iconsY;
let mixX, mixY;
let lfoFreqX = [];
let lfoFreqY;
let lfoIconGridX = [];
let lfoIconGridY;
let vcfX, vcfY;
let vcfDepthX, vcfDepthY;

let noisePitchX = [], noisePitchY;

let btnX, btnY, btnW, btnH, btnR;

let dTimeX, dTimeY;
let dFbX, dFbY;
let dMixX, dMixY;

let rSizeX, rSizeY;
let rDecayX, rDecayY;
let rMixX, rMixY;

let adsrKnobX = [];
let adsrKnobY;
let adsrTrigX, adsrTrigY, adsrTrigW, adsrTrigH;
let adsrPanelY, adsrPanelH;

// ---- AUDIO NODES ----
let masterFilters = [];
let ampGain;
let delayNode, delayFeedback, delayWet, delayDry;
let reverbNode, reverbWet, reverbDry;

// ---- MASTER LIMITER (new) ----
let limiterNode = null;
let brickNode = null;

// ---- RECORDING ----
let recorder;
let soundFile;
let isRecording = false;
let recordStartTime = 0;
const RECORD_DURATION = 10000;
let recBtnX, recBtnY;
const REC_BTN_R = 22;
let recDone = false;
let recordTap;

function setup() {
  createCanvas(400, 900);
  lastEnvTime = millis() / 1000;
  seqLastAdvanceTime = millis() / 1000;
  lastLfoTime = millis() / 1000;

  if (typeof p5.Oscillator === 'undefined') {
    console.error('p5.sound not loaded!');
    return;
  }

  lfos = [
    { freq: 1, waveform: 'sine' },
    { freq: 5, waveform: 'sine' },
  ];

  for (let i = 0; i < 2; i++) {
    let s = {
      osc: new p5.Oscillator('sine'),
      baseFreq: 440,
      fineOffset: 0,
      smoothFreq: 440,
      waveform: 'sine',
      depths: [0, 0],
      smoothDepths: [0, 0],
    };
    s.osc.amp(0);
    s.osc.start();
    s.osc.freq(s.baseFreq);
    synths.push(s);
  }

  buildAudioChain();

  for (let i = 0; i < SEQ_STEPS; i++) {
    seqPattern.push(false);
    seqKnobs.push(0);
    smoothSeqKnobs.push(0);
  }

  let inward = 60;
  synthX = [DESIGN_W / 4 + inward, (3 * DESIGN_W) / 4 - inward];
  knobY = 155;

  iconsY = knobY - KNOB_R * 1.2 - 30;

  fineX = [synthX[0], synthX[1]];
  fineY = knobY + 75;

  let leftX0  = synthX[0] - KNOB_R * 1.2 - LFO_R - 10;
  let rightX1 = synthX[1] + KNOB_R * 1.2 + LFO_R + 10;
  depthX = [[leftX0, leftX0], [rightX1, rightX1]];
  depthY = [knobY - (LFO_R + 10), knobY + (LFO_R + 10) + 6];

  mixX = DESIGN_W / 2;
  mixY = iconsY + ICON_SIZE / 2;

  vcfX = DESIGN_W / 2;
  vcfY = knobY + 10;

  vcfDepthX = [DESIGN_W / 2 - 24, DESIGN_W / 2 + 24];
  vcfDepthY = vcfY + KNOB_R * 1.2 + 52;

  const lfoIconsShift = 2 * ICON_SIZE + ICON_GAP;
  lfoFreqX = [DESIGN_W / 2 - 24, DESIGN_W / 2 + 24];
  lfoFreqY = fineY + FINE_R + 70 + lfoIconsShift;

  lfoIconGridY = lfoFreqY - LFO_R - 14 - (2 * ICON_SIZE + ICON_GAP);
  lfoIconGridX = [
    lfoFreqX[0] - (2 * ICON_SIZE + ICON_GAP) / 2,
    lfoFreqX[1] - (2 * ICON_SIZE + ICON_GAP) / 2,
  ];

  noisePitchX = [synthX[0], synthX[1]];
  noisePitchY = lfoFreqY + LFO_R + 40 + 45;

  noiseMixX = DESIGN_W / 2;
  noiseMixY = mixY - KNOB_R / 1.6 - 50;

  distModeBtnX = noiseMixX + LFO_R + 24;
  distModeBtnY = noiseMixY;

  const rowGap = 40;
  const colGap = 40;
  const extraDown = 30;

  dMixX = depthX[0][0];
  dMixY = lfoFreqY + extraDown;
  dFbX = dMixX + colGap;
  dFbY = dMixY;
  dTimeX = dMixX;
  dTimeY = dMixY - rowGap;

  rSizeX = depthX[1][0];
  rSizeY = dMixY - rowGap;
  rDecayX = depthX[1][0];
  rDecayY = dMixY;
  rMixX = depthX[1][0] - colGap;
  rMixY = dMixY;

  seqPanelY = dMixY + 115;
  seqPanelH = 105;
  seqDotY   = seqPanelY + 36;
  seqKnobY  = seqDotY + 30;

  let stepsTotalW = (SEQ_STEPS - 1) * 18;
  let seqStartX = dMixX;
  for (let i = 0; i < SEQ_STEPS; i++) {
    seqDotX.push(seqStartX + i * 18);
  }

  playW = 80;
  playH = 22;
  playX = DESIGN_W / 2 - playW / 2;
  playY = seqPanelY + 6;

  bpmX = DESIGN_W / 2;
  bpmY = (noisePitchY + playY) / 2 - 10;

  adsrPanelY = seqPanelY + seqPanelH + 10;
  adsrPanelH = 150;
  adsrKnobY = adsrPanelY + 90;

  const gap = 44;
  let totalW = gap * 4;
  let startX = DESIGN_W / 2 - totalW / 2;
  adsrKnobX = [
    startX,
    startX + gap,
    startX + gap * 2,
    startX + gap * 3,
    startX + gap * 4,
  ];

  adsrTrigW = 120;
  adsrTrigH = 28;
  adsrTrigX = DESIGN_W / 2 - adsrTrigW / 2;
  adsrTrigY = adsrKnobY - 66;

  btnR = KNOB_R;
  btnW = btnR * 2;
  btnH = btnR * 2;
  btnX = synthX[1];
  btnY = noiseMixY;

  recBtnX = DESIGN_W / 2;
  recBtnY = 800;

  recorder = new p5.SoundRecorder();
  soundFile = new p5.SoundFile();
  recorder.setInput(recordTap);

  userStartAudio();
}

function buildAudioChain() {
  let ctx = getAudioContext();

  masterFilters = [];
  const stageCount = Math.max(1, Math.min(4, slopeMode));
  for (let i = 0; i < stageCount; i++) {
    let f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.frequency.value = smoothCutoff;
    f.Q.value = 0.7;
    masterFilters.push(f);
  }

  ampGain = ctx.createGain();
  ampGain.gain.value = 0;

  delayNode = ctx.createDelay(1.0);
  delayNode.delayTime.value = smoothDelayTime;
  delayFeedback = ctx.createGain();
  delayFeedback.gain.value = smoothDelayFeedback;
  delayWet = ctx.createGain();
  delayWet.gain.value = 0;
  delayDry = ctx.createGain();
  delayDry.gain.value = 1;

  delayNode.connect(delayFeedback);
  delayFeedback.connect(delayNode);
  delayNode.connect(delayWet);

  reverbNode = ctx.createConvolver();
  reverbNode.buffer = makeImpulseResponse(ctx, smoothReverbSize, smoothReverbDecay);
  reverbWet = ctx.createGain();
  reverbWet.gain.value = 0;
  reverbDry = ctx.createGain();
  reverbDry.gain.value = 1;
  reverbNode.connect(reverbWet);

  for (let s of synths) {
    s.osc.disconnect();
    s.osc.connect(masterFilters[0]);
  }
  for (let i = 0; i < masterFilters.length - 1; i++) {
    masterFilters[i].connect(masterFilters[i + 1]);
  }

  distortionNode = ctx.createWaveShaper();
  distortionCurve = makeDistortionCurve(0, DISTORTION_MODES[distortionMode], distortionCurveBuffer);
  distortionNode.curve = distortionCurve;
  distortionNode.oversample = 'none';

  masterFilters[masterFilters.length - 1].connect(distortionNode);
  distortionNode.connect(ampGain);

  ampGain.connect(delayDry);
  ampGain.connect(delayNode);

  delayDry.connect(reverbDry);
  delayWet.connect(reverbDry);
  delayDry.connect(reverbNode);
  delayWet.connect(reverbNode);

  // ---- Final mix bus + master limiter chain ----
  recordTap = new p5.Gain();
  reverbDry.connect(recordTap);
  reverbWet.connect(recordTap);

  // 1. Limiter — catches peaks above -3 dBFS
  limiterNode = ctx.createDynamicsCompressor();
  limiterNode.threshold.value = -3;
  limiterNode.knee.value = 0;
  limiterNode.ratio.value = 20;
  limiterNode.attack.value = 0.003;
  limiterNode.release.value = 0.05;

  // 2. Brick-wall hard clip — clamps to exactly ±1 (0 dBFS)
  brickNode = ctx.createWaveShaper();
  let brickCurve = new Float32Array(1024);
  for (let i = 0; i < brickCurve.length; i++) {
    let x = (i * 2) / brickCurve.length - 1;
    brickCurve[i] = Math.max(-1, Math.min(1, x));
  }
  brickNode.curve = brickCurve;
  brickNode.oversample = 'none';

  // Wire: recordTap → limiter → brick → speakers
  recordTap.connect(limiterNode);
  limiterNode.connect(brickNode);
  brickNode.connect(ctx.destination);
}

function makeDistortionCurve(amount, mode, outCurve) {
  const n = outCurve ? outCurve.length : DISTORTION_CURVE_LEN;
  const curve = outCurve || new Float32Array(n);
  const k = amount;

  if (mode === 'off' || k <= 0) {
    for (let i = 0; i < n; i++) {
      curve[i] = (i * 2) / n - 1;
    }
    return curve;
  }

  for (let i = 0; i < n; i++) {
    let x = (i * 2) / n - 1;
    let y = x;

    switch (mode) {
      case 'cub': {
        y = x - (k / 3) * (x * x * x);
        break;
      }
      case 'hard': {
        y = Math.abs(((x * k) % 4) - 2) - 1;
        break;
      }
      case 'sinefold': {
        let g = 1 + k * 0.4;
        y = Math.sin(g * x * Math.PI / 2);
        break;
      }
      case 'asym': {
        y = (2 / Math.PI) * Math.atan(k * x);
        break;
      }
      case 'cheb': {
        let g = 1 + k * 0.1;
        let u = Math.max(-1, Math.min(1, g * x));
        let t3 = 4 * u * u * u - 3 * u;
        let t4 = 8 * u * u * u * u - 8 * u * u + 1;
        y = 0.5 * t3 + 0.5 * (t4 - 0.5);
        y = Math.max(-1, Math.min(1, y));
        break;
      }
      case 'fold': {
        let g = 1 + k * 0.5;
        let v = x * g;
        y = Math.abs(((v % 4) + 4) % 4 - 2) - 1;
        break;
      }
    }

    curve[i] = y;
  }
  return curve;
}

function makeImpulseResponse(ctx, seconds, decay) {
  let rate = ctx.sampleRate;
  let length = Math.max(1, Math.floor(rate * seconds));
  let impulse = ctx.createBuffer(2, length, rate);
  for (let ch = 0; ch < 2; ch++) {
    let data = impulse.getChannelData(ch);
    for (let i = 0; i < length; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / length, decay);
    }
  }
  return impulse;
}

function draw() {
  background(25);

  whiteOutsideSnapshot = whiteOutsideCount;

  push();
  translate(-SHIFT_X, 0);

  smoothMix = lerp(smoothMix, mix, SMOOTH);
  for (let k = 0; k < 2; k++) smoothLfoFreq[k] = lerp(smoothLfoFreq[k], lfos[k].freq, SMOOTH);
  smoothCutoff = lerp(smoothCutoff, vcfCutoff, SMOOTH);
  for (let k = 0; k < 2; k++) smoothVcfDepths[k] = lerp(smoothVcfDepths[k], vcfDepths[k], SMOOTH);
  for (let i = 0; i < 2; i++) {
    smoothNoisePitchDepth[i] = lerp(smoothNoisePitchDepth[i], noisePitchDepth[i], SMOOTH);
  }
  smoothDistortionAmt = lerp(smoothDistortionAmt, distortionAmt, SMOOTH);

  smoothDelayTime = lerp(smoothDelayTime, delayTime, SMOOTH);
  smoothDelayFeedback = lerp(smoothDelayFeedback, delayFeedbackAmt, SMOOTH);
  smoothDelayMix = lerp(smoothDelayMix, delayMix, SMOOTH);

  smoothReverbSize = lerp(smoothReverbSize, reverbSize, SMOOTH);
  smoothReverbDecay = lerp(smoothReverbDecay, reverbDecay, SMOOTH);
  smoothReverbMix = lerp(smoothReverbMix, reverbMix, SMOOTH);

  smoothMasterVolume = lerp(smoothMasterVolume, masterVolume, SMOOTH);
  smoothSeqBpm = lerp(smoothSeqBpm, seqBpm, SMOOTH);

  smoothAdsr.a = lerp(smoothAdsr.a, adsr.a, SMOOTH);
  smoothAdsr.d = lerp(smoothAdsr.d, adsr.d, SMOOTH);
  smoothAdsr.s = lerp(smoothAdsr.s, adsr.s, SMOOTH);
  smoothAdsr.r = lerp(smoothAdsr.r, adsr.r, SMOOTH);

  for (let i = 0; i < SEQ_STEPS; i++) {
    smoothSeqKnobs[i] = lerp(smoothSeqKnobs[i], seqKnobs[i], SMOOTH);
  }
  smoothLatchedOffset = lerp(smoothLatchedOffset, seqLatchedOffset, SMOOTH);

  if (reverbDirty) {
    regenerateReverbIR();
    reverbDirty = false;
  }

  updateSequencer();
  updateLfoPhases();

  let seqOffset = getSeqToneOffset();

  for (let i = 0; i < 2; i++) {
    let s = synths[i];
    let targetFreq = s.baseFreq + s.fineOffset;
    s.smoothFreq = lerp(s.smoothFreq, targetFreq, SMOOTH);
    for (let k = 0; k < 2; k++) {
      s.smoothDepths[k] = lerp(s.smoothDepths[k], s.depths[k], SMOOTH);
    }
    applyFreq(i, seqOffset);
  }

  updateEnvelope();
  applyVcf();
  applyFx();
  updateAmps();

  drawSynth(0);
  drawSynth(1);
  drawMixKnob();
  drawVcfControls();
  drawNoisePitchKnobs();
  drawDistortionKnob();
  drawDistortionModeButton();
  drawDelayBlock();
  drawReverbBlock();
  drawLfoFreqKnobs();
  drawSequencer();
  drawAdsrSection();
  drawMasterButton();
  drawRecButton();

  pop();
}

function drawRecButton() {
  let cx = recBtnX;
  let cy = recBtnY;

  if (isRecording && millis() - recordStartTime >= RECORD_DURATION) {
    stopRecording();
  }

  noStroke();
  if (isRecording) {
    let pulse = 0.6 + 0.4 * sin(millis() / 120);
    fill(255, 60, 60, 255 * pulse);
  } else if (recDone) {
    fill(120);
  } else {
    fill(200, 40, 40);
  }
  circle(cx, cy, REC_BTN_R * 2);

  noFill();
  stroke(isRecording ? color(255, 120, 120) : color(90));
  strokeWeight(isRecording ? 3 : 1.5);
  circle(cx, cy, REC_BTN_R * 2 + 8);

  noStroke();
  fill(isRecording ? 255 : 240);
  circle(cx, cy, REC_BTN_R * 0.9);

  fill(220);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(9);
  text(isRecording ? 'REC...' : 'REC 10 sec', cx, cy + REC_BTN_R + 14);
}

function startRecording() {
  if (isRecording || recDone) return;
  userStartAudio();
  isRecording = true;
  recordStartTime = millis();
  recorder.record(soundFile);
}

function stopRecording() {
  if (!isRecording) return;
  isRecording = false;
  recDone = true;
  recorder.stop();
  setTimeout(() => {
    save(soundFile, 'sphere-synth-recording.wav');
    recDone = false;
  }, 200);
}

function getSeqToneOffset() {
  if (seqPlaying) {
    return smoothLatchedOffset;
  }
  let sum = 0;
  for (let i = 0; i < SEQ_STEPS; i++) {
    if (seqPattern[i]) sum += seqKnobs[i];
  }
  return sum;
}

function regenerateReverbIR() {
  if (!reverbNode) return;
  let ctx = getAudioContext();
  reverbNode.buffer = makeImpulseResponse(ctx, smoothReverbSize, smoothReverbDecay);
}

function applyFx() {
  if (!delayNode) return;
  let now = getAudioContext().currentTime;

  delayNode.delayTime.setTargetAtTime(smoothDelayTime, now, 0.02);
  delayFeedback.gain.setTargetAtTime(smoothDelayFeedback * 0.9, now, 0.02);
  delayWet.gain.setTargetAtTime(smoothDelayMix, now, 0.02);
  delayDry.gain.setTargetAtTime(1 - smoothDelayMix * 0.5, now, 0.02);

  reverbWet.gain.setTargetAtTime(smoothReverbMix * 0.8, now, 0.02);
  reverbDry.gain.setTargetAtTime(1 - smoothReverbMix * 0.5, now, 0.02);

  if (ampGain) {
    let envBoost = adsrValue * 1;
    let finalAmp = constrain(smoothMasterVolume + envBoost, 0, 1);
    ampGain.gain.setTargetAtTime(finalAmp, now, 0.01);
  }

  if (distortionNode) {
    let knob01 = smoothDistortionAmt / 100;
    let rnd01 = (whiteOutsideSnapshot % 100) / 100;
    let amt = knob01 * rnd01 * MAX_DISTORTION;

    let amtQ = Math.round(amt * 2) / 2;

    if (amtQ !== lastDistortionAmt || distortionMode !== lastDistortionMode) {
      distortionCurve = makeDistortionCurve(amtQ, DISTORTION_MODES[distortionMode], distortionCurveBuffer);
      distortionNode.curve = distortionCurve;
      lastDistortionAmt = amtQ;
      lastDistortionMode = distortionMode;
    }
  }
}

function fireAdsr() {
  adsrTrigger = true;
  let stepDurMs = (60.0 / smoothSeqBpm) * 1000 / 4;
  adsrPulseUntil = millis() + Math.max(30, stepDurMs * 0.8);
}

function updateSequencer() {
  if (!seqPlaying) return;

  let now = millis() / 1000;
  let stepDur = (60.0 / smoothSeqBpm) / 4;
  if (now - seqLastAdvanceTime >= stepDur) {
    seqLastAdvanceTime += stepDur;
    seqStepIndex = (seqStepIndex + 1) % SEQ_STEPS;

    if (seqPattern[seqStepIndex]) {
      seqLatchedOffset = seqKnobs[seqStepIndex];
      fireAdsr();
    }
  }
}

function perlinHard(t, seed) {
  let a = noise(t + seed) * 2 - 1;
  let b = (noise(t * 3 + seed + 50) * 2 - 1) * 0.5;
  return constrain(a + b, -1.5, 1.5) / 1.5;
}

function updateLfoPhases() {
  let now = millis() / 1000;
  let dt = now - lastLfoTime;
  lastLfoTime = now;
  if (dt < 0) dt = 0;
  if (dt > 0.1) dt = 0.1;

  for (let k = 0; k < 2; k++) {
    lfoPhase[k] += TWO_PI * smoothLfoFreq[k] * dt;
    if (lfoPhase[k] > TWO_PI * 1000) lfoPhase[k] -= TWO_PI * 1000;
  }
}

function updateEnvelope() {
  let now = millis() / 1000;
  let dt = now - lastEnvTime;
  lastEnvTime = now;
  if (dt > 0.1) dt = 0.1;
  if (dt < 0) dt = 0;

  if (adsrTrigger && millis() >= adsrPulseUntil) {
    adsrTrigger = false;
  }

  if (adsrTrigger && (adsrState === 'idle' || adsrState === 'release' || adsrState === 'sustain')) {
    adsrState = 'attack';
  } else if (!adsrTrigger && (adsrState === 'attack' || adsrState === 'decay' || adsrState === 'sustain')) {
    adsrState = 'release';
  }

  const A = Math.max(0.005, smoothAdsr.a);
  const D = Math.max(0.005, smoothAdsr.d);
  const S = smoothAdsr.s;
  const R = Math.max(0.005, smoothAdsr.r);

  if (adsrState === 'attack') {
    adsrValue += dt / A;
    if (adsrValue >= 1) { adsrValue = 1; adsrState = 'decay'; }
  } else if (adsrState === 'decay') {
    let span = 1 - S;
    if (span <= 0) { adsrValue = S; adsrState = 'sustain'; }
    else {
      adsrValue -= (dt / D) * span;
      if (adsrValue <= S) { adsrValue = S; adsrState = 'sustain'; }
    }
  } else if (adsrState === 'sustain') {
    adsrValue = S;
  } else if (adsrState === 'release') {
    adsrValue -= dt / R;
    if (adsrValue <= 0) { adsrValue = 0; adsrState = 'idle'; }
  }

  adsrValue = constrain(adsrValue, 0, 1);
}

function drawSynth(idx) {
  let s = synths[idx];
  let cx = synthX[idx];

  drawIconsFor(idx, cx);
  for (let k = 0; k < 2; k++) drawDepthKnob(idx, k);

  drawKnob(cx, knobY, s.smoothFreq, MIN_F, MAX_F, color(100, 200, 255), KNOB_R);

  fill(200);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(13);
  text(`${formatFreq(s.smoothFreq)} Hz`, cx, knobY + 42);

  drawFineKnob(idx);
}

function formatFreq(f) {
  let r = Math.round(f * 10) / 10;
  return Number.isInteger(r) ? r.toString() : r.toFixed(1);
}

function drawFineKnob(idx) {
  let s = synths[idx];
  let cx = fineX[idx];
  let cy = fineY;

  let norm = map(s.fineOffset, -1, 1, 0, 1);
  drawKnob(cx, cy, norm, 0, 1, color(180, 130, 255), FINE_R);

  stroke(120);
  strokeWeight(1.5);
  line(cx, cy - FINE_R - 5, cx, cy - FINE_R - 1);

  fill(180);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(9);
  text(`${s.fineOffset >= 0 ? '+' : ''}${s.fineOffset.toFixed(1)}`, cx, cy + FINE_R + 14);
  textSize(7);
  text('FINE Hz', cx, cy + FINE_R + 24);
}

function drawDepthKnob(idx, k) {
  let s = synths[idx];
  let cx = depthX[idx][k];
  let cy = depthY[k];
  let depth = s.smoothDepths[k];

  drawKnob(cx, cy, depth, 0, 100, color(255, 100, 160), LFO_R);

  fill(160);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(8);
  text(`LFO${k + 1}`, cx, cy + LFO_R + 11);
  textSize(7);
  text(`${depth.toFixed(0)}%`, cx, cy + LFO_R + 20);
}

function drawVcfControls() {
  let norm = logNorm(smoothCutoff, VCF_MIN, VCF_MAX);
  drawKnob(vcfX, vcfY, norm, 0, 1, color(120, 255, 180), KNOB_R);

  fill(200);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(10);
  text(`VCF ${Math.round(smoothCutoff)} Hz`, vcfX, vcfY + KNOB_R * 1.2 + 12);

  for (let k = 0; k < 2; k++) {
    let cx = vcfDepthX[k];
    let cy = vcfDepthY;
    let depth = smoothVcfDepths[k];
    drawKnob(cx, cy, depth, 0, 100, color(120, 255, 180), SMALL_R);

    fill(160);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(8);
    text(`VCF LFO${k + 1}`, cx, cy + SMALL_R + 11);
    textSize(7);
    text(`${depth.toFixed(0)}%`, cx, cy + SMALL_R + 20);
  }
}

function drawNoisePitchKnobs() {
  for (let i = 0; i < 2; i++) {
    let cx = noisePitchX[i];
    let cy = noisePitchY;
    let r = LFO_R;
    let norm = smoothNoisePitchDepth[i] / 100;

    drawKnob(cx, cy, norm, 0, 1, color(255, 140, 90), r);

    fill(200);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(9);
    text(`NOISE ${i + 1} ${Math.round(smoothNoisePitchDepth[i])}%`, cx, cy + r * 1.2 + 12);

    textSize(7);
    fill(150);
    text(`${Math.round(MAX_NOISE_PITCH_HZ * norm)} Hz → OSC${i + 1}`, cx, cy + r * 1.2 + 22);
  }
}

function drawDistortionKnob() {
  let cx = noiseMixX;
  let cy = noiseMixY;
  let r = LFO_R;
  let norm = smoothDistortionAmt / 100;

  drawKnob(cx, cy, norm, 0, 1, color(220, 120, 220), r);

  fill(200);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(9);
  text(`SPHERE GRAVITY ${Math.round(smoothDistortionAmt)}%`, cx, cy + r * 1.2 + 12);
}

function drawDistortionModeButton() {
  let cx = distModeBtnX;
  let cy = distModeBtnY;
  let r = DIST_MODE_BTN_R;

  noStroke();
  fill(50);
  circle(cx, cy, r * 2.7);

  noFill();
  stroke(220, 120, 220);
  strokeWeight(1);
  circle(cx, cy, r * 2.7);

  fill(220, 120, 220);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(8);
  text(DISTORTION_MODE_LABELS[distortionMode], cx, cy);
}

function applyVcf() {
  if (!masterFilters || masterFilters.length === 0) return;
  let mod = 0;
  for (let k = 0; k < 2; k++) {
    let w = lfoWaveValue(lfos[k].waveform, lfoPhase[k]);
    mod += w * (smoothVcfDepths[k] / 100) * MAX_VCF_DEPTH_HZ;
  }
  let cutoff = constrain(smoothCutoff + mod, 20, 20000);
  let now = getAudioContext().currentTime;
  for (let f of masterFilters) {
    f.frequency.setTargetAtTime(cutoff, now, 0.01);
  }
}

function lfoWaveValue(type, phase) {
  let s = Math.sin(phase);
  switch (type) {
    case 'sine':     return s;
    case 'square':   return s >= 0 ? 1 : -1;
    case 'sawtooth': {
      let p = (phase % TWO_PI) / TWO_PI;
      if (p < 0) p += 1;
      return p * 2 - 1;
    }
    case 'triangle': {
      let p = (phase % TWO_PI) / TWO_PI;
      if (p < 0) p += 1;
      return p < 0.5 ? (p * 4 - 1) : (3 - p * 4);
    }
  }
  return s;
}

function drawDelayBlock() {
  stroke(70);
  strokeWeight(1);
  noFill();
  triangle(dTimeX, dTimeY, dMixX, dMixY, dFbX, dFbY);

  let timeNorm = (smoothDelayTime - DELAY_TIME_MIN) / (DELAY_TIME_MAX - DELAY_TIME_MIN);
  drawKnob(dTimeX, dTimeY, constrain(timeNorm, 0, 1), 0, 1, color(255, 200, 120), SMALL_R);
  fill(160); noStroke(); textAlign(CENTER, CENTER);
  textSize(8); text('TIME', dTimeX, dTimeY - SMALL_R - 23);
  textSize(7); text(`${Math.round(smoothDelayTime * 1000)} ms`, dTimeX, dTimeY - SMALL_R - 12);

  drawKnob(dMixX, dMixY, smoothDelayMix, 0, 1, color(255, 200, 120), SMALL_R);
  fill(160); noStroke(); textAlign(CENTER, CENTER);
  textSize(8); text('D/W', dMixX, dMixY + SMALL_R + 11);
  textSize(7); text(`${Math.round(smoothDelayMix * 100)}%`, dMixX, dMixY + SMALL_R + 20);

  drawKnob(dFbX, dFbY, smoothDelayFeedback, 0, 1, color(255, 200, 120), SMALL_R);
  fill(160); noStroke(); textAlign(CENTER, CENTER);
  textSize(8); text('FEEDBACK', dFbX, dFbY + SMALL_R + 11);
  textSize(7); text(`${Math.round(smoothDelayFeedback * 100)}%`, dFbX, dFbY + SMALL_R + 20);
}

function drawReverbBlock() {
  stroke(70);
  strokeWeight(1);
  noFill();
  triangle(rSizeX, rSizeY, rDecayX, rDecayY, rMixX, rMixY);

  let sizeNorm = (smoothReverbSize - REVERB_SIZE_MIN) / (REVERB_SIZE_MAX - REVERB_SIZE_MIN);
  drawKnob(rSizeX, rSizeY, constrain(sizeNorm, 0, 1), 0, 1, color(140, 220, 255), SMALL_R);
  fill(160); noStroke(); textAlign(CENTER, CENTER);
  textSize(8); text('SIZE', rSizeX, rSizeY - SMALL_R - 23);
  textSize(7); text(`${smoothReverbSize.toFixed(2)} s`, rSizeX, rSizeY - SMALL_R - 12);

  let decayNorm = (smoothReverbDecay - REVERB_DECAY_MIN) / (REVERB_DECAY_MAX - REVERB_DECAY_MIN);
  drawKnob(rDecayX, rDecayY, constrain(decayNorm, 0, 1), 0, 1, color(140, 220, 255), SMALL_R);
  fill(160); noStroke(); textAlign(CENTER, CENTER);
  textSize(8); text('DECAY', rDecayX, rDecayY + SMALL_R + 11);
  textSize(7); text(`${smoothReverbDecay.toFixed(1)}`, rDecayX, rDecayY + SMALL_R + 20);

  drawKnob(rMixX, rMixY, smoothReverbMix, 0, 1, color(140, 220, 255), SMALL_R);
  fill(160); noStroke(); textAlign(CENTER, CENTER);
  textSize(8); text('D/W', rMixX, rMixY + SMALL_R + 11);
  textSize(7); text(`${Math.round(smoothReverbMix * 100)}%`, rMixX, rMixY + SMALL_R + 20);
}

function getIconsLayout(cx) {
  let total = waveOptions.length;
  let totalW = total * ICON_SIZE + (total - 1) * ICON_GAP;
  return { startX: cx - totalW / 2, y: iconsY };
}

function drawIconsFor(idx, cx) {
  let { startX, y } = getIconsLayout(cx);
  let selectedType = synths[idx].waveform;

  waveOptions.forEach((opt, i) => {
    let x = startX + i * (ICON_SIZE + ICON_GAP);
    let selected = opt.type === selectedType;

    noStroke();
    fill(selected ? color(100, 200, 255) : 50);
    rect(x, y, ICON_SIZE, ICON_SIZE, 3);

    fill(selected ? 20 : 200);
    textAlign(CENTER, CENTER);
    textSize(9);
    text(opt.label, x + ICON_SIZE / 2, y + ICON_SIZE / 2 + 1);
  });
}

function drawKnob(cx, cy, value, minV, maxV, accent, r) {
  push();
  translate(cx, cy);

  noFill();
  stroke(70);
  strokeWeight(max(3, r * 0.28));
  arc(0, 0, r * 2.4, r * 2.4, PI + QUARTER_PI, TWO_PI + QUARTER_PI);

  let endAng = map(value, minV, maxV, PI + QUARTER_PI, TWO_PI + QUARTER_PI);
  stroke(accent);
  arc(0, 0, r * 2.4, r * 2.4, PI + QUARTER_PI, endAng);

  noStroke();
  fill(60);
  circle(0, 0, r * 2);

  let ang = map(value, minV, maxV, PI + QUARTER_PI, TWO_PI + QUARTER_PI) - (PI + HALF_PI);
  push();
  rotate(ang);
  stroke(accent);
  strokeWeight(r > 15 ? 3 : 2);
  line(0, 0, 0, -r + 4);
  pop();
  pop();
}

function drawMixKnob() {
  drawKnob(mixX, mixY, smoothMix, 0, 1, color(255, 180, 100), KNOB_R / 1.6);
}

function drawLfoFreqKnobs() {
  for (let k = 0; k < 2; k++) {
    let cx = lfoFreqX[k];
    let cy = lfoFreqY;

    drawLfoIconGrid(k);

    let norm = logNorm(smoothLfoFreq[k], LFO_MIN, LFO_MAX);
    drawKnob(cx, cy, norm, 0, 1, color(120, 220, 255), LFO_R);

    fill(160);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(8);
    text(`LFO${k + 1}`, cx, cy + LFO_R + 12);
    textSize(7);
    text(`${smoothLfoFreq[k].toFixed(2)} Hz`, cx, cy + LFO_R + 22);
  }
}

function drawLfoIconGrid(k) {
  let gx = lfoIconGridX[k];
  let gy = lfoIconGridY;
  let selectedType = lfos[k].waveform;

  waveOptions.forEach((opt, i) => {
    let col = i % 2;
    let row = Math.floor(i / 2);
    let x = gx + col * (ICON_SIZE + ICON_GAP);
    let y = gy + row * (ICON_SIZE + ICON_GAP);
    let selected = opt.type === selectedType;

    noStroke();
    fill(selected ? color(120, 220, 255) : 50);
    rect(x, y, ICON_SIZE, ICON_SIZE, 3);

    fill(selected ? 20 : 200);
    textAlign(CENTER, CENTER);
    textSize(9);
    text(opt.label, x + ICON_SIZE / 2, y + ICON_SIZE / 2 + 1);
  });
}

function drawSequencer() {
  noStroke();
  fill(38);
  rect(dMixX - 15, seqPanelY, DESIGN_W - 295, seqPanelH, 8);

  let bpmNorm = (smoothSeqBpm - BPM_MIN) / (BPM_MAX - BPM_MIN);
  drawKnob(bpmX, bpmY, constrain(bpmNorm, 0, 1), 0, 1, color(180, 180, 255), 12);
  fill(180);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(7);
  text('BPM', bpmX, bpmY + 12);
  text(`${Math.round(smoothSeqBpm)}`, bpmX, bpmY + 22);

  for (let i = 0; i < SEQ_STEPS; i++) {
    let x = seqDotX[i];
    let y = seqDotY;
    let active = seqPattern[i];
    let current = (i === seqStepIndex) && seqPlaying;

    noStroke();
    if (current) fill(255, 220, 100);
    else if (active) fill(220, 60, 60);
    else fill(60);
    circle(x, y, seqDotR * 2);

    if (current) {
      noFill();
      stroke(255, 220, 100);
      strokeWeight(2);
      circle(x, y, seqDotR * 2 + 6);
      noStroke();
    }
  }

  for (let i = 0; i < SEQ_STEPS; i++) {
    let x = seqDotX[i];
    let active = seqPattern[i];
    let current = (i === seqStepIndex) && seqPlaying;
    let kv = seqKnobs[i];
    let norm = map(kv, -SEQ_KNOB_RANGE, SEQ_KNOB_RANGE, 0, 1);
    norm = constrain(norm, 0, 1);

    let accent = current ? color(255, 220, 100)
               : active  ? color(120, 220, 255)
               :           color(110);

    noFill();
    stroke(90);
    strokeWeight(2);
    arc(x, seqKnobY, SEQ_KNOB_R * 2.4, SEQ_KNOB_R * 2.4, PI + QUARTER_PI, TWO_PI + QUARTER_PI);

    let endAng = map(norm, 0, 1, PI + QUARTER_PI, TWO_PI + QUARTER_PI);
    stroke(accent);
    arc(x, seqKnobY, SEQ_KNOB_R * 2.4, SEQ_KNOB_R * 2.4, PI + QUARTER_PI, endAng);

    noStroke();
    fill(85);
    circle(x, seqKnobY, SEQ_KNOB_R * 2);

    let ang = map(norm, 0, 1, PI + QUARTER_PI, TWO_PI + QUARTER_PI) - (PI + HALF_PI);
    push();
    translate(x, seqKnobY);
    rotate(ang);
    stroke(accent);
    strokeWeight(1.5);
    line(0, 0, 0, -SEQ_KNOB_R + 1);
    pop();

    if (Math.abs(kv) >= 0.5) {
      fill(active ? 220 : 130);
      noStroke();
      textAlign(CENTER, TOP);
      textSize(6);
      let sgn = kv > 0 ? '+' : '';
      text(`${sgn}${kv.toFixed(1)}`, x, seqKnobY + SEQ_KNOB_R + 2);
    }
  }
}

function drawAdsrSection() {
  let active = adsrState !== 'idle';

  noStroke();
  fill(30);
  rect(dMixX - 15, adsrPanelY, DESIGN_W - 295, adsrPanelH, 8);

  fill(active ? color(255, 200, 100) : color(60));
  rect(adsrTrigX, adsrTrigY, adsrTrigW, adsrTrigH, 5);

  fill(active ? 20 : 220);
  textAlign(CENTER, CENTER);
  textSize(10);
  text('FIRE ADSR', adsrTrigX + adsrTrigW / 2, adsrTrigY + adsrTrigH / 2);

  let labels = ['ATTACK', 'DECAY', 'SUSTAIN', 'RELEASE', 'VOLUME'];
  let values = [smoothAdsr.a, smoothAdsr.d, smoothAdsr.s, smoothAdsr.r, smoothMasterVolume];
  let ranges = [
    [ADSR_A_MIN, ADSR_A_MAX],
    [ADSR_D_MIN, ADSR_D_MAX],
    [0, 1],
    [ADSR_R_MIN, ADSR_R_MAX],
    [0, 1],
  ];
  let accents = [
    color(255, 160, 120),
    color(255, 200, 120),
    color(200, 255, 150),
    color(150, 220, 255),
    color(255, 180, 100),
  ];
  let display = [
    `${smoothAdsr.a.toFixed(2)} s`,
    `${smoothAdsr.d.toFixed(2)} s`,
    `${Math.round(smoothAdsr.s * 100)}%`,
    `${smoothAdsr.r.toFixed(2)} s`,
    `${Math.round(smoothMasterVolume * 100)}%`,
  ];

  for (let i = 0; i < 5; i++) {
    let cx = adsrKnobX[i];
    let cy = adsrKnobY;
    let [lo, hi] = ranges[i];
    let norm = map(values[i], lo, hi, 0, 1);
    let r = i === 4 ? 14 : SMALL_R;

    drawKnob(cx, cy, constrain(norm, 0, 1), 0, 1, accents[i], r);

    fill(180);
    noStroke();
    textAlign(CENTER, CENTER);
    textSize(8);
    text(labels[i], cx, cy - r - 8);
    textSize(7);
    text(display[i], cx, cy + r + 11);
  }
}

function logNorm(v, lo, hi) {
  return (Math.log(v) - Math.log(lo)) / (Math.log(hi) - Math.log(lo));
}
function logDenorm(n, lo, hi) {
  return Math.exp(Math.log(lo) + n * (Math.log(hi) - Math.log(lo)));
}

function drawMasterButton() {
  noStroke();
  fill(masterOn ? color(80, 200, 120) : color(60));
  circle(btnX + 60, btnY, btnR * 2);

  fill(masterOn ? 20 : 220);
  textAlign(CENTER, CENTER);
  textSize(12);
  text(masterOn ? 'ON' : 'OFF', btnX + 60, btnY);
}

function mousePressed() {
  userStartAudio();
  let mx = mouseX + SHIFT_X;
  let my = mouseY;

  if (dist(mx, my, recBtnX, recBtnY) < REC_BTN_R * 1.6) {
    if (!isRecording && !recDone) startRecording();
    return;
  }

  if (dist(mx, my, btnX + 60, btnY) < btnR * 1.4) {
    masterOn = !masterOn;
    updateAmps();
    return;
  }

  for (let i = 0; i < SEQ_STEPS; i++) {
    if (dist(mx, my, seqDotX[i], seqKnobY) < SEQ_KNOB_R * 2.2) {
      dragging = {
        kind: 'seqKnob',
        idx: i,
        startY: my,
        startVal: seqKnobs[i],
      };
      return;
    }
  }

  for (let i = 0; i < SEQ_STEPS; i++) {
    let x = seqDotX[i];
    let y = seqDotY;
    if (dist(mx, my, x, y) <= seqDotR + 3) {
      seqPattern[i] = !seqPattern[i];
      return;
    }
  }

  if (dist(mx, my, bpmX, bpmY) < 12 * 1.5) {
    dragging = { kind: 'bpm', startY: my, startVal: seqBpm };
    return;
  }

  if (mx > adsrTrigX && mx < adsrTrigX + adsrTrigW &&
      my > adsrTrigY && my < adsrTrigY + adsrTrigH) {
    fireAdsr();
    return;
  }

  for (let i = 0; i < 5; i++) {
    let r = i === 4 ? 14 : SMALL_R;
    if (dist(mx, my, adsrKnobX[i], adsrKnobY) < r * 1.6) {
      let kind = ['adsrA', 'adsrD', 'adsrS', 'adsrR', 'volume'][i];
      let startVal = [adsr.a, adsr.d, adsr.s, adsr.r, masterVolume][i];
      dragging = { kind, startY: my, startVal };
      return;
    }
  }

  for (let k = 0; k < 2; k++) {
    let gx = lfoIconGridX[k];
    let gy = lfoIconGridY;
    for (let i = 0; i < waveOptions.length; i++) {
      let col = i % 2;
      let row = Math.floor(i / 2);
      let x = gx + col * (ICON_SIZE + ICON_GAP);
      let y = gy + row * (ICON_SIZE + ICON_GAP);
      if (mx > x && mx < x + ICON_SIZE &&
          my > y && my < y + ICON_SIZE) {
        lfos[k].waveform = waveOptions[i].type;
        return;
      }
    }
  }

  if (dist(mx, my, dTimeX, dTimeY) < SMALL_R * 1.6) {
    dragging = { kind: 'delayTime', startY: my, startVal: delayTime };
    return;
  }
  if (dist(mx, my, dFbX, dFbY) < SMALL_R * 1.6) {
    dragging = { kind: 'delayFeedback', startY: my, startVal: delayFeedbackAmt };
    return;
  }
  if (dist(mx, my, dMixX, dMixY) < SMALL_R * 1.6) {
    dragging = { kind: 'delayMix', startY: my, startVal: delayMix };
    return;
  }

  if (dist(mx, my, rSizeX, rSizeY) < SMALL_R * 1.6) {
    dragging = { kind: 'reverbSize', startY: my, startVal: reverbSize };
    return;
  }
  if (dist(mx, my, rDecayX, rDecayY) < SMALL_R * 1.6) {
    dragging = { kind: 'reverbDecay', startY: my, startVal: reverbDecay };
    return;
  }
  if (dist(mx, my, rMixX, rMixY) < SMALL_R * 1.6) {
    dragging = { kind: 'reverbMix', startY: my, startVal: reverbMix };
    return;
  }

  for (let k = 0; k < 2; k++) {
    if (dist(mx, my, vcfDepthX[k], vcfDepthY) < SMALL_R * 1.6) {
      dragging = { kind: 'vcfDepth', k, startY: my, startDepth: vcfDepths[k] };
      return;
    }
  }

  if (dist(mx, my, vcfX, vcfY) < KNOB_R * 1.4) {
    dragging = { kind: 'vcf', startY: my, startCutoff: vcfCutoff };
    return;
  }

  for (let i = 0; i < 2; i++) {
    if (dist(mx, my, noisePitchX[i], noisePitchY) < LFO_R * 1.6) {
      dragging = { kind: 'noisePitch', idx: i, startY: my, startVal: noisePitchDepth[i] };
      return;
    }
  }

  if (dist(mx, my, noiseMixX, noiseMixY) < LFO_R * 1.6) {
    dragging = { kind: 'distortion', startY: my, startVal: distortionAmt };
    return;
  }

  if (dist(mx, my, distModeBtnX, distModeBtnY) < DIST_MODE_BTN_R * 1.6) {
    distortionMode = (distortionMode + 1) % DISTORTION_MODES.length;
    return;
  }

  for (let k = 0; k < 2; k++) {
    if (dist(mx, my, lfoFreqX[k], lfoFreqY) < LFO_R * 1.6) {
      dragging = { kind: 'lfoFreq', k, startY: my, startFreq: lfos[k].freq };
      return;
    }
  }

  for (let i = 0; i < 2; i++) {
    if (dist(mx, my, fineX[i], fineY) < FINE_R * 1.6) {
      dragging = { kind: 'fine', idx: i, startY: my, startOffset: synths[i].fineOffset };
      return;
    }
  }

  for (let i = 0; i < 2; i++) {
    for (let k = 0; k < 2; k++) {
      if (dist(mx, my, depthX[i][k], depthY[k]) < LFO_R * 1.6) {
        dragging = { kind: 'depth', idx: i, k, startY: my, startDepth: synths[i].depths[k] };
        return;
      }
    }
  }

  for (let i = 0; i < 2; i++) {
    if (dist(mx, my, synthX[i], knobY) < KNOB_R * 1.4) {
      dragging = { kind: 'freq', idx: i, startY: my, startFreq: synths[i].baseFreq };
      return;
    }
  }

  let mixR = KNOB_R / 1.6;
  if (dist(mx, my, mixX, mixY) < mixR * 1.4) {
    dragging = { kind: 'mix', startY: my, startMix: mix };
    return;
  }

  for (let i = 0; i < 2; i++) {
    let { startX, y } = getIconsLayout(synthX[i]);
    waveOptions.forEach((opt, k) => {
      let x = startX + k * (ICON_SIZE + ICON_GAP);
      if (mx > x && mx < x + ICON_SIZE &&
          my > y && my < y + ICON_SIZE) {
        setWave(i, opt.type);
      }
    });
  }
}

function mouseDragged() {
  if (!dragging) return;
  let my = mouseY;

  if (dragging.kind === 'seqKnob') {
    let i = dragging.idx;
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / FINE_DRAG_RANGE) * (SEQ_KNOB_RANGE * 2);
    seqKnobs[i] = constrain(Math.round(raw * 10) / 10, -SEQ_KNOB_RANGE, SEQ_KNOB_RANGE);
  } else if (dragging.kind === 'bpm') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / DRAG_RANGE) * (BPM_MAX - BPM_MIN);
    seqBpm = constrain(Math.round(raw / BPM_STEP) * BPM_STEP, BPM_MIN, BPM_MAX);
  } else if (dragging.kind === 'freq') {
    let i = dragging.idx;
    let dy = dragging.startY - my;
    let raw = dragging.startFreq + (dy / DRAG_RANGE) * (MAX_F - MIN_F);
    let quantized = Math.round(raw / FREQ_STEP) * FREQ_STEP;
    synths[i].baseFreq = constrain(quantized, MIN_F, MAX_F);
  } else if (dragging.kind === 'fine') {
    let i = dragging.idx;
    let dy = dragging.startY - my;
    let raw = dragging.startOffset + (dy / FINE_DRAG_RANGE) * 2;
    synths[i].fineOffset = constrain(Math.round(raw * 10) / 10, -1, 1);
  } else if (dragging.kind === 'depth') {
    let { idx, k } = dragging;
    let dy = dragging.startY - my;
    let raw = dragging.startDepth + (dy / FINE_DRAG_RANGE) * 100;
    synths[idx].depths[k] = constrain(Math.round(raw), 0, 100);
  } else if (dragging.kind === 'vcfDepth') {
    let k = dragging.k;
    let dy = dragging.startY - my;
    let raw = dragging.startDepth + (dy / FINE_DRAG_RANGE) * 100;
    vcfDepths[k] = constrain(Math.round(raw), 0, 100);
  } else if (dragging.kind === 'vcf') {
    let dy = dragging.startY - my;
    let startNorm = logNorm(dragging.startCutoff, VCF_MIN, VCF_MAX);
    let norm = constrain(startNorm + dy / DRAG_RANGE, 0, 1);
    vcfCutoff = logDenorm(norm, VCF_MIN, VCF_MAX);
  } else if (dragging.kind === 'noisePitch') {
    let i = dragging.idx;
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / FINE_DRAG_RANGE) * 100;
    noisePitchDepth[i] = constrain(Math.round(raw), 0, 100);
  } else if (dragging.kind === 'distortion') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / FINE_DRAG_RANGE) * 100;
    distortionAmt = constrain(Math.round(raw), 0, 100);
  } else if (dragging.kind === 'lfoFreq') {
    let k = dragging.k;
    let dy = dragging.startY - my;
    let startNorm = logNorm(dragging.startFreq, LFO_MIN, LFO_MAX);
    let norm = constrain(startNorm + dy / FINE_DRAG_RANGE, 0, 1);
    let f = logDenorm(norm, LFO_MIN, LFO_MAX);
    lfos[k].freq = constrain(f, LFO_MIN, LFO_MAX);
  } else if (dragging.kind === 'mix') {
    let dy = dragging.startY - my;
    mix = constrain(dragging.startMix + dy / DRAG_RANGE, 0, 1);
  } else if (dragging.kind === 'delayTime') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / DRAG_RANGE) * (DELAY_TIME_MAX - DELAY_TIME_MIN);
    delayTime = constrain(raw, DELAY_TIME_MIN, DELAY_TIME_MAX);
  } else if (dragging.kind === 'delayFeedback') {
    let dy = dragging.startY - my;
    delayFeedbackAmt = constrain(dragging.startVal + dy / DRAG_RANGE, 0, 1);
  } else if (dragging.kind === 'delayMix') {
    let dy = dragging.startY - my;
    delayMix = constrain(dragging.startVal + dy / DRAG_RANGE, 0, 1);
  } else if (dragging.kind === 'reverbSize') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / DRAG_RANGE) * (REVERB_SIZE_MAX - REVERB_SIZE_MIN);
    reverbSize = constrain(raw, REVERB_SIZE_MIN, REVERB_SIZE_MAX);
    reverbDirty = true;
  } else if (dragging.kind === 'reverbDecay') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / DRAG_RANGE) * (REVERB_DECAY_MAX - REVERB_DECAY_MIN);
    reverbDecay = constrain(raw, REVERB_DECAY_MIN, REVERB_DECAY_MAX);
    reverbDirty = true;
  } else if (dragging.kind === 'reverbMix') {
    let dy = dragging.startY - my;
    reverbMix = constrain(dragging.startVal + dy / DRAG_RANGE, 0, 1);
  } else if (dragging.kind === 'adsrA') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / DRAG_RANGE) * (ADSR_A_MAX - ADSR_A_MIN);
    adsr.a = constrain(raw, ADSR_A_MIN, ADSR_A_MAX);
  } else if (dragging.kind === 'adsrD') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / DRAG_RANGE) * (ADSR_D_MAX - ADSR_D_MIN);
    adsr.d = constrain(raw, ADSR_D_MIN, ADSR_D_MAX);
  } else if (dragging.kind === 'adsrS') {
    let dy = dragging.startY - my;
    adsr.s = constrain(dragging.startVal + dy / DRAG_RANGE, 0, 1);
  } else if (dragging.kind === 'adsrR') {
    let dy = dragging.startY - my;
    let raw = dragging.startVal + (dy / DRAG_RANGE) * (ADSR_R_MAX - ADSR_R_MIN);
    adsr.r = constrain(raw, ADSR_R_MIN, ADSR_R_MAX);
  } else if (dragging.kind === 'volume') {
    let dy = dragging.startY - my;
    masterVolume = constrain(dragging.startVal + dy / DRAG_RANGE, 0, 1);
  }
}

function mouseReleased() {
  dragging = null;
}

function mouseWheel(event) {
  let delta = event.delta > 0 ? 1 : -1;
  let mx = mouseX + SHIFT_X;
  let my = mouseY;

  for (let i = 0; i < SEQ_STEPS; i++) {
    if (dist(mx, my, seqDotX[i], seqKnobY) < SEQ_KNOB_R * 2.2) {
      seqKnobs[i] = constrain(seqKnobs[i] - delta * 1, -SEQ_KNOB_RANGE, SEQ_KNOB_RANGE);
      return false;
    }
  }

  if (dist(mx, my, bpmX, bpmY) < 12 * 1.5) {
    seqBpm = constrain(seqBpm - delta * 1, BPM_MIN, BPM_MAX);
    return false;
  }

  for (let i = 0; i < 5; i++) {
    let r = i === 4 ? 14 : SMALL_R;
    if (dist(mx, my, adsrKnobX[i], adsrKnobY) < r * 1.6) {
      if (i === 0)      adsr.a = constrain(adsr.a - delta * 0.02, ADSR_A_MIN, ADSR_A_MAX);
      else if (i === 1) adsr.d = constrain(adsr.d - delta * 0.02, ADSR_D_MIN, ADSR_D_MAX);
      else if (i === 2) adsr.s = constrain(adsr.s - delta * 0.02, 0, 1);
      else if (i === 3) adsr.r = constrain(adsr.r - delta * 0.04, ADSR_R_MIN, ADSR_R_MAX);
      else              masterVolume = constrain(masterVolume - delta * 0.02, 0, 1);
      return false;
    }
  }

  if (dist(mx, my, dTimeX, dTimeY) < SMALL_R * 1.6) {
    delayTime = constrain(delayTime - delta * 0.02, DELAY_TIME_MIN, DELAY_TIME_MAX);
    return false;
  }
  if (dist(mx, my, dFbX, dFbY) < SMALL_R * 1.6) {
    delayFeedbackAmt = constrain(delayFeedbackAmt - delta * 0.02, 0, 1);
    return false;
  }
  if (dist(mx, my, dMixX, dMixY) < SMALL_R * 1.6) {
    delayMix = constrain(delayMix - delta * 0.02, 0, 1);
    return false;
  }

  if (dist(mx, my, rSizeX, rSizeY) < SMALL_R * 1.6) {
    reverbSize = constrain(reverbSize - delta * 0.1, REVERB_SIZE_MIN, REVERB_SIZE_MAX);
    reverbDirty = true;
    return false;
  }
  if (dist(mx, my, rDecayX, rDecayY) < SMALL_R * 1.6) {
    reverbDecay = constrain(reverbDecay - delta * 0.1, REVERB_DECAY_MIN, REVERB_DECAY_MAX);
    reverbDirty = true;
    return false;
  }
  if (dist(mx, my, rMixX, rMixY) < SMALL_R * 1.6) {
    reverbMix = constrain(reverbMix - delta * 0.02, 0, 1);
    return false;
  }

  for (let k = 0; k < 2; k++) {
    if (dist(mx, my, vcfDepthX[k], vcfDepthY) < SMALL_R * 1.6) {
      vcfDepths[k] = constrain(vcfDepths[k] - delta * 1, 0, 100);
      return false;
    }
  }
  if (dist(mx, my, vcfX, vcfY) < KNOB_R * 1.4) {
    let norm = logNorm(vcfCutoff, VCF_MIN, VCF_MAX);
    norm = constrain(norm - delta * 0.02, 0, 1);
    vcfCutoff = logDenorm(norm, VCF_MIN, VCF_MAX);
    return false;
  }

  for (let i = 0; i < 2; i++) {
    if (dist(mx, my, noisePitchX[i], noisePitchY) < LFO_R * 1.6) {
      noisePitchDepth[i] = constrain(noisePitchDepth[i] - delta * 1, 0, 100);
      return false;
    }
  }

  if (dist(mx, my, noiseMixX, noiseMixY) < LFO_R * 1.6) {
    distortionAmt = constrain(distortionAmt - delta * 1, 0, 100);
    return false;
  }

  if (dist(mx, my, distModeBtnX, distModeBtnY) < DIST_MODE_BTN_R * 1.6) {
    distortionMode = (distortionMode + delta + DISTORTION_MODES.length) % DISTORTION_MODES.length;
    return false;
  }

  for (let k = 0; k < 2; k++) {
    if (dist(mx, my, lfoFreqX[k], lfoFreqY) < LFO_R * 1.6) {
      let norm = logNorm(lfos[k].freq, LFO_MIN, LFO_MAX);
      norm = constrain(norm - delta * 0.02, 0, 1);
      lfos[k].freq = constrain(logDenorm(norm, LFO_MIN, LFO_MAX), LFO_MIN, LFO_MAX);
      return false;
    }
  }

  for (let i = 0; i < 2; i++) {
    if (dist(mx, my, fineX[i], fineY) < FINE_R * 1.6) {
      synths[i].fineOffset = constrain(synths[i].fineOffset - delta * 0.05, -1, 1);
      return false;
    }
  }

  for (let i = 0; i < 2; i++) {
    for (let k = 0; k < 2; k++) {
      if (dist(mx, my, depthX[i][k], depthY[k]) < LFO_R * 1.6) {
        synths[i].depths[k] = constrain(synths[i].depths[k] - delta * 1, 0, 100);
        return false;
      }
    }
  }

  for (let i = 0; i < 2; i++) {
    if (dist(mx, my, synthX[i], knobY) < KNOB_R * 1.4) {
      let raw = synths[i].baseFreq - delta * 5;
      synths[i].baseFreq = constrain(Math.round(raw / FREQ_STEP) * FREQ_STEP, MIN_F, MAX_F);
      return false;
    }
  }

  let mixR = KNOB_R / 1.6;
  if (dist(mx, my, mixX, mixY) < mixR * 1.4) {
    mix = constrain(mix - delta * 0.02, 0, 1);
    return false;
  }

  return false;
}

function applyFreq(i, seqOffset) {
  let s = synths[i];
  let base = s.smoothFreq + (seqOffset || 0);

  let mod = 0;
  for (let k = 0; k < 2; k++) {
    let w = lfoWaveValue(lfos[k].waveform, lfoPhase[k]);
    mod += w * (s.smoothDepths[k] / 100) * MAX_DEPTH_HZ;
  }

  let t = millis() / 1000;
  let n = perlinHard(t * NOISE_FREQ, i * 100);
  let noiseMod = n * (smoothNoisePitchDepth[i] / 100) * MAX_NOISE_PITCH_HZ;

  let f = constrain(base + mod + noiseMod, MIN_F, MAX_F);
  s.osc.freq(f);
}

function updateAmps() {
  let g1 = Math.cos(smoothMix * HALF_PI);
  let g2 = Math.sin(smoothMix * HALF_PI);
  let a1 = masterOn ? g1 * 0.5 : 0;
  let a2 = masterOn ? g2 * 0.5 : 0;

  synths[0].osc.amp(a1, 0.02);
  synths[1].osc.amp(a2, 0.02);
}

function setWave(i, type) {
  let s = synths[i];
  s.waveform = type;
  s.osc.setType(type);
}
