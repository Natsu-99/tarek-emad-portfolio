// Real source assets from the owner's content pack. Paths preserve original filenames.
// No media is fetched by the poster; later case studies consume this manifest.
export const portfolioAssets = {
  virex: {
    cover: "/portfolio/10-virex-cafe-wall.jpg",
    film: "/portfolio/08-virex-street-video.mp4",
    gallery: ["/portfolio/09-virex-tshirt-flatlay.jpg", "/portfolio/03-ai-fashion-pyramids.jpg"],
  },
  purrfy: { identity: "/portfolio/06-purrfy-brand-identity.jpg" },
  houseOfHor: { logo: "/portfolio/14-hor-logo.jpg", film: "/portfolio/11-hor-website-walkthrough-web.mp4?v=fbc71cfb" },
  lucir: { logo: "/portfolio/13-lucir-logo.jpg", process: "/portfolio/12-lucir-website-build-web.mp4" },
  ink: [
    "/portfolio/01-illustration-hands-face.jpg", "/portfolio/02-illustration-girl-doodles.jpg",
    "/portfolio/04-illustration-catch-feelings.jpg", "/portfolio/05-illustration-portrait-red.jpg",
    "/portfolio/15-illustration-roses-face.jpg", "/portfolio/16-illustration-heart-hand.jpg",
    "/portfolio/17-illustration-bw-face.jpg", "/portfolio/18-poster-let-me-go.jpg",
    "/portfolio/19-poster-why-staring.jpg", "/portfolio/20-poster-sacrifice.jpg",
  ],
  about: { portrait: "/portfolio/21-headshot-orange.jpg", process: "/portfolio/07-bts-coding-setup.jpg" },
} as const;
