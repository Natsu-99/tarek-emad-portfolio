import { expect, test } from "@playwright/test";

const music = (page: import("@playwright/test").Page) => page.locator("#portfolio-soundtrack");

async function enter(page: import("@playwright/test").Page, path = "/") {
  await page.goto(path, { waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("boot")).toBeVisible();
  await expect(page.getByRole("button", { name: "ENTER", exact: true })).toBeEnabled();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("boot")).toHaveCount(0);
  await expect.poll(() => music(page).evaluate(element => !(element as HTMLAudioElement).paused)).toBe(true);
}

test("the black gate keeps one compact progress bar and reference-scale type", async ({ page }) => {
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const gate = page.getByTestId("boot");
  await expect(gate).toBeVisible();
  await expect(page.locator(".boot-progress")).toHaveAttribute("aria-valuenow", "100");
  await expect(page.locator(".boot-ready")).toHaveText("[ OK ] READY");
  await expect(page.locator(".boot-blocks")).toHaveText("█".repeat(20));
  await expect(gate.locator(".boot-clock-live time")).toHaveText(/^[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{3}$/);
  await expect(gate.locator(".boot-utc")).toHaveText(/^UTC[+-][0-9]{2}:[0-9]{2}$/);
  const geometry = await gate.evaluate(element => {
    const name = element.querySelector<HTMLElement>(".boot-name")!, button = element.querySelector<HTMLElement>(".gate-enter")!, progress = element.querySelector<HTMLElement>(".boot-progress")!;
    const nameStyle = getComputedStyle(name), buttonStyle = getComputedStyle(button);
    return { black: getComputedStyle(element).backgroundColor, name: { width: name.getBoundingClientRect().width, size: nameStyle.fontSize, glow: nameStyle.textShadow, filter: nameStyle.filter, transform: nameStyle.transform }, button: { width: button.offsetWidth, size: buttonStyle.fontSize, rule: buttonStyle.borderLeftWidth }, barWidth: progress.offsetWidth, percentText: /[0-9] *%/.test(element.textContent ?? "") };
  });
  expect(geometry.black).toBe("rgb(0, 0, 0)");
  expect(geometry.name.width).toBeGreaterThan(230);
  expect(geometry.name.width).toBeLessThan(280);
  expect(geometry.name.size).toBe("44px");
  expect(geometry.name.glow).toBe("none");
  expect(geometry.name.filter).toBe("none");
  expect(geometry.name.transform.startsWith("matrix(1, 0, 0, 1,")).toBe(true);
  expect(geometry.button).toEqual({ width: 208, size: "11px", rule: "1px" });
  expect(geometry.barWidth).toBe(150);
  expect(geometry.percentText).toBe(false);
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  // The gate remains a deliberate choice after its terminal completes.
  await page.waitForTimeout(900);
  await expect(gate).toBeVisible();
});

test("ENTER starts the real beat, navigation preserves it, and every reload re-gates", async ({ page }) => {
  await enter(page);
  await expect(page.getByRole("button", { name: "SOUND / ON", exact: true })).toHaveAttribute("aria-pressed", "true");
  await expect.poll(() => music(page).evaluate(element => (element as HTMLAudioElement).currentTime)).toBeGreaterThan(0);
  const state = await music(page).evaluate(element => { const media = element as HTMLAudioElement; return { src: media.currentSrc, duration: media.duration, volume: media.volume, loop: media.loop, error: media.error?.code }; });
  expect(state.src).toContain("chillin-hard-loop.mp3");
  expect(state.duration).toBeCloseTo(45, 1);
  expect(state.volume).toBeCloseTo(.22, 2);
  expect(state.loop).toBe(true);
  expect(state.error).toBeUndefined();
  const audioHandle = await music(page).elementHandle();
  await page.getByRole("button", { name: "SOUND / ON", exact: true }).click();
  await page.getByRole("navigation").getByRole("link", { name: /ABOUT/ }).click();
  await expect(page).toHaveURL(/about$/);
  await expect(page.getByTestId("boot")).toHaveCount(0);
  expect(await audioHandle!.evaluate(element => element === document.querySelector("#portfolio-soundtrack"))).toBe(true);
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  await page.reload({ waitUntil: "domcontentloaded" });
  await expect(page.getByTestId("boot")).toBeVisible();
  expect(await music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(true);
  await expect(page.getByRole("button", { name: "ENTER", exact: true })).toBeEnabled();
  await page.keyboard.press("Enter");
  await expect(page.getByTestId("boot")).toHaveCount(0);
  await expect(page.getByRole("button", { name: "SOUND / ON", exact: true })).toBeVisible();
  await expect.poll(() => music(page).evaluate(element => (element as HTMLAudioElement).paused)).toBe(false);
  await page.getByRole("button", { name: "Music credits and licence", exact: true }).click();
  await expect(page.locator("#sound-credit")).toContainText("KEVIN MACLEOD / INCOMPETECH");
  await expect(page.getByRole("link", { name: "CC BY 4.0 LICENCE ↗", exact: true })).toHaveAttribute("href", "https://creativecommons.org/licenses/by/4.0/");
});

test("the mobile gate fits, retains keyboard focus, and resolves with reduced motion", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/virex", { waitUntil: "domcontentloaded" });
  const gate = page.getByTestId("boot"), button = page.getByRole("button", { name: "ENTER", exact: true });
  await expect(button).toBeEnabled();
  await expect(page.locator(".boot-name")).toHaveText("TAREK EMAD");
  await page.keyboard.press("Tab");
  await expect(button).toBeFocused();
  expect(await gate.evaluate(element => [...element.querySelectorAll<HTMLElement>(".boot-name,.gate-action,.boot-log,.boot-clock")].every(node => { const rect = node.getBoundingClientRect(); return rect.left >= 0 && rect.right <= innerWidth && rect.top >= 0 && rect.bottom <= innerHeight; }))).toBe(true);
  await page.keyboard.press("Enter");
  await expect(gate).toHaveCount(0);
  await expect(page.getByRole("button", { name: "SOUND / ON", exact: true })).toBeVisible();
});
