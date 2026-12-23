import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

async function enterIfNeeded(page: Page) {
  const gate = page.getByTestId("boot");
  await expect(page.locator(".experience")).toHaveAttribute("data-transitioning", "false");
  await expect(gate).toHaveCount(0);
}

test("the silent intro is immediately skippable and stays dismissed across tabs", async ({ page, context }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const gate = page.getByTestId("boot"), enter = page.locator(".gate-enter");
  await expect(enter).toBeEnabled();
  await expect(enter).toBeFocused();
  await page.keyboard.press("Tab");
  await expect(enter).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(gate).toHaveCount(0);
  await expect(page.locator("#main-content")).toBeFocused();
  expect(await page.evaluate(() => sessionStorage.getItem("tarek:entered"))).toBe("1");
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(gate).toHaveCount(0);
  await expect(page.locator(".site-ui")).not.toHaveAttribute("inert");
  await expect(page.locator(".sound-button")).toHaveAttribute("aria-pressed", "false");
  const again = await context.newPage();
  await again.goto("/", { waitUntil: "domcontentloaded" });
  await expect(again.getByTestId("boot")).toBeHidden();
  await expect(again.locator(".site-ui")).not.toHaveAttribute("inert");
});

test("fresh inner documents open without a gate, inert content or autoplay", async ({ page }) => {
  for (const route of ["/about", "/work", "/work/virex"]) {
    const response = await page.goto(route, { waitUntil: "domcontentloaded" });
    expect(await response!.text()).not.toContain('data-testid="boot"');
    await expect(page.locator(".experience")).toHaveAttribute("data-transitioning", "false");
    await expect(page.getByTestId("boot")).toHaveCount(0);
    await expect(page.locator(".site-ui")).not.toHaveAttribute("inert");
    expect(await page.locator("audio").evaluate(audio => (audio as HTMLAudioElement).paused)).toBe(true);
  }
});

test("canvas, audio and coding cursor persist across routes", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await enterIfNeeded(page);
  await expect(page.locator(".headline-line").nth(2)).toHaveText("JUST SHINES.");
  const canvas = await page.getByTestId("particle-stage").elementHandle();
  await page.locator(".sound-button").click();
  const sound = page.getByRole("button", { name: "SOUND / ON", exact: true });
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("audio")).toHaveCount(1);
  for (const [name, heading] of [["WORK", /Selected work by TAREK EMAD/], ["ABOUT", /^IDEAS FIRST\.$/], ["GET IN TOUCH", /GOT A BRAND THAT\s*NEEDS A PULSE\?/]] as const) {
    const link = page.getByRole("navigation").getByRole("link", { name: new RegExp(name) });
    await link.hover();
    await expect(link).toHaveCSS("cursor", "none");
    await expect(page.locator(".coding-cursor")).toBeVisible();
    await expect(page.locator(".coding-cursor")).toHaveText("OPEN");
    await link.click();
    await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(name === "WORK" ? "/work$" : name === "ABOUT" ? "/about$" : "/getintouch$"));
    expect(await canvas!.evaluate(element => element === document.querySelector("canvas"))).toBe(true);
    await expect(page.getByTestId("boot")).toHaveCount(0);
  }
  const chip = page.getByRole("radio", { name: "AI CREATION", exact: true });
  await chip.hover();
  await expect(chip).toHaveCSS("cursor", "none");
  await expect(chip.locator("..")).toHaveCSS("cursor", "none");
  await page.goBack();
  await expect(page.getByRole("heading", { name: "IDEAS FIRST.", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("idle replaces every page with travelling words and suspends while hidden", async ({ page }) => {
  test.setTimeout(90000);
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await enterIfNeeded(page);
  await page.mouse.move(1700, 200);
  const experience = page.locator(".experience");
  await expect(experience).toHaveAttribute("data-idle", "false");
  await page.waitForTimeout(44000);
  await expect(experience).toHaveAttribute("data-idle", "false");
  await expect(experience).toHaveAttribute("data-idle", "true", { timeout: 5000 });
  await page.waitForTimeout(1600);
  await expect(page.locator(".site-ui")).toHaveCSS("opacity", "0");
  await expect(page.locator(".site-ui")).toHaveAttribute("inert", "");
  await expect(page.locator(".manifesto-field")).toHaveCSS("opacity", "1");
  const visibleSentences = page.locator('.idle-sentence[data-visible="true"]');
  await expect.poll(() => visibleSentences.count()).toBe(3);
  const idleLayout = await visibleSentences.evaluateAll(nodes => nodes.map(node => Number((node as HTMLElement).dataset.slot)));
  expect(idleLayout.length).toBeLessThanOrEqual(3);
  expect(new Set(idleLayout.map(slot => Math.floor(slot / 3))).size).toBe(idleLayout.length);
  await expect(page.locator(".idle-sentence")).toHaveCount(23);
  const snippets = visibleSentences.locator(".fragment-copy");
  await expect(snippets.first()).toHaveCSS("font-family", /mono/i);
  await expect(snippets.first()).toHaveCSS("text-transform", "none");
  for (const snippet of await snippets.allTextContents()) {
    expect(snippet).toMatch(/[a-z].*[;{}]/);
  }
  const camera = await experience.getAttribute("data-camera");
  const frames = Number(await page.getByTestId("particle-stage").getAttribute("data-frames"));
  await expect.poll(() => experience.getAttribute("data-camera")).not.toBe(camera);
  await expect.poll(async () => Number(await page.getByTestId("particle-stage").getAttribute("data-frames"))).toBeGreaterThan(frames);
  await page.keyboard.press("Shift");
  await expect(experience).toHaveAttribute("data-idle", "false");
  await expect(page.locator(".site-ui")).not.toHaveAttribute("inert", "");
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  const before = await page.getByTestId("particle-stage").getAttribute("data-frames");
  await page.waitForTimeout(8500);
  expect(await page.getByTestId("particle-stage").getAttribute("data-frames")).toBe(before);
  await expect(page.locator(".experience")).toHaveAttribute("data-idle", "false");
  await page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await page.waitForTimeout(80);
  await expect.poll(() => page.getByTestId("particle-stage").getAttribute("data-frames")).not.toBe(before);
});

test("390×844 fits one screen and caps the mobile renderer", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await enterIfNeeded(page);
  await expect(page.locator(".headline-line").nth(2)).toHaveText("JUST SHINES.");
  await expect(page.getByRole("heading")).toBeVisible();
  const size = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight, particles: Number(document.querySelector("canvas")?.getAttribute("data-particles")) }));
  expect(size.width).toBe(390); expect(size.height).toBe(844);
  expect(size.particles).toBeGreaterThan(0);
  expect(size.particles).toBeLessThanOrEqual(7000);
  const links = page.getByRole("navigation").getByRole("link");
  for (const link of await links.all()) { const box = await link.boundingBox(); expect(box!.width).toBeGreaterThan(24); expect(box!.height).toBeGreaterThanOrEqual(44); }
});

test("reduced motion resolves text, holds a static world, and disables idle dissolve", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await enterIfNeeded(page);
  await expect(page.locator("h1")).toHaveText("DESIGN THATSELLS, NOTJUST SHINES.");
  await expect(page.getByTestId("particle-stage")).toHaveAttribute("data-frames", /[1-9]/);
  const frames = await page.getByTestId("particle-stage").getAttribute("data-frames");
  await page.waitForTimeout(8500);
  expect(await page.getByTestId("particle-stage").getAttribute("data-frames")).toBe(frames);
  await expect(page.locator(".experience")).toHaveAttribute("data-idle", "false");
  await page.getByRole("link", { name: /WORK/ }).click();
  await expect(page.getByRole("heading", { name: "Selected work by TAREK EMAD" })).toBeVisible();
});

test("gate, keyboard navigation and privacy dialog pass accessibility scans", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  // Keep the server-rendered intro on screen without freezing Axe timers.
  await page.route("**/_next/static/**/*.js*", route => route.abort());
  await page.goto("/", {waitUntil:"domcontentloaded"});
  await expect(page.locator(".gate-enter")).toBeEnabled();
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.unrouteAll();
  await page.reload({waitUntil: "domcontentloaded"});
  await enterIfNeeded(page);
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.getByRole("button", { name: "PRIVACY" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("dialog")).toBeVisible();
  const dialogCursor = page.getByRole("dialog").locator(".coding-cursor");
  await expect(dialogCursor).toHaveCount(1);
  const close = page.getByRole("dialog").getByRole("button", { name: /CLOSE/ });
  await close.hover();
  await expect(close).toHaveCSS("cursor", "none");
  await expect(dialogCursor).toBeVisible();
  await expect(dialogCursor).toHaveCSS("opacity", "1");
  expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([]);
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await expect(page.getByRole("button", { name: "PRIVACY" })).toBeFocused();
});

test("the camera makes a substantial shader-space journey and fine-pointer cursors survive narrow windows", async ({ page }) => {
  await page.addInitScript(() => {
    const names = new WeakMap<WebGLUniformLocation, string>();
    const locate = WebGLRenderingContext.prototype.getUniformLocation;
    const write = WebGLRenderingContext.prototype.uniform2f;
    WebGLRenderingContext.prototype.getUniformLocation = function(program, name) {
      const location = locate.call(this, program, name);
      if (location) names.set(location, name);
      return location;
    };
    WebGLRenderingContext.prototype.uniform2f = function(location, x, y) {
      if (location && names.get(location) === "u_camera") {
        (this.canvas as HTMLCanvasElement).dataset.observedCameraX = String(x);
      }
      return write.call(this, location, x, y);
    };
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await enterIfNeeded(page);
  const canvas = page.getByTestId("particle-stage");
  await expect(canvas).toHaveAttribute("data-renderer", "webgl");
  await page.mouse.move(80, 500);
  await expect.poll(async () => Number(await canvas.getAttribute("data-observed-camera-x"))).toBeLessThan(-0.65);
  const left = Number(await canvas.getAttribute("data-observed-camera-x"));
  await page.mouse.move(1840, 500);
  await expect.poll(async () => Number(await canvas.getAttribute("data-observed-camera-x"))).toBeGreaterThan(0.65);
  const right = Number(await canvas.getAttribute("data-observed-camera-x"));
  // Read the values actually passed to the shader, then project its near-layer travel.
  expect((right - left) * 1920 * .227).toBeGreaterThan(500);

  await page.setViewportSize({ width: 650, height: 900 });
  const link = page.getByRole("navigation").getByRole("link", { name: /WORK/ });
  await link.hover();
  await expect(link).toHaveCSS("cursor", "none");
  await expect(page.locator(".coding-cursor")).toBeVisible();
  await expect(page.locator(".coding-cursor")).toHaveCSS("display", "flex");
  await expect(page.locator(".coding-cursor")).toHaveCSS("opacity", "1");
});

test("WebGL unavailability leaves a visible, living canvas fallback and usable content", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, contextId: string, options?: unknown) {
      if (contextId === "webgl" || contextId === "webgl2" || contextId === "experimental-webgl") return null;
      return Reflect.apply(original, this, [contextId, options]);
    } as typeof original;
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await enterIfNeeded(page);
  const source = page.getByTestId("particle-stage");
  await expect(source).toHaveAttribute("data-renderer", "canvas2d");
  await expect(page.locator("canvas.particle-stage:visible")).toHaveCount(1);
  await expect(page.getByRole("heading", { name: "DESIGN THAT SELLS, NOT JUST SHINES.", exact: true })).toBeVisible();
  const frames = Number(await source.getAttribute("data-frames"));
  await expect.poll(async () => Number(await source.getAttribute("data-frames"))).toBeGreaterThan(frames);
  await page.getByRole("navigation").getByRole("link", { name: /ABOUT/ }).click();
  await expect(page.getByRole("heading", { name: "IDEAS FIRST.", exact: true })).toBeVisible();
  await expect(page.locator("canvas.particle-stage:visible")).toHaveCount(1);
  expect(errors).toEqual([]);
});

test("share metadata resolves to a real 1200×630 PNG", async ({ page, request }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", "TAREK EMAD — Design that sells.");
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute("content", /AI CREATOR/);
  await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute("content", "summary_large_image");
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /opengraph-image/);
  const response = await request.get("/opengraph-image");
  expect(response.status()).toBe(200);
  expect(response.headers()["content-type"]).toContain("image/png");
  const png = await response.body();
  expect([...png.subarray(0, 8)]).toEqual([137, 80, 78, 71, 13, 10, 26, 10]);
  expect(png.readUInt32BE(16)).toBe(1200);
  expect(png.readUInt32BE(20)).toBe(630);
});
test("Work recovers from a missing portfolio URL", async ({page}) => {
  expect((await page.goto("/missing-study", {waitUntil:"domcontentloaded"}))!.status()).toBe(404);
  await page.getByRole("navigation").getByRole("link", {name:"WORK"}).click();
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.getByTestId("work-cylinder")).toBeVisible();
});
