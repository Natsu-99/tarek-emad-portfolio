export function reducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>_+·";
export function decode(element: HTMLElement, text: string, duration = 280) {
  let frame = 0;
  if (reducedMotion() || document.hidden) {
    element.textContent = text;
    return () => {};
  }
  duration = Math.min(duration, 360);
  const start = performance.now();
  let last = 0;
  const tick = (now: number) => {
    const progress = Math.min(1, (now - start) / duration);
    if (now - last > 24 || progress === 1) {
      last = now;
      const resolved = Math.ceil(text.length * (1 - Math.pow(1 - progress, 1.8)));
      element.textContent = [...text].map((char, i) => i < resolved || char === " " ? char : glyphs[Math.floor(Math.random() * glyphs.length)]).join("");
    }
    if (progress < 1) frame = requestAnimationFrame(tick);
  };
  frame = requestAnimationFrame(tick);
  return () => { cancelAnimationFrame(frame); element.textContent = text; };
}
