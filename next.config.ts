import type { NextConfig } from "next";
const config: NextConfig = {
  poweredByHeader: false, devIndicators: false, turbopack: { root: process.cwd() },
  // Git-based builds omit the films and review footage. The original public
  // host serves those files directly, including video range requests.
  async headers() {
    return [{ source: "/portfolio/:name.jpg", headers: [
      { key: "Cache-Control", value: "public, max-age=86400, stale-while-revalidate=604800" },
    ] }];
  },
  async rewrites() {
    const media = "https://tarek-emad-portfolio.vercel.app";
    if (process.env.VERCEL) return [];
    return [
      { source: "/portfolio/:name.mp4", destination: media + "/portfolio/:name.mp4" },
      { source: "/round7-review/:path*", destination: media + "/round7-review/:path*" },
    ];
  },
};
export default config;
