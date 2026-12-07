import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";

const ROOT = join(process.cwd(), "out");
const PORT = Number(process.env.PORT || 8080);
const HOST = process.env.HOST || "0.0.0.0";

const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
  ".txt": "text/plain; charset=utf-8",
  ".xml": "application/xml; charset=utf-8",
  ".map": "application/json; charset=utf-8",
};

async function resolve(pathname) {
  let rel = decodeURIComponent(pathname.split("?")[0]).replace(/\\/g, "/");
  if (rel.endsWith("/")) rel += "index.html";
  const abs = normalize(join(ROOT, rel));
  if (!abs.startsWith(ROOT + sep) && abs !== ROOT) return null;
  try {
    const info = await stat(abs);
    if (info.isDirectory()) return resolve(rel.replace(/\/?$/, "/"));
    if (info.isFile()) return abs;
  } catch {}
  return null;
}

const server = createServer(async (req, res) => {
  const url = new URL(req.url || "/", "http://localhost");
  let file = await resolve(url.pathname);

  if (!file) {
    try {
      const body = await readFile(join(ROOT, "404.html"));
      res.writeHead(404, { "content-type": "text/html; charset=utf-8" });
      res.end(body);
    } catch {
      res.writeHead(404, { "content-type": "text/plain; charset=utf-8" });
      res.end("404");
    }
    return;
  }

  try {
    const body = await readFile(file);
    res.writeHead(200, {
      "content-type": MIME[extname(file).toLowerCase()] || "application/octet-stream",
      "cache-control": extname(file) === ".html" ? "no-cache" : "public, max-age=31536000, immutable",
    });
    res.end(body);
  } catch {
    res.writeHead(500, { "content-type": "text/plain; charset=utf-8" });
    res.end("500");
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Site em http://localhost:${PORT}`);
});
