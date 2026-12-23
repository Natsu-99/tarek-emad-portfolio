import { portfolioAssets } from "./assets";

export type Project = {
  slug: string;
  title: string;
  category: string;
  place: string;
  year: string;
  role: string;
  cover?: string;
  preview?: string;
  video?: string;
  videoLabel?: string;
  poster?: string;
  filmSeconds?: number;
  chapters?: [number, string][];
  portraitVideo?: boolean;
  statement: string;
  story: string;
  table: { label: string; value: string }[];
  gallery: { src: string; alt: string; caption?: string; position?: string; crop?: string }[];
  status?: string;
  coverMode?: "contain";
};

// Copy and media come from the owner's confirmed content pack. Unavailable
// deliverables remain explicitly marked; no screens or client claims are invented.
export const projects: Project[] = [
  {
    slug: "virex", title: "VIREX", category: "FASHION DESIGN & FILM", place: "Cairo, Egypt", year: "2026", role: "Strategy, planning & collection design",
    cover: portfolioAssets.virex.cover, preview: "/portfolio/virex-poster.jpg", video: portfolioAssets.virex.film, videoLabel: "STREET FILM", poster: "/portfolio/virex-poster.jpg", filmSeconds: 6.5,
    statement: "Egyptian street calligraphy that left the screen, got printed on a shirt, painted on a café wall, and walked the night streets of Cairo.",
    story: "A full summer season with Egyptian streetwear label VIREX. The hero piece took a line of Egyptian street poetry — «كان هزار بسيط، كان حقد مدفون، ولكن العيون فضاحة» — and set it in bold Arabic calligraphy. It lived as a t-shirt, then as a mural in an old Cairo café («حكايات من الشارع»), then on bodies in the street at night. Around it: seniors tees, match-day tees, wide-leg sets. My role sits above the pieces: I set the brand's strategy and season plan, and I design the collections themselves — summer and winter.",
    table: [
      { label: "TYPE", value: "Fashion design, film & social" }, { label: "PLACE", value: "Cairo, Egypt" },
      { label: "YEAR", value: "2026 (summer season)" }, { label: "ROLE", value: "Strategy, planning & collection design" },
      { label: "SCALE", value: "Summer + winter collections, ~37 reels & posts in the summer season alone" },
    ],
    gallery: [
      { src: "/portfolio/10-virex-cafe-wall.jpg", alt: "VIREX calligraphy painted on a Cairo café wall" },
      { src: "/portfolio/09-virex-tshirt-flatlay.jpg", alt: "VIREX shirt with expressive Egyptian Arabic street calligraphy" },
      { src: "/portfolio/03-ai-fashion-pyramids.jpg", alt: "AI-directed VIREX 2026 fashion campaign at the pyramids" },
      { src: "/portfolio/09-virex-tshirt-flatlay.jpg", alt: "Detail crop of the VIREX shirt wordmark and Arabic lettering", crop: "garmentDetail" },
      { src: "/portfolio/10-virex-cafe-wall.jpg", alt: "Detail crop of the Egyptian street poetry painted on the café wall", crop: "muralDetail", position: "50% 32%" },
    ],
  },
  {
    slug: "purrfy", title: "PURRFY", category: "BRAND IDENTITY", place: "Egypt", year: "2026", role: "Identity design",
    cover: portfolioAssets.purrfy.identity, coverMode: "contain",
    statement: "A cookie brand built like a character: one mascot, one voice, from logo to packaging to the feed.",
    story: 'Purrfy — "Baked to Purrfection" — the complete identity for Purrfy, an online cookie store — everything visual is mine: the identity system and the character sheet the whole brand is built on: a hand-drawn wordmark with cat ears and whiskers, a mascot who carries every touchpoint, a pink-and-cocoa palette, Sugarpie display type with Raleway support, icon and pattern systems, packaging, stationery and a social template family. One board, whole world.',
    table: [{ label: "TYPE", value: "Brand identity" }, { label: "PLACE", value: "Egypt" }, { label: "YEAR", value: "2026" }, { label: "ROLE", value: "Identity design" }, { label: "CLIENT", value: "Purrfy — online cookie store (real client)" }],
    gallery: [
      { src: portfolioAssets.purrfy.identity, alt: "Purrfy complete identity board" },
      { src: portfolioAssets.purrfy.identity, alt: "Purrfy wordmark and illustrated mascot detail", crop: "wordmark" },
      { src: portfolioAssets.purrfy.identity, alt: "Purrfy cookie packaging detail", crop: "packaging" },
      { src: portfolioAssets.purrfy.identity, alt: "Purrfy stationery system detail", crop: "stationery" },
      { src: portfolioAssets.purrfy.identity, alt: "Purrfy social media template family detail", crop: "social" },
    ],
  },
  {
    slug: "subsc", title: "SUBSC", category: "WEB DESIGN & E-COMMERCE", place: "subsc.tech", year: "2025–2026", role: "Founder, design direction",
    cover: "/portfolio/subsc-cover.jpg", video: "/portfolio/subsc-storefront.mp4", poster: "/portfolio/subsc-cover.jpg", filmSeconds: 13, videoLabel: "LIVE STOREFRONT",
    statement: "One storefront, two reading directions. A robot waves you in, and a row of tickets opens up the catalogue.",
    story: "I founded SUBSC to sell subscriptions to AI, design and productivity tools. In Arabic, the offer starts on the right. Switch to English and the layout reverses. On a phone, you can swipe through the passes or go straight to search and filters. These are captures of the live store.",
    table: [{ label: "TYPE", value: "E-commerce & web design" }, { label: "SITE", value: "subsc.tech" }, { label: "YEAR", value: "2025–2026" }, { label: "ROLE", value: "Founder, design direction" }],
    gallery: [
      { src: "/portfolio/subsc-cover.jpg", alt: "SUBSC Arabic storefront with a waving robot and four floating tool tickets" },
      { src: "/portfolio/subsc-english.jpg", alt: "English storefront with the hero copy and robot in reversed positions" },
      { src: "/portfolio/subsc-tickets.jpg", alt: "Featured passes carousel showing illustrated subscription tickets" },
      { src: "/portfolio/subsc-catalog.jpg", alt: "Search, category filters and subscription cards on the desktop storefront" },
      { src: "/portfolio/subsc-mobile.jpg", alt: "Arabic mobile storefront with a menu, shopping cart and mascot below the main action" },
      { src: "/portfolio/subsc-mobile-tickets.jpg", alt: "Touchscreen view of the horizontal ticket picker below the mascot" },
    ],
  },
  {
    slug: "house-of-hor", title: "HOUSE OF HOR", category: "WEB DESIGN", place: "Egypt", year: "2025", role: "Design & build",
    cover: "/portfolio/hor-headlamp.jpg", preview: "/portfolio/hor-sedan.jpg", poster: "/portfolio/hor-showroom.jpg", filmSeconds: 1739 / 24, coverMode: "contain", video: portfolioAssets.houseOfHor.film, videoLabel: "WEBSITE WALKTHROUGH", portraitVideo: true,
    statement: "Luxury cars, Egyptian soul: a dark, gold-trimmed digital showroom under the eye of Horus.",
    story: "House of HOR is an Egyptian luxury car brand. The site pairs deep green and gold with the Horus falcon mark — a showroom that feels like a private salon, not a listings page.",
    table: [{ label: "TYPE", value: "Web design" }, { label: "PLACE", value: "Egypt" }, { label: "YEAR", value: "2025" }, { label: "ROLE", value: "Design & build" }],
    gallery: [
      { src: "/portfolio/hor-drive.jpg", alt: "Showroom hero with a book-a-drive action above the car grille" },
      { src: "/portfolio/hor-sedan.jpg", alt: "Headlights of a sedan on a green city street" },
      { src: "/portfolio/hor-maybach.jpg", alt: "Maybach S 680 model overview and specifications in the mobile showroom" },
      { src: "/portfolio/hor-gallery.jpg", alt: "G 63 headlamp close-up and row of selectable detail views" },
    ],
  },
  {
    slug: "lucir", title: "LUCÍR", category: "FASHION WEB DESIGN", place: "Cairo", year: "2025", role: "Design & build",
    cover: "/portfolio/lucir-runway.jpg", preview: "/portfolio/lucir-nocturne.jpg", poster: "/portfolio/lucir-stories.jpg", filmSeconds: 126.458333, coverMode: "contain", video: portfolioAssets.lucir.process, videoLabel: "BUILD PROCESS", portraitVideo: true,
    chapters: [[0, "Build"], [8, "Cover"], [31, "Stories"], [48, "Navigation"], [68, "Full Drop"], [80, "Heroines"], [91, "Arabic"], [110, "Collection"]],
    statement: "An editorial fashion house online: six looks, two languages, one cover-story rhythm.",
    story: 'lucír is a Cairo fashion label. The site is built like a magazine — Cover, Collection, Campaign, Archive — presenting the SS26 collection "The Heroines" in Arabic and English with editorial typography and full-bleed imagery.',
    table: [{ label: "TYPE", value: "Fashion web design" }, { label: "PLACE", value: "Cairo" }, { label: "YEAR", value: "2025" }, { label: "ROLE", value: "Design & build" }],
    gallery: [
      { src: "/portfolio/lucir-stories.jpg", alt: "Stories editorial page with a silver jacket on a night street" },
      { src: "/portfolio/lucir-collection.jpg", alt: "The Full Drop collection page with the first two looks" },
      { src: "/portfolio/lucir-sentinel.jpg", alt: "Monochrome campaign detail with a patterned coat" },
      { src: "/portfolio/lucir-accessories.jpg", alt: "Arabic collection detail showing a bag and jacket" },
      { src: "/portfolio/lucir-looks.jpg", alt: "Two looks in the Arabic edition of the collection" },
    ],
  },
  {
    slug: "ink-posters", title: "INK & POSTERS", category: "ILLUSTRATION", place: "", year: "Ongoing", role: "Artist",
    cover: "/portfolio/05-illustration-portrait-red.jpg",
    statement: "Ten ink pieces, one hand: faces, hands and feelings drawn raw, signed the same way every time.",
    story: 'A personal series in ink — expressive faces, reaching hands, poster type that shouts ("CATCH FEELINGS, GET HIGH", "LET ME GO!", "WHY IS EVERYONE STARING?", "SACRIFICE"). The illustration line is the raw hand behind the polished interfaces.',
    table: [{ label: "TYPE", value: "Illustration & posters" }, { label: "YEAR", value: "Ongoing" }, { label: "ROLE", value: "Artist" }],
    gallery: portfolioAssets.ink.map((src, index) => ({ src, alt: ["Hands reaching toward an expressive ink face", "Girl surrounded by ink doodles", "Catch feelings, get high ink illustration", "Red ink portrait", "Face and roses ink illustration", "Heart held in a hand", "Black and white expressive face", "Let me go poster", "Why is everyone staring poster", "Sacrifice poster"][index] })),
  },
  {
    slug: "ui-ux-lab", title: "UI/UX LAB", category: "INTERFACE DESIGN", place: "Egypt", year: "2025", role: "UI/UX design", status: "HOUSE OF HOR / INTERFACE STUDIES",
    cover: "/portfolio/lab-filters.jpg", poster: "/portfolio/lab-catalogue.jpg", video: "/portfolio/lab-interactions.mp4", filmSeconds: 12.75, videoLabel: "SHOWROOM EXCERPTS", portraitVideo: true,
    statement: "UI/UX studies from HOUSE OF HOR. How do you compare cars, explore a payment and ask a question on one small screen?",
    story: "These are details from my mobile showroom, not a separate client brief. Filters sit above the comparison cards. The calculator puts the monthly estimate beside the selected term. When a visitor has a question, the concierge opens over the showroom.",
    table: [{ label: "SOURCE", value: "HOUSE OF HOR walkthrough" }, { label: "YEAR", value: "2025" }, { label: "FOCUS", value: "Mobile interaction design" }],
    gallery: [
      { src: "/portfolio/lab-filters.jpg", alt: "Search filters above the first two car cards in the HOUSE OF HOR showroom" },
      { src: "/portfolio/lab-catalogue.jpg", alt: "Four vehicles compared in a two-column mobile catalogue" },
      { src: "/portfolio/lab-calculator.jpg", alt: "Financing controls, term selector and monthly estimate in Egyptian pounds" },
      { src: "/portfolio/lab-concierge.jpg", alt: "House Concierge conversation with an opening enquiry and reply" },
    ],
  },
  {
    slug: "ai-creation", title: "AI CREATION", category: "AI ART DIRECTION", place: "Cairo, Egypt", year: "2026", role: "AI creator & art direction",
    cover: "/portfolio/03-ai-fashion-pyramids.jpg", status: "VIREX / PYRAMIDS CAMPAIGN",
    statement: "AI-directed fashion, grounded in a real collection: VIREX 2026 at the pyramids.",
    story: "The pyramids image is an AI-directed campaign visual for the VIREX 2026 collection, not a location photograph. The gallery pairs that one confirmed AI-created image with two supplied photographs of the VIREX collection: the printed shirt and the Cairo café mural. Those contextual photographs show physical campaign assets and are not AI-generated. Additional AI projects will be added when the owner supplies the work.",
    table: [{ label: "TYPE", value: "AI-directed fashion campaign" }, { label: "BRAND", value: "VIREX" }, { label: "YEAR", value: "2026" }, { label: "ROLE", value: "AI creator & art direction" }, { label: "MEDIUM", value: "01 AI-created image; 02 physical campaign photographs" }, { label: "ARCHIVE", value: "01 confirmed AI campaign image" }],
    gallery: [
      { src: "/portfolio/03-ai-fashion-pyramids.jpg", alt: "AI-directed VIREX 2026 fashion campaign image with both models and the pyramids visible", caption: "AI-CREATED VIREX CAMPAIGN IMAGE / 2026. NOT A LOCATION PHOTOGRAPH." },
      { src: "/portfolio/09-virex-tshirt-flatlay.jpg", alt: "Photographed VIREX 2026 collection shirt with Egyptian Arabic street calligraphy", caption: "PHYSICAL COLLECTION ASSET / PHOTOGRAPHED SHIRT. NOT AI-GENERATED." },
      { src: "/portfolio/10-virex-cafe-wall.jpg", alt: "Photographed VIREX collection calligraphy mural in a Cairo café", caption: "PHYSICAL CAMPAIGN CONTEXT / PHOTOGRAPHED CAIRO CAFÉ MURAL. NOT AI-GENERATED." },
    ],
  },
];

export function getProject(slug: string) { return projects.find(project => project.slug === slug); }
