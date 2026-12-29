let discShader;
let orbitAngle = 0;

const sharedChannel = new BroadcastChannel('sphere-synth');

const FASTER_IS_LIGHTER = false;

let R = 300;
let ORBIT_R = 350;
let INFLUENCE = 200;
let PUSH_STRENGTH = 250;
let PLANET_COUNT = 23;
let CONDITIONAL_SPHERE_RADIUS = 340;
let PLANET_SPEED = 1.0; // global multiplier

const MIN_SHADE = 150;
const MAX_SHADE = 255;
const POWER = 11.5;

const DISC_SIZE = 5;
const SHININESS = 164.0;
const SPECULAR = 1.0;

const DISC_VS = `
attribute vec3 aPosition;
attribute vec3 aNormal;
attribute vec2 aTexCoord;

uniform mat4 uModelViewMatrix;
uniform mat4 uProjectionMatrix;
uniform mat3 uNormalMatrix;

varying vec2 vUV;
varying vec3 vNormalView;
varying vec3 vPosView;

void main() {
  vUV = aTexCoord;
  vNormalView = normalize(uNormalMatrix * aNormal);
  vec4 mv = uModelViewMatrix * vec4(aPosition, 1.0);
  vPosView = mv.xyz;
  gl_Position = uProjectionMatrix * mv;
}
`;

const DISC_FS = `
precision mediump float;

varying vec2 vUV;
varying vec3 vNormalView;
varying vec3 vPosView;

uniform vec3 uColor;
uniform float uShininess;
uniform float uSpecular;
uniform vec3 uLightPosView;

void main() {
  vec2 c = vUV - 0.5;
  float d2 = dot(c, c);
  if (d2 > 0.25) discard;

  vec3 N = normalize(vNormalView);
  vec3 L = normalize(uLightPosView - vPosView);
  vec3 V = normalize(-vPosView);
  vec3 H = normalize(L + V);

  float diff = max(dot(N, L), 0.0);
  float spec = pow(max(dot(N, H), 0.0), uShininess) * uSpecular;

  vec3 col = uColor * (0.3 + 0.7 * diff) + vec3(spec);
  gl_FragColor = vec4(col, 1.0);
}
`;

let basePositions = [];
let planetParams = [];
let endPoints = [];
let prevEndPoints = [];

let countSpan;
let sliders = {};
let valueSpans = {};
let sliderConfigs = [];
let knobEls = {};
let trackEls = {};

function setup() {
  pixelDensity(1);
  createCanvas(900, 900, WEBGL);
  noStroke();

  // Number display beside canvas
  countSpan = createElement('div', '0');
  countSpan.style('position', 'absolute');
  countSpan.style('left', '420px');
  countSpan.style('top', '853px');
  countSpan.style('font-size', '18px');
  countSpan.style('font-weight', 'bold');
  countSpan.style('color', '#ffffff');
  countSpan.style('font-family', 'monospace');

  // Slider panel below canvas, 2 columns x 4 rows (original position kept)
  const panel = createDiv('');
  panel.style('position', 'absolute');
  panel.style('left', '0px');
  panel.style('top', '750px');
  panel.style('width', '600px');
  panel.style('display', 'grid');
  panel.style('grid-template-columns', '1fr 1fr');
  panel.style('grid-template-rows', 'repeat(4, 1fr)');
  panel.style('gap', '4px 10px');
  panel.style('padding', '8px');
  panel.style('box-sizing', 'border-box');

  sliderConfigs = [
    { key: 'R', label: 'R', min: 50, max: 500, value: R },
    { key: 'ORBIT_R', label: 'ORBIT_R', min: 100, max: 700, value: ORBIT_R },
    { key: 'INFLUENCE', label: 'INFLUENCE', min: 50, max: 800, value: INFLUENCE },
    { key: 'PUSH_STRENGTH', label: 'PUSH_STRENGTH', min: 0, max: 600, value: PUSH_STRENGTH },
    { key: 'PLANET_COUNT', label: 'PLANET_COUNT', min: 1, max: 50, value: PLANET_COUNT, step: 1 },
    { key: 'CONDITIONAL_SPHERE_RADIUS', label: 'SPHERE_RADIUS', min: 100, max: 700, value: CONDITIONAL_SPHERE_RADIUS },
    { key: 'PLANET_SPEED', label: 'PLANET_SPEED', min: 0, max: 55, value: PLANET_SPEED, step: 0.05 }
  ];

  for (const cfg of sliderConfigs) {
    const cell = createDiv('');
    cell.style('display', 'flex');
    cell.style('flex-direction', 'column');
    cell.style('justify-content', 'center');
    cell.style('min-width', '0');

    const header = createDiv('');
    header.style('display', 'flex');
    header.style('justify-content', 'space-between');
    header.style('align-items', 'baseline');
    header.style('margin-bottom', '1px');

    const lbl = createElement('div', cfg.label);
    lbl.style('color', '#ffffff');
    lbl.style('font-family', 'monospace');
    lbl.style('font-size', '10px');
    lbl.parent(header);

    const val = createElement('div', String(cfg.value));
    val.style('color', '#ffffff');
    val.style('font-family', 'monospace');
    val.style('font-size', '10px');
    val.style('font-weight', 'bold');
    val.parent(header);
    valueSpans[cfg.key] = val;

    header.parent(cell);

    // Wrapper for the custom track + knob (positioned like the slider)
    const trackWrap = createDiv('');
    trackWrap.style('position', 'relative');
    trackWrap.style('width', '100%');
    trackWrap.style('height', '14px');

    // The 1px white line
    const track = createDiv('');
    track.style('position', 'absolute');
    track.style('left', '0px');
    track.style('right', '0px');
    track.style('top', '50%');
    track.style('height', '1px');
    track.style('background', '#ffffff');
    track.style('transform', 'translateY(-50%)');
    track.parent(trackWrap);
    trackEls[cfg.key] = track;

    // The 5px white circle knob
    const knob = createDiv('');
    knob.style('position', 'absolute');
    knob.style('top', '50%');
    knob.style('width', '5px');
    knob.style('height', '5px');
    knob.style('border-radius', '50%');
    knob.style('background', '#ffffff');
    knob.style('transform', 'translate(-50%, -50%)');
    knob.style('left', '0%');
    knob.parent(trackWrap);
    knobEls[cfg.key] = knob;

    trackWrap.parent(cell);

    // Hidden native slider on top of the track for interaction
    const input = createSlider(cfg.min, cfg.max, cfg.value, cfg.step || 1);
    input.style('position', 'absolute');
    input.style('left', '0px');
    input.style('top', '0px');
    input.style('width', '100%');
    input.style('height', '14px');
    input.style('margin', '0');
    input.style('opacity', '0');
    input.style('cursor', 'pointer');
    input.parent(trackWrap);
    sliders[cfg.key] = input;

    cell.parent(panel);
  }

  initParticles();
  discShader = createShader(DISC_VS, DISC_FS);
}

function initParticles() {
  basePositions = [];
  planetParams = [];

  const N = 3300;
  for (let i = 0; i < N; i++) {
    const u = Math.random();
    const v = Math.random();
    const theta = 2 * Math.PI * u;
    const phi = Math.acos(2 * v - 1);
    const x = R * Math.sin(phi) * Math.cos(theta);
    const y = R * Math.sin(phi) * Math.sin(theta);
    const z = R * Math.cos(phi);
    basePositions.push(createVector(x, y, z));
  }

  for (let i = 0; i < PLANET_COUNT; i++) {
    planetParams.push({
      axis: p5.Vector.random3D().normalize(),
      speed: random(0.005, 0.025) * (random() > 0.5 ? 1 : -1),
      phase: random(TWO_PI),
      radius: ORBIT_R * random(0.58, 1.72),
      tilt: random(TWO_PI)
    });
  }
}

function getPlanetPositions(t) {
  const positions = [];
  for (const p of planetParams) {
    let ref = createVector(0, 1, 0);
    if (Math.abs(p.axis.dot(ref)) > 0.9) ref = createVector(1, 0, 0);
    const u = p5.Vector.cross(p.axis, ref).normalize();
    const v = p5.Vector.cross(p.axis, u).normalize();

    const a = t * p.speed * PLANET_SPEED + p.phase;
    const pos = createVector(0, 0, 0)
      .add(u.mult(Math.cos(a) * p.radius))
      .add(v.mult(Math.sin(a) * p.radius));
    positions.push(pos);
  }
  return positions;
}

function draw() {
  // Read sliders
  const newR = sliders.R.value();
  const newOrbitR = sliders.ORBIT_R.value();
  const newInfluence = sliders.INFLUENCE.value();
  const newPushStrength = sliders.PUSH_STRENGTH.value();
  const newPlanetCount = sliders.PLANET_COUNT.value();
  const newSphereRadius = sliders.CONDITIONAL_SPHERE_RADIUS.value();
  const newPlanetSpeed = parseFloat(sliders.PLANET_SPEED.value());

  // Update value displays and knob positions
  for (const cfg of sliderConfigs) {
    const key = cfg.key;
    const s = sliders[key];
    const v = s.value();
    valueSpans[key].html(
      cfg.step && cfg.step < 1 ? parseFloat(v).toFixed(2) : String(v)
    );
    const t = (v - cfg.min) / (cfg.max - cfg.min);
    if (knobEls[key]) {
      knobEls[key].style('left', (t * 100) + '%');
    }
  }

  // Reinit if structural values changed
  if (newR !== R || newPlanetCount !== PLANET_COUNT || newOrbitR !== ORBIT_R) {
    R = newR;
    ORBIT_R = newOrbitR;
    PLANET_COUNT = newPlanetCount;
    initParticles();
  }
  INFLUENCE = newInfluence;
  PUSH_STRENGTH = newPushStrength;
  CONDITIONAL_SPHERE_RADIUS = newSphereRadius;
  PLANET_SPEED = newPlanetSpeed;

  background(0);
  orbitControl();

  const planets = getPlanetPositions(orbitAngle);

  endPoints = [];
  for (const base of basePositions) {
    const dir = base.copy().normalize();
    let r = R;

    for (const planet of planets) {
      const d = p5.Vector.dist(base, planet);
      if (d < INFLUENCE) {
        const t = 1 - d / INFLUENCE;
        r += PUSH_STRENGTH * t * t;
      }
    }

    endPoints.push(dir.mult(r));
  }

  const speeds = [];
  let maxSpeed = 0.0001;
  for (let i = 0; i < endPoints.length; i++) {
    let s = 0;
    if (prevEndPoints[i]) {
      s = p5.Vector.dist(endPoints[i], prevEndPoints[i]);
    }
    speeds.push(s);
    if (s > maxSpeed) maxSpeed = s;
  }

  // Count white particles outside the conditional sphere
  let whiteOutsideCount = 0;
  for (let i = 0; i < endPoints.length; i++) {
    const distFromCenter = endPoints[i].mag();
    if (distFromCenter > CONDITIONAL_SPHERE_RADIUS) {
      let sNorm = Math.min(speeds[i] / maxSpeed, 1);
      if (!FASTER_IS_LIGHTER) sNorm = 1 - sNorm;
      const curved = Math.pow(sNorm, POWER);
      const shade = (MIN_SHADE + (MAX_SHADE - MIN_SHADE) * curved) / 255;
      if (shade > 0.75) {
        whiteOutsideCount++;
      }
    }
  }

  if (countSpan) {
    countSpan.html(whiteOutsideCount);
  }

  sharedChannel.postMessage({ type: 'whiteOutsideCount', value: whiteOutsideCount });

  const lightPosView = [0.0, 0.0, 0.0];

  shader(discShader);
  discShader.setUniform('uShininess', SHININESS);
  discShader.setUniform('uSpecular', SPECULAR);
  discShader.setUniform('uLightPosView', lightPosView);

  noStroke();

  for (let i = 0; i < endPoints.length; i++) {
    const p = endPoints[i];

    let sNorm = Math.min(speeds[i] / maxSpeed, 1);
    if (!FASTER_IS_LIGHTER) sNorm = 1 - sNorm;
    const curved = Math.pow(sNorm, POWER);
    const shade = (MIN_SHADE + (MAX_SHADE - MIN_SHADE) * curved) / 255;

    discShader.setUniform('uColor', [shade, shade, shade]);

    push();
    translate(p.x, p.y, p.z);
    const n = p.copy().normalize();
    const up = createVector(0, 1, 0);
    if (Math.abs(n.dot(up)) > 0.99) up.set(1, 0, 0);
    const right = p5.Vector.cross(up, n).normalize();
    const newUp = p5.Vector.cross(n, right).normalize();
    applyMatrix(
      right.x, right.y, right.z, 0,
      newUp.x, newUp.y, newUp.z, 0,
      n.x, n.y, n.z, 0,
      0, 0, 0, 1
    );
    plane(DISC_SIZE, DISC_SIZE);
    pop();
  }

  resetShader();

  prevEndPoints = endPoints.map(v => v.copy());

  orbitAngle += 1;
}