import { Application, Graphics, Text } from "pixi.js";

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

timeText.anchor.set(0.5);
dateText.anchor.set(0.5);
app.stage.addChild(clockFace, timeText, dateText);

function resizeScene() {
  app.renderer.resize(window.innerWidth, window.innerHeight);

  const centerX = app.renderer.width / 2;
  const centerY = app.renderer.height / 2;
  const radius = Math.min(170, app.renderer.width * 0.42, app.renderer.height * 0.42);

  clockFace.clear().circle(0, 0, radius).stroke({ color: 0x334155, width: 2 });
  clockFace.position.set(centerX, centerY);
  timeText.position.set(centerX, centerY - 12);
  dateText.position.set(centerX, centerY + 40);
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
