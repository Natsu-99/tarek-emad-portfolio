export const site = {
  name: "TAREK EMAD",
  contactEmail: "tarekemad73@gmail.com",
  instagram: "https://www.instagram.com/tarq____01/",
  subsc: "https://subsc.tech",
} as const;

export const ROLE_LINE = "AI CREATOR · UI/UX DESIGNER · VIDEO EDITOR";

// Local, credited CC BY 4.0 instrumental; edit details in public/audio/LICENCE.txt.
export const soundtrack: { src: string; title: string; licence: string; volume: number } = {
  src: "/audio/chillin-hard-loop.mp3", title: "CHILLIN HARD — KEVIN MACLEOD", licence: "CC BY 4.0", volume: 0.22,
};

export const navigation = [
  { label: "MAIN", href: "/" },
  { label: "WORK", href: "/work" },
  { label: "ABOUT", href: "/about" },
  { label: "GET IN TOUCH", href: "/getintouch" },
] as const;

export const manifesto = [
  "AI IS A MATERIAL, NOT A SHORTCUT",
  "EVERY PIXEL EARNS ITS PLACE",
  "THE STREET IS THE FIRST BRIEF",
  "DESIGN IS A SALES CONVERSATION",
  "IF IT DOESN'T MOVE PEOPLE, IT DOESN'T SHIP",
] as const;

export const scenes = [
  "VIREX / FASHION, FILM & AI / 2026",
  "PURRFY / BRAND IDENTITY / 2026",
  "SUBSC / 3D WEB EXPERIENCE / 2026",
] as const;

// One persistent renderer interpolates between these route formations.
export const formations: Record<string, { spread: number; twist: number; focus: number }> = {
  "/": { spread: 1, twist: 0.12, focus: 0 },
  "/work": { spread: 0.78, twist: 0.75, focus: 0.18 },
  "/about": { spread: 0.62, twist: -0.25, focus: -0.2 },
  "/getintouch": { spread: 1.15, twist: -0.5, focus: 0.28 },
};

export const personalFragments = [
  "const visual = ai.render(idea, myBrief);",
  "function ui(user) { return designFor(user); }",
  "cut.onEmotion(); // hide the edit",
  "const design = apply(sales.lessons);",
  "virex.pyramids = direct(vision);",
  "tarek.ask('why?');",
  "const firstBrief = read(cairo.streets);",
  "const purrfy = brand(character);",
  "const nextTap = simplify(action);",
  "ai.create({ director: 'Tarek Emad' });",
  "virex.roll([strategy, collections, streetFilm]);",
  "if (attention.drops()) cutSooner();",
  "brand.needs([face, voice]);",
  "type.setPace(); space.letItBreathe();",
  "const subsc = shop.asPlace();",
  "const ui = figma.frame(); testInHand(ui);",
  "houseOfHor.world = buildAround(product);",
  "lucir.site.rhythm = fashion.editorial;",
  "const ink = drawByHand(); digitize(ink);",
  "for (const work of [ai, ui, film]) direct(work, intent);",
  "const tool = brief.chooseTool();",
  "ask('purpose?'); then('look?');",
  "const useful = reflects(user, design);",
] as const;

export const particleTiers = { high: 24000, medium: 14500, mobile: 7000, low: 2600, fallback: 850 } as const;
// CSS layer scale: stage 0, fragments 1, page 2, chrome 3, cursor 4, boot 5, dialog 6.
