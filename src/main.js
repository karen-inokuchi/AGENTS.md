import { Application, Graphics } from "pixi.js";

const app = new Application();

await app.init({ background: "#c94141", resizeTo: window, antialias: true });
document.getElementById("pixi-container").appendChild(app.canvas);

// A View3D draws a 3D scene. autoResize makes it fill the screen.
const circle= new Graphics();

circle
 .circle(0, 0, 100)
 .fill("#c4c4c4");

circle.position.set(app.screen.width / 2, app.screen.height / 2);

app.stage.addChild(circle);
