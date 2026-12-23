import { test, expect, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readdirSync } from "node:fs";
import { join } from "node:path";

const projectCases = [
  { slug: "virex", title: "VIREX", statement: "Egyptian street calligraphy", video: true, gallery: true },
  { slug: "ai-creation", title: "AI CREATION", statement: "AI-directed fashion", video: false, gallery: true },
  { slug: "purrfy", title: "PURRFY", statement: "A cookie brand built like a character", video: false, gallery: true },
  { slug: "subsc", title: "SUBSC", statement: "One storefront, two reading directions", video: true, gallery: true },
  { slug: "house-of-hor", title: "HOUSE OF HOR", statement: "Luxury cars, Egyptian soul", video: true, gallery: false },
  { slug: "lucir", title: "LUCÍR", statement: "An editorial fashion house online", video: true, gallery: false },
  { slug: "ink-posters", title: "INK & POSTERS", statement: "Ten ink pieces, one hand", video: false, gallery: true },
  { slug: "ui-ux-lab", title: "UI/UX LAB", statement: "UI/UX studies from HOUSE OF HOR", video: true, gallery: true },
] as const;

const cylinderProjects = [
  "VIREX", "PURRFY", "SUBSC", "HOUSE OF HOR", "LUCÍR", "INK & POSTERS", "UI/UX LAB",
] as const;

const realAssets = new Set(readdirSync(join(process.cwd(), "public", "portfolio")));

async function open(page: Page, route: string) {
  await page.goto(route, { waitUntil: "domcontentloaded" });
  const gate = page.getByTestId("boot");
  await expect(page.locator(".experience")).toHaveAttribute("data-transitioning", "false");
  if (route === "/") await page.locator(".gate-enter").click();
  await expect(gate).toHaveCount(0);
}

test("the drum responds to wheel input and ESC restores its exact rotation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/work");
  const cylinder = page.getByTestId("work-cylinder");
  await expect(cylinder).toHaveAttribute("data-phase", /\d/);
  const initial = Number(await cylinder.getAttribute("data-phase"));
  await cylinder.hover({ position: { x: 300, y: 200 } });
  await page.mouse.wheel(0, 400);
  await expect.poll(async () => Number(await cylinder.getAttribute("data-phase"))).not.toBe(initial);
  const afterWheel = Number(await cylinder.getAttribute("data-phase"));
  expect(Math.abs(afterWheel - initial)).toBeLessThan(1.1);

  const titles = await page.locator('a[data-project] [data-cylinder-title]').allTextContents();
  expect(titles).toEqual(cylinderProjects);

  await cylinder.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(cylinder).toHaveAttribute("data-selected", "virex");
  await expect.poll(async () => {
    const value = Number(await cylinder.getAttribute("data-phase"));
    const wrapped = ((value % cylinderProjects.length) + cylinderProjects.length) % cylinderProjects.length;
    return Math.min(wrapped, cylinderProjects.length - wrapped);
  }).toBeLessThan(0.01);
  const saved = Number(await cylinder.getAttribute("data-phase"));
  const persistent = await cylinder.elementHandle();
  await page.locator('[data-project="virex"]').click();
  await expect(page).toHaveURL(/\/work\/virex$/);
  await expect(page.locator("#case-title")).toHaveText("VIREX");
  expect(await persistent!.evaluate(element => element === document.querySelector('[data-testid="work-cylinder"]'))).toBe(true);
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/work$/);
  await expect(cylinder).toBeVisible();
  expect(Number(await cylinder.getAttribute("data-phase"))).toBeCloseTo(saved, 3);
});

test("case keyboard browsing follows the seven-project sequence and closes to all work", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/work/virex");
  await expect(page.locator("#case-title")).toHaveText("VIREX");
  await page.keyboard.press("ArrowRight");
  await expect(page).toHaveURL(/\/work\/purrfy$/);
  await expect(page.locator("#case-title")).toHaveText("PURRFY");
  await page.keyboard.press("ArrowLeft");
  await expect(page).toHaveURL(/\/work\/virex$/);
  await page.getByRole("link", { name: "[ESC] CLOSE", exact: true }).click();
  await expect(page).toHaveURL(/\/work$/);
});

test("the work cylinder exposes the seven owner-pack titles in order", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/work");
  const titles = await page.locator('a[data-project] [data-cylinder-title]').allTextContents();
  expect(titles).toEqual(cylinderProjects);
  await expect(page.locator("[data-cylinder-title]")).toHaveCount(8);
  await expect(page.locator('[data-wrapped-row]')).toHaveText("LUCÍR");
  await expect(page.getByTestId('work-cylinder').getByRole('link')).toHaveCount(7);
  const covers = page.getByTestId('work-preview').locator('img');
  await expect.poll(() => covers.evaluateAll(images => images.filter(image =>
    image instanceof HTMLImageElement && image.complete && image.naturalWidth > 0
  ).length)).toBe(7);
  await page.locator('a[data-project=virex]').hover();
  const preview = page.getByTestId('work-preview');
  await expect(preview.locator('img[data-active=true]')).toBeVisible();
  expect(await preview.evaluate(box => {
    const p = box.getBoundingClientRect();
    return [...document.querySelectorAll('[data-cylinder-title]')].every(title => title.getBoundingClientRect().right < p.left);
  })).toBe(true);
  await page.getByRole("button", { name: "GRID", exact: true }).click();
  const cards = page.locator("[data-work-grid] a");
  await expect(cards).toHaveCount(7);
  await expect(cards.nth(4)).toContainText("LUCÍR");
  await expect(cards.nth(4)).toContainText("FASHION WEB DESIGN");
  await expect(cards.nth(4)).toContainText("2025");
  await cards.nth(4).click();
  await expect(page.locator("#case-title")).toHaveText("LUCÍR");
});

test("a decaying wheel burst and a title drag each step once across the wrap", async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 959 });
  await open(page, "/work");
  const stage = page.getByTestId("work-cylinder");
  await page.mouse.move(960, 480);
  // Schedule the profile against one clock so browser backpressure cannot
  // turn a single burst into independent gestures on slower runners.
  await Promise.all([[0, -105], [30, -60], [165, -36], [195, -12]].map(async ([delay, delta]) => {
    await page.waitForTimeout(delay);
    await page.mouse.wheel(0, delta);
  }));
  await expect(stage).toHaveAttribute("data-moving", "false");
  await expect(stage.locator('[data-centered=true] a')).toHaveAttribute('data-project', 'ui-ux-lab');
  const dragStart = await stage.locator('[data-centered=true] a').boundingBox();
  const x = dragStart!.x + dragStart!.width / 2, y = dragStart!.y + dragStart!.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 95, { steps: 8 });
  await expect.poll(async () => Number(await stage.getAttribute('data-phase'))).toBeGreaterThan(-.5);
  await page.mouse.up();
  await expect(stage).toHaveAttribute('data-moving', 'false');
  await expect(stage.locator('[data-centered=true] a')).toHaveAttribute('data-project', 'virex');
  await expect(stage).toHaveAttribute('data-selected', 'virex');
  await expect(page.getByTestId('work-category-chip')).toHaveText('FASHION DESIGN & FILM');
  // A long flick ends three rows away. Leave the cursor parked there.
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y - 352, { steps: 3 });
  await page.mouse.up();
  await expect(stage).toHaveAttribute('data-moving', 'false');
  await expect(stage.locator('[data-centered=true] a')).toHaveAttribute('data-project', 'purrfy');
  await expect(stage).toHaveAttribute('data-selected', 'purrfy');
  await expect(page.getByTestId('work-preview')).toHaveAttribute('data-preview-project','purrfy');
  await expect(page.getByTestId('work-category-chip')).toHaveText('BRAND IDENTITY');
  await expect(page).toHaveURL(/\/work$/);
  await expect(page.locator('.coding-cursor')).toHaveCSS('opacity','1');

  // Three deliberate pushes begin while the previous impulse is fading.
  await page.mouse.move(x, y);
  const packets = [0, 125, 250].flatMap(at =>
    [12, 39, 67, 37, 18, 6].map((delta, i) => [at + i * 18, delta]),
  );
  await Promise.all(packets.map(async ([delay, delta]) => {
    await page.waitForTimeout(delay);
    await page.mouse.wheel(0, delta);
  }));
  await expect(stage).toHaveAttribute('data-moving', 'false');
  await expect(stage.locator('[data-centered=true] a')).toHaveAttribute('data-project', 'lucir');
  await expect(page.getByTestId('work-preview')).toHaveAttribute('data-preview-project', 'lucir');
  await expect(page.getByTestId('work-category-chip')).toHaveText('FASHION WEB DESIGN');
});

test("VIREX film waits for a click, loads real metadata, and plays", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/work/virex");
  const video = page.locator("video");
  await expect(video).toHaveAttribute("preload", /^(metadata|auto)$/);
  await expect(video).not.toHaveAttribute("controls");
  expect(await video.evaluate(element => (element as HTMLVideoElement).paused)).toBe(true);
  await page.getByRole("button", { name: /03 \/ FILM/ }).click();
  await expect(video).toHaveAttribute("preload", "auto");
  await page.getByRole("button", { name: "Play film", exact: true }).click();
  await expect.poll(async () => video.evaluate(element => {
    const media = element as HTMLVideoElement;
    return Number.isFinite(media.duration) && media.duration > 5 && media.readyState >= 2;
  })).toBe(true);
  await expect.poll(async () => video.evaluate(element => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await expect(video).not.toHaveAttribute("controls");
  await video.evaluate(element => { (element as HTMLVideoElement).muted = true; (element as HTMLVideoElement).pause(); });
  expect(await video.evaluate(element => (element as HTMLVideoElement).muted && (element as HTMLVideoElement).paused)).toBe(true);
  await expect(page.locator(".experience")).toHaveAttribute("data-idle", "false");
});

test("contact chips build a live email brief and copy feedback works", async ({ page, context }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await open(page, "/getintouch");
  await expect(page.getByRole("link", { name: /START A.*CONVERSATION/ })).toHaveAttribute("href", "https://www.instagram.com/tarq____01/");
  await expect(page.getByText("AI CREATOR · UI/UX DESIGNER · VIDEO EDITOR", { exact: true })).toBeVisible();
  await page.getByRole("radio", { name: "AI CREATION", exact: true }).check();
  expect(new URL((await page.getByTestId("write-me").getAttribute("href"))!).searchParams.get("subject")).toBe("AI CREATION");
  await page.getByRole("radio", { name: "BRAND IDENTITY", exact: true }).check();
  await page.getByRole("radio", { name: "IN 1–3 MONTHS", exact: true }).check();
  const href = await page.getByTestId("write-me").getAttribute("href");
  const mailto = new URL(href!);
  expect(mailto.protocol).toBe("mailto:");
  expect(mailto.pathname).toBe("tarekemad73@gmail.com");
  expect(mailto.searchParams.get("subject")).toBe("BRAND IDENTITY / IN 1–3 MONTHS");
  expect(mailto.searchParams.get("body")).toContain("brand identity");
  expect(mailto.searchParams.get("body")).toContain("in 1–3 months");
  await page.getByRole("button", { name: /COPY ADDRESS/ }).click();
  await expect(page.getByRole("status")).toHaveText("ADDRESS COPIED");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("tarekemad73@gmail.com");

  await page.evaluate(() => {
    Object.defineProperty(navigator.clipboard, "writeText", { configurable: true, value: () => Promise.reject(new DOMException("Not allowed", "NotAllowedError")) });
  });
  await page.getByRole("button", { name: /COPY ADDRESS/ }).click();
  await expect(page.getByRole("status")).toHaveText("ADDRESS SELECTED — COPY TO CLIPBOARD");
  expect(await page.evaluate(() => window.getSelection()?.toString())).toBe("tarekemad73@gmail.com");
});

test("touch selects a project before opening its study", async ({ browser }) => {
  const context = await browser.newContext({ baseURL: String(test.info().project.use.baseURL), viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, reducedMotion: "reduce" });
  const page = await context.newPage();
  try {
    await open(page, "/work");
    const title = page.locator('[data-project="virex"]');
    // The first tap selects; the second tap opens the study.
    await title.tap();
    await expect(page).toHaveURL(/\/work$/);
    await expect(page.getByTestId("work-cylinder")).toHaveAttribute("data-selected", "virex");
    await title.tap();
    await expect(page).toHaveURL(/\/work\/virex$/);
  } finally { await context.close(); }
});

for (const project of projectCases) {
  test(`${project.title} has an addressable, honest study using verified media`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await open(page, `/work/${project.slug}`);
    await expect(page.locator("#case-title")).toHaveText(project.title);
    await expect(page.locator('[data-section="overview"] h2')).toContainText(project.statement);
    await expect(page.locator("video")).toHaveCount(project.video ? 1 : 0);
    await expect(page.locator('[data-section="gallery"]')).toHaveCount(project.gallery ? 1 : 0);
    const mediaSources = await page.locator("#case-scroll img, #case-scroll video").evaluateAll(elements => elements.map(element => element.getAttribute("src") || ""));
    for (const source of mediaSources) {
      const url = new URL(source, "http://localhost");
      const asset = url.searchParams.get("url") || url.pathname;
      expect(asset.startsWith("/portfolio/")).toBe(true);
      expect(realAssets.has(asset.slice("/portfolio/".length))).toBe(true);
    }
    if (project.slug === "house-of-hor") {
      await expect(page.locator("#film-title + span")).toHaveText("WEBSITE WALKTHROUGH / 01:12");
      await expect.poll(() => page.locator("video").evaluate(video => (video as HTMLVideoElement).duration)).toBeCloseTo(1739 / 24, 3);
    }
    if (project.slug === "subsc") {
      await expect(page.locator("[data-gallery-reveal]")).toHaveCount(6);
      await expect(page.locator("video")).toHaveAttribute("src", "/portfolio/subsc-storefront.mp4");
      await expect(page.locator('#case-scroll a[href="https://subsc.tech"]')).toBeVisible();
    }
    if (project.slug === "ui-ux-lab") {
      await expect(page.locator("[data-gallery-reveal]")).toHaveCount(4);
      await expect(page.locator('[data-section="cover"] img')).toHaveAttribute("src", "/portfolio/lab-filters.jpg");
    }
    expect(errors).toEqual([]);
  });
}

test("every route is accessible and fits the mobile frame", async ({ page }) => {
  test.setTimeout(120000);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  const routes = ["/", "/work", "/about", "/getintouch", ...projectCases.map(project => `/work/${project.slug}`)];
  for (const route of routes) {
    await open(page, route);
    await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
    if (route === "/about" || route === "/getintouch") {
      await expect(page.getByText("AI CREATOR · UI/UX DESIGNER · VIDEO EDITOR", { exact: true })).toHaveCount(1);
      await expect(page.locator(".manifesto-field")).toHaveCSS("opacity", "0");
      await expect(page.locator(".availability-chip")).toHaveText("ASK FOR CURRENT DATES");
      await expect(page.locator('time[datetime="2026-12-13"]')).toHaveCount(1);
    }
    if (route === "/about") {
      const portrait = page.getByRole("img", { name: "Portrait of TAREK EMAD", exact: true });
      await expect(portrait).toHaveCSS("filter", "grayscale(1) contrast(1.08)");
      await expect(portrait).toHaveCSS("opacity", "0.88");
      await expect(page.locator("#ai-material")).toContainText("AI creator");
      await expect(page.getByRole("heading", { name: /ONE PRACTICE/ })).toHaveCount(1);
    }
    const size = await page.evaluate(() => ({ width: document.documentElement.scrollWidth, height: document.documentElement.scrollHeight }));
    expect(size, `Viewport overflow on ${route}`).toEqual({ width: 390, height: 844 });
    const result = await new AxeBuilder({ page }).analyze();
    expect(result.violations, `Accessibility violations on ${route}`).toEqual([]);
  }
});

test("the gallery traps arrow keys, zooms and returns focus without leaving the case", async ({ page }) => {
  await open(page, "/work/virex");
  await page.locator("[data-jump=gallery]").click();
  const first = page.locator("[data-gallery-reveal] button").first();
  await first.click();
  const viewer = page.locator("#case-scroll dialog[open]");
  await expect(viewer).toContainText("1 OF 5");
  await page.keyboard.press("ArrowRight");
  await expect(viewer).toContainText("2 OF 5");
  await viewer.getByRole("button", { name: "ZOOM +" }).click();
  await expect(viewer.locator("[data-zoom=true]")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(viewer).toHaveCount(0);
  await expect(first).toBeFocused();
  await expect(page).toHaveURL(/\/work\/virex$/);
});

test("history restores the actual service, player and reading position", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await open(page, "/about");
  await page.locator('[href="#services"]').click();
  await expect(page.locator('[data-current-section]')).toHaveText("SERVICES");
  const film = page.locator("details").filter({ hasText: "FILM & REELS" });
  await film.locator("summary").click();
  const top = (selector: string) => page.locator(selector).evaluate(el => el.scrollTop);
  const aboutTop = await top("#about-scroll");
  await film.getByRole("link").click();
  await page.locator("[data-jump=film]").click();
  const player = page.locator("video");
  await expect.poll(() => player.evaluate(v => (v as HTMLVideoElement).readyState)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Play film", exact: true }).click();
  await expect.poll(() => player.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Pause film" }).click();
  await player.evaluate(v => { (v as HTMLVideoElement).currentTime = 2.25; });
  await expect.poll(() => player.evaluate(v => (v as HTMLVideoElement).readyState)).toBeGreaterThan(1);
  const filmTop = await top("#case-scroll");
  expect(filmTop).toBeGreaterThan(100);
  const original = await player.elementHandle();
  await page.goBack();
  await expect(film).toHaveAttribute("open");
  await expect.poll(() => top("#about-scroll")).toBeCloseTo(aboutTop, 0);
  await page.goForward();
  await expect.poll(() => top("#case-scroll")).toBeCloseTo(filmTop, 0);
  await expect(player).toBeVisible();
  expect(await original!.evaluate(v => document.querySelector("video") === v)).toBe(true);
  expect(await player.evaluate(v => (v as HTMLVideoElement).currentTime)).toBeCloseTo(2.25, 1);
});
