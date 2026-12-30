// Runs the hosted version on your own computer: node server.mjs
import http from "node:http";
import fs from "node:fs";
http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  const name = url.pathname.match(/^\/api\/([a-z]+)$/)?.[1];
  if (!name) { res.setHeader("Content-Type", "text/html; charset=utf-8"); return res.end(fs.readFileSync(new URL("./public/index.html", import.meta.url))); }
  const chunks = []; for await (const c of req) chunks.push(c);
  const handler = (await import(`./api/${name}.js`).catch(() => ({})))[req.method];
  if (!handler) { res.statusCode = 404; return res.end("{}"); }
  const out = await handler(new Request(url, { method: req.method, headers: req.headers, body: chunks.length ? Buffer.concat(chunks) : undefined }));
  res.statusCode = out.status; res.setHeader("Content-Type", "application/json"); res.end(await out.text());
}).listen(process.env.PORT || 3000, () => console.log("http://localhost:" + (process.env.PORT || 3000)));
