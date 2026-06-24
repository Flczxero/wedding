import { access, readFile } from "node:fs/promises";
import path from "node:path";

const requiredFiles = [
  "index.html",
  "styles.css",
  "script.js",
  "assets/logo.png",
  "assets/gallery/gallery.json",
  "netlify/functions/wishes.mjs",
];

const missing = [];

for (const file of requiredFiles) {
  try {
    await access(path.resolve(file));
  } catch {
    missing.push(file);
  }
}

if (missing.length) {
  console.error(`Missing deploy files:\n${missing.map((file) => `- ${file}`).join("\n")}`);
  process.exit(1);
}

const gallery = JSON.parse(await readFile(path.resolve("assets/gallery/gallery.json"), "utf8"));
const missingGalleryFiles = [];

for (const photo of gallery) {
  try {
    await access(path.resolve("assets/gallery", photo));
  } catch {
    missingGalleryFiles.push(photo);
  }
}

if (missingGalleryFiles.length) {
  console.error(`Missing gallery files:\n${missingGalleryFiles.map((file) => `- ${file}`).join("\n")}`);
  process.exit(1);
}

const thaiWish = JSON.parse(JSON.stringify({ name: "คุณแม่", wish: "ขอให้มีความสุขมากๆ นะ" }));
if (thaiWish.name !== "คุณแม่" || !thaiWish.wish.includes("ความสุข")) {
  console.error("Thai wish serialization check failed.");
  process.exit(1);
}

console.log("Deploy assets verified.");
