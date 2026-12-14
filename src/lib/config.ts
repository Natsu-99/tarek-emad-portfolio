export const site = {
  name: "TAREK EMAD",
  // TODO: Replace only after the owner confirms the public contact address.
  contactEmail: "hello@example.com",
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
  "I DIRECT AI TO MAKE AN IDEA VISIBLE, THEN DESIGN WHAT IT BECOMES.",
  "I BUILD INTERFACES AROUND THE PERSON WHO HAS TO USE THEM.",
  "A GOOD CUT MAKES YOU FEEL THE STORY BEFORE YOU NOTICE THE EDIT.",
  "MY YEARS IN SALES STILL SHAPE EVERY DESIGN DECISION I MAKE.",
  "THE VIREX PYRAMIDS CAMPAIGN BEGAN WITH ART DIRECTION, NOT A CAMERA.",
  "I AM TAREK EMAD, AND THE WORK STARTS WITH A QUESTION.",
  "IN CAIRO, THE STREET GIVES YOU A BRIEF BEFORE THE CLIENT DOES.",
  "PURRFY NEEDED A CHARACTER THAT COULD BECOME AN ENTIRE BRAND.",
  "THE INTERFACE SHOULD HELP SOMEONE ACT, NOT MAKE THEM THINK HARDER.",
  "AI IS PART OF MY PRACTICE; CREATIVE DIRECTION IS STILL MY JOB.",
  "VIREX MOVES FROM STRATEGY TO COLLECTIONS TO A FILM IN THE STREET.",
  "I EDIT FOR THE MOMENT A VIEWER DECIDES TO KEEP WATCHING.",
  "A BRAND CAN HAVE A BEAUTIFUL FACE AND STILL NEED A CLEAR VOICE.",
  "I USE TYPE TO SET THE PACE, THEN SPACE TO LET YOU BREATHE.",
  "SUBSC EXPLORES HOW A SHOP CAN FEEL LIKE ENTERING A PLACE.",
  "A FIGMA FRAME IS A START; THE EXPERIENCE HAS TO WORK IN YOUR HAND.",
  "HOUSE OF HOR PUTS THE PRODUCT INSIDE A WORLD OF ITS OWN.",
  "FOR LUCÍR, THE WEBSITE TAKES ITS RHYTHM FROM A FASHION EDITORIAL.",
  "THE INK DRAWINGS KEEP A HUMAN HAND INSIDE THE DIGITAL PRACTICE.",
  "I MAKE AI CAMPAIGNS, INTERFACES AND FILMS WITH THE SAME INTENTION.",
  "THE BRIEF CHOOSES THE TOOL; THE TOOL DOES NOT CHOOSE THE IDEA.",
  "BEFORE I ASK HOW IT LOOKS, I ASK WHAT IT NEEDS TO DO.",
  "DESIGN BECOMES USEFUL WHEN SOMEONE CAN SEE THEMSELVES INSIDE IT.",
] as const;

export const particleTiers = { high: 24000, medium: 14500, mobile: 7000, low: 2600, fallback: 850 } as const;
// CSS layer scale: stage 0, fragments 1, page 2, chrome 3, cursor 4, boot 5, dialog 6.
