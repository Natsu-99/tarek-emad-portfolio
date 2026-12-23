import { expect, test, type Page } from "@playwright/test";

const music = (page: Page) => page.locator("#portfolio-soundtrack");

async function enter(page: Page, route = "/") {
  await page.goto(route, { waitUntil: "domcontentloaded" });
  await page.locator(".gate-enter").click();
  await expect(page.getByTestId("boot")).toHaveCount(0);
  await expect.poll(() => music(page).evaluate(element => { const media = element as HTMLAudioElement; return !media.paused && media.currentTime > 0 && media.readyState >= 2; })).toBe(true);
}

test("the manual typed gate unlocks a real, credited, gapless hip-hop loop", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const gate = page.getByTestId("boot");
  await expect(gate).toBeVisible();
  await expect(page.locator(".gate-enter")).toBeEnabled();
  await expect(page.locator(".boot-terminal")).toContainText("starting TAREK_EMAD.world()");
  await expect(page.locator(".boot-terminal")).toContainText("system ready. imagination online.");
  await expect(page.locator(".boot-blocks")).toHaveText("█".repeat(20));
  await expect(page.locator(".boot-ready")).toContainText("READY");
  await expect(gate.locator(".boot-clock")).toContainText("TIME IN THE MAKING");
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  await page.keyboard.press("Enter");
  await expect(gate).toHaveCount(0);
  await expect(page.getByRole("button", { name: "SOUND / ON", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => music(page).evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  const state = await music(page).evaluate(element => { const media = element as HTMLAudioElement; return { duration: media.duration, loop: media.loop, volume: media.volume, error: media.error?.code ?? null, src: media.currentSrc }; });
  expect(state.duration).toBeCloseTo(45, 1);
  expect(state.loop).toBe(true);
  expect(state.volume).toBeCloseTo(0.22, 2);
  expect(state.error).toBeNull();
  expect(state.src).toContain("chillin-hard-loop.mp3");
  await page.getByRole("button", { name: "Music credits and licence", exact: true }).click();
  await expect(page.locator("#sound-credit")).toContainText("KEVIN MACLEOD");
  await expect(page.getByRole("link", { name: "CC BY 4.0 LICENCE ↗", exact: true })).toHaveAttribute("href", "https://creativecommons.org/licenses/by/4.0/");
  const licence = await page.request.get("/audio/LICENCE.txt");
  expect(licence.ok()).toBe(true);
  expect(await licence.text()).toContain("Kevin MacLeod (incompetech.com)");
  expect(await licence.text()).toContain("one-bar");
  await page.getByRole("button", { name: "[ CLOSE ]", exact: true }).click();
  // Exercise the real media loop near its seam rather than merely checking an attribute.
  await music(page).evaluate(element => { (element as HTMLAudioElement).currentTime = 44.7; });
  await expect.poll(() => music(page).evaluate(element => (element as HTMLAudioElement).currentTime), { timeout: 5000 }).toBeLessThan(3);
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(false);
});

test("sound mute persists through navigation; reload stays silent without a gate", async ({ page }) => {
  await enter(page);
  const audioHandle = await music(page).elementHandle();
  await page.getByRole("button", { name: "SOUND / ON", exact: true }).click();
  await expect(page.getByRole("button", { name: "SOUND / OFF", exact: true })).toHaveAttribute("aria-pressed", "false");
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  await page.getByRole("navigation").getByRole("link", { name: /ABOUT/ }).click();
  await expect(page).toHaveURL(/\/about$/);
  expect(await audioHandle!.evaluate(element => element === document.querySelector("#portfolio-soundtrack"))).toBe(true);
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("boot")).toHaveCount(0);
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  await page.getByRole("button", { name: "SOUND / OFF", exact: true }).click();
  await expect.poll(() => music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(false);
});

test("real film playback pauses the beat and resumes the visitor's preference", async ({ page }) => {
  await page.goto("/work/virex", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".experience")).toHaveAttribute("data-transitioning", "false");
  await expect(page.getByTestId("boot")).toHaveCount(0);
  await page.getByRole("button", { name: "SOUND / OFF" }).click();
  await expect.poll(() => music(page).evaluate(audio => !(audio as HTMLAudioElement).paused)).toBe(true);
  const video = page.locator("video");
  await page.getByRole("button", { name: /03 \/ FILM/ }).click();
  await page.getByRole("button", { name: "Play film", exact: true }).click();
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).paused)).toBe(false);
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).currentTime)).toBeGreaterThan(0);
  await expect.poll(() => music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  await page.getByRole("button", { name: "Pause film", exact: true }).click();
  await expect.poll(() => music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(false);
  await page.getByRole("button", { name: "SOUND / ON", exact: true }).click();
  await page.getByRole("button", { name: "Play film", exact: true }).click();
  await expect.poll(() => video.evaluate(element => (element as HTMLVideoElement).paused)).toBe(false);
  await page.getByRole("button", { name: "Pause film", exact: true }).click();
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
});
