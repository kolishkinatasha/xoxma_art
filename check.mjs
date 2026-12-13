import { chromium } from "playwright";
const b = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
const p = await b.newPage({ viewport: { width: 1100, height: 800 } });
p.on("pageerror", console.log);
await p.goto("http://localhost:5173");
async function snap(i) {
  await p.waitForTimeout(1450);
  await p.screenshot({ path: "/tmp/h" + i + ".jpg" });
}
await snap(0);
await p.mouse.click(510, 300);
await snap(1);
for (const y of [215, 309, 402]) {
  await p.mouse.click(965, y);
  await p.waitForTimeout(400);
}
await snap(2);
await p.setViewportSize({ width: 390, height: 844 });
await p.waitForTimeout(900);
for (let i = 3; i <= 5; i++) {
  await p.mouse.click(344, 488);
  await snap(i);
}
await p.mouse.click(169, 469);
await snap(6);
await b.close();
