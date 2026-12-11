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

const clockFace = new Graphics();
const timeText = new Text({
  text: "",
  style: {
    fill: "#f8fafc",
    fontFamily: "system-ui, sans-serif",
    fontSize: 48,
    fontWeight: "600",
  },
});
const dateText = new Text({
  text: "",
  style: {
    fill: "#94a3b8",
    fontFamily: "system-ui, sans-serif",
    fontSize: 16,
  },
});
const metronomeButton = new Container();
const metronomeButtonBackground = new Graphics()
  .roundRect(-105, -22, 210, 44, 22)
  .fill({ color: 0x1e293b })
  .stroke({ color: 0x475569, width: 1 });
const metronomeButtonText = new Text({
  text: "メトロノームを開く",
  style: {
    fill: "#cbd5e1",
    fontFamily: "system-ui, sans-serif",
    fontSize: 15,
  },
});

timeText.anchor.set(0.5);
dateText.anchor.set(0.5);
metronomeButtonText.anchor.set(0.5);
metronomeButton.addChild(metronomeButtonBackground, metronomeButtonText);
metronomeButton.eventMode = "static";
metronomeButton.cursor = "pointer";
metronomeButton.hitArea = new Rectangle(-105, -22, 210, 44);
metronomeButton.on("pointertap", () => {
  window.location.assign(new URL("src/metronome.html", window.location.href).href);
});
app.stage.addChild(clockFace, timeText, dateText, metronomeButton);

function resizeScene() {
  app.renderer.resize(window.innerWidth, window.innerHeight);

  const centerX = app.renderer.width / 2;
  const centerY = app.renderer.height / 2;
  const radius = Math.min(170, app.renderer.width * 0.42, app.renderer.height * 0.42);

  clockFace.clear().circle(0, 0, radius).stroke({ color: 0x334155, width: 2 });
  clockFace.position.set(centerX, centerY);
  timeText.position.set(centerX, centerY - 12);
  dateText.position.set(centerX, centerY + 40);
  metronomeButton.position.set(centerX, Math.min(window.innerHeight - 36, centerY + radius + 42));
}

function updateTime() {
  const now = new Date();
  timeText.text = now.toLocaleTimeString("ja-JP", { hour12: false });
  dateText.text = new Intl.DateTimeFormat("ja-JP", { dateStyle: "full" }).format(now);
}

window.addEventListener("resize", resizeScene);
resizeScene();
updateTime();
window.setInterval(updateTime, 1000);
