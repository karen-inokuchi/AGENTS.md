import { Application, Container, Graphics, Rectangle, Text } from "pixi.js";

const mountPoint = document.querySelector("#app");

if (!(mountPoint instanceof HTMLElement)) {
  throw new Error("App mount point #app was not found.");
}

const app = new Application();

await app.init({
  antialias: true,
  autoDensity: true,
  background: "#0f172a",
  height: window.innerHeight,
  resolution: window.devicePixelRatio || 1,
  width: window.innerWidth,
});

mountPoint.appendChild(app.canvas);

const scene = new Container();
const title = new Text({
  text: "METRONOME",
  style: {
    fill: "#94a3b8",
    fontFamily: "system-ui, sans-serif",
    fontSize: 20,
    fontWeight: "600",
    letterSpacing: 4,
  },
});
const pendulumArm = new Graphics();
const pendulumBob = new Graphics();
const pivot = new Graphics();
const pendulum = new Container();
const tempoText = new Text({
  text: "",
  style: {
    fill: "#f8fafc",
    fontFamily: "system-ui, sans-serif",
    fontSize: 56,
    fontWeight: "600",
  },
});
const tempoUnit = new Text({
  text: "BPM",
  style: {
    fill: "#64748b",
    fontFamily: "system-ui, sans-serif",
    fontSize: 13,
    fontWeight: "600",
    letterSpacing: 2,
  },
});
const statusText = new Text({
  text: "停止中",
  style: {
    fill: "#94a3b8",
    fontFamily: "system-ui, sans-serif",
    fontSize: 14,
  },
});
const beatLights = Array.from({ length: 4 }, () => new Graphics());

function createButton(label, width, height, onPress, primary = false) {
  const button = new Container();
  const background = new Graphics();
  const text = new Text({
    text: label,
    style: {
      fill: primary ? "#0f172a" : "#e2e8f0",
      fontFamily: "system-ui, sans-serif",
      fontSize: primary ? 18 : 28,
      fontWeight: primary ? "600" : "500",
    },
  });

  function drawBackground(hovered = false) {
    background
      .clear()
      .roundRect(0, 0, width, height, height / 2)
      .fill({
        color: primary
          ? hovered
            ? 0x7dd3fc
            : 0x38bdf8
          : hovered
            ? 0x334155
            : 0x1e293b,
      })
      .stroke({ color: primary ? 0x38bdf8 : 0x475569, width: 1 });
  }

  drawBackground();
  text.anchor.set(0.5);
  text.position.set(width / 2, height / 2);
  button.addChild(background, text);
  button.eventMode = "static";
  button.cursor = "pointer";
  button.hitArea = new Rectangle(0, 0, width, height);
  button.on("pointerover", () => drawBackground(true));
  button.on("pointerout", () => drawBackground());
  button.on("pointertap", onPress);

  return { button, text };
}

let bpm = 120;
let beatNumber = -1;
let beatStartedAt = 0;
let nextBeatAt = 0;
let isPlaying = false;
let audioContext;

const decrementButton = createButton("−", 58, 58, () => changeTempo(-1));
const incrementButton = createButton("+", 58, 58, () => changeTempo(1));
const playButton = createButton("開始", 190, 58, togglePlayback, true);

title.anchor.set(0.5);
tempoText.anchor.set(0.5);
tempoUnit.anchor.set(0.5);
statusText.anchor.set(0.5);
pendulum.addChild(pendulumArm, pendulumBob);
scene.addChild(
  title,
  pendulum,
  pivot,
  tempoText,
  tempoUnit,
  decrementButton.button,
  incrementButton.button,
  playButton.button,
  ...beatLights,
  statusText,
);
app.stage.addChild(scene);

function beatInterval() {
  return 60_000 / bpm;
}

function updateTempo() {
  tempoText.text = String(bpm);
}

function updateBeatLights(activeBeat) {
  beatLights.forEach((light, index) => {
    const active = index === activeBeat;
    light.clear().circle(0, 0, active ? 7 : 5).fill({
      color: active ? (index === 0 ? 0x38bdf8 : 0xcbd5e1) : 0x334155,
    });
  });
}

function playClick(accent) {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  const startAt = audioContext.currentTime;

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(accent ? 1200 : 850, startAt);
  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.exponentialRampToValueAtTime(accent ? 0.22 : 0.12, startAt + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + 0.075);
  oscillator.connect(gain);
  gain.connect(audioContext.destination);
  oscillator.start(startAt);
  oscillator.stop(startAt + 0.08);
}

function triggerBeat(timestamp) {
  beatNumber = (beatNumber + 1) % beatLights.length;
  beatStartedAt = timestamp;
  updateBeatLights(beatNumber);
  playClick(beatNumber === 0);
}

function changeTempo(amount) {
  bpm = Math.min(240, Math.max(40, bpm + amount));
  updateTempo();

  if (isPlaying) {
    nextBeatAt = performance.now() + beatInterval();
  }
}

async function togglePlayback() {
  if (isPlaying) {
    isPlaying = false;
    playButton.text.text = "開始";
    statusText.text = "停止中";
    pendulum.rotation = 0;
    updateBeatLights(-1);
    return;
  }

  const AudioContextConstructor = window.AudioContext;

  if (AudioContextConstructor) {
    audioContext ??= new AudioContextConstructor();

    try {
      await audioContext.resume();
    } catch (error) {
      console.error("Unable to start metronome audio.", error);
      statusText.text = "音声を開始できませんでした";
      return;
    }
  }

  isPlaying = true;
  playButton.text.text = "停止";
  statusText.text = AudioContextConstructor ? "再生中" : "再生中（音声なし）";
  triggerBeat(performance.now());
  nextBeatAt = performance.now() + beatInterval();
}

function resizeScene() {
  app.renderer.resize(window.innerWidth, window.innerHeight);

  const scale = Math.min(
    1,
    (app.renderer.width - 32) / 360,
    (app.renderer.height - 32) / 560,
  );
  const armLength = 126;

  scene.position.set(app.renderer.width / 2, app.renderer.height / 2);
  scene.scale.set(Math.max(0.5, scale));
  title.position.set(0, -270);
  pendulum.position.set(0, -165);
  pendulumArm
    .clear()
    .moveTo(0, 0)
    .lineTo(0, armLength)
    .stroke({ color: 0x7dd3fc, width: 5, cap: "round" });
  pendulumBob.clear().circle(0, armLength, 17).fill({ color: 0x38bdf8 });
  pivot.clear().circle(0, -165, 9).fill({ color: 0xe2e8f0 });
  tempoText.position.set(0, 22);
  tempoUnit.position.set(0, 67);
  decrementButton.button.position.set(-120 - 29, 0);
  incrementButton.button.position.set(120 - 29, 0);
  playButton.button.position.set(-95, 112);
  beatLights.forEach((light, index) => {
    light.position.set((index - 1.5) * 30, 218);
  });
  statusText.position.set(0, 270);
}

app.ticker.add(() => {
  if (!isPlaying) return;

  const now = performance.now();
  const interval = beatInterval();

  if (now >= nextBeatAt) {
    const missedBeats = Math.floor((now - nextBeatAt) / interval);
    beatNumber = (beatNumber + missedBeats) % beatLights.length;
    triggerBeat(now);
    nextBeatAt += (missedBeats + 1) * interval;
  }

  const progress = Math.min((now - beatStartedAt) / interval, 1);
  const direction = beatNumber % 2 === 0 ? 1 : -1;
  pendulum.rotation = direction * Math.cos(progress * Math.PI) * 0.48;
});

window.addEventListener("resize", resizeScene);
resizeScene();
updateTempo();
updateBeatLights(-1);
