import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, resolve } from "node:path";
const prefix = process.env.BASE_PATH || "";
createServer(async (req, res) => {
  const pathname = new URL(req.url, "http://localhost").pathname;
  if (!pathname.startsWith(prefix + "/")) return res.writeHead(404).end();
  const url = pathname.slice(prefix.length);
  const file = resolve(
    "out",
    "." + url + (url.endsWith("/") ? "index.html" : ""),
  );
  try {
    if (!file.startsWith(resolve("out") + "/")) throw Error();
    const data = await readFile(file);
    res.setHeader(
      "Content-Type",
      {
        ".js": "application/javascript",
        ".html": "text/html; charset=utf-8",
        ".css": "text/css",
        ".woff2": "font/woff2",
        ".txt": "text/plain",
      }[extname(file)] || "application/octet-stream",
    );
    res.end(data);
  } catch {
    res.writeHead(404);
    res.end();
  }
}).listen(Number(process.env.PORT || 8767), "127.0.0.1");
