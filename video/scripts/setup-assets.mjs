// Fetches the existing product film (used for the Dashboard, Contacts,
// Campaigns, Inbox, Automations and Analytics scenes) into public/film.mp4.
// It lives on the feat/landing-film branch until that branch is merged.
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const dest = path.join(root, "public/film.mp4");
const inTree = path.join(root, "../public/film/squalto-film-1080p.mp4");
if (fs.existsSync(dest)) {
  console.log("film.mp4 already present");
} else if (fs.existsSync(inTree)) {
  fs.copyFileSync(inTree, dest);
  console.log("copied film from public/film");
} else {
  for (const ref of ["origin/main", "main", "origin/feat/landing-film", "feat/landing-film"]) {
    try {
      const buf = execSync(`git show ${ref}:public/film/squalto-film-1080p.mp4`, { cwd: root, maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] });
      fs.writeFileSync(dest, buf);
      console.log(`fetched film from ${ref}`);
      break;
    } catch {}
  }
}
if (!fs.existsSync(dest)) throw new Error("Could not find the product film");
