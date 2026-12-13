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
await p.setViewportSize({ width: 390, height: 844 });
await p.getByText("Приблизить").click();
await snap(3);
await p.mouse.click(291, 509);
await snap(4);
await p.mouse.click(262, 471);
await snap(5);
await p.mouse.click(195, 315);
await snap(6);
await p.mouse.click(92, 315);
await snap(7);
await b.close();
