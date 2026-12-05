const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..");
const sourceDir = path.join(__dirname, "study-book-out");
const targetDir = path.join(root, "public", "study-books");
fs.mkdirSync(targetDir, { recursive: true });

let published = 0;
for (const name of fs.readdirSync(sourceDir)) {
  if (!name.endsWith(".json")) continue;
  const payload = JSON.parse(fs.readFileSync(path.join(sourceDir, name), "utf8"));
  if (!payload?.data) continue;
  fs.writeFileSync(path.join(targetDir, name), JSON.stringify(payload.data));
  published += 1;
}
console.log(`Published ${published} chapter books to public/study-books`);
