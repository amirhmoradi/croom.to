import { execFileSync } from "node:child_process";

// The build's id names the folder of its scripts and styles (_next/static/<id>).
// Next draws a random one by default, so two builds of the same source would
// differ in every page. The published export is committed (see README, "How it
// is deployed"), so the id is the hash of this folder's committed content: the
// same source gives the same files, and a rebuild that changes nothing commits
// nothing. Outside a git checkout, Next's own random id is used.
function sourceId() {
  try {
    return execFileSync("git", ["rev-parse", "HEAD:site"], { encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim().slice(0, 16) || null;
  } catch {
    return null;
  }
}

/** @type {import('next').NextConfig} */
const nextConfig = {
  // A static export: no server to deploy. GitHub Pages serves the files.
  output: "export",
  generateBuildId: async () => sourceId(),
  images: { unoptimized: true },
  // `next dev` only serves its scripts to localhost. To open the dev server
  // from another machine: DEV_ORIGINS=192.168.1.20 bun run dev.
  allowedDevOrigins: process.env.DEV_ORIGINS?.split(",").filter(Boolean) ?? [],
};

export default nextConfig;
