import { networkInterfaces } from "node:os";

// This Mac's own network addresses (e.g. 192.168.1.20), so a phone on the same
// Wi-Fi can open the dev server. Only affects `npm run dev`.
const localAddresses = Object.values(networkInterfaces())
  .flat()
  .filter((net) => net.family === "IPv4" && !net.internal)
  .map((net) => net.address);

/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: localAddresses,
  // Allow <Image> to load posters from TMDB's image server
  images: {
    remotePatterns: [new URL("https://image.tmdb.org/t/p/**")],
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  experimental: {
    agentUpgrade: "security",
  },
};

export default nextConfig;