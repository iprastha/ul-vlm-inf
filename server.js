// Minimal local server: serves public/ and proxies /api/predict to Ultralytics (keeps API key server-side).
const http = require("http");
const fs = require("fs");
const path = require("path");

// Load .env without dependencies
for (const line of fs.readFileSync(path.join(__dirname, ".env"), "utf8").split("\n")) {
  const m = line.match(/^\s*([\w]+)\s*=\s*(.*?)\s*$/);
  if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/,"").replace(/["']$/,"");
}
const API_KEY = process.env.UL_API_KEY;
const URL_ = "https://api.ultralytics.com/v1/predict";
const auth = { Authorization: `Bearer ${API_KEY}` };
async function balanceCents() {
  try {
    const r = await fetch("https://api.ultralytics.com/v1/account/summary", { headers: auth });
    const j = await r.json();
    return typeof j.creditsCents === "number" ? j.creditsCents : null;
  } catch { return null; }
}
const PORT = process.env.PORT || 3000;

http.createServer(async (req, res) => {
  if (req.method === "POST" && req.url === "/api/predict") {
    try {
      const chunks = [];
      for await (const c of req) chunks.push(c);
      const { image, classes } = JSON.parse(Buffer.concat(chunks).toString());
      const form = new FormData();
      form.append("model", "vlm-2b");
      for (const c of classes) form.append("classes", c);
      form.append("file", new Blob([Buffer.from(image, "base64")], { type: "image/jpeg" }), "image.jpg");
      const before = await balanceCents();
      const r = await fetch(URL_, { method: "POST", headers: auth, body: form });
      const text = await r.text();
      const after = await balanceCents();
      let result; try { result = JSON.parse(text); } catch { result = { raw: text }; }
      res.writeHead(r.status, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ result, billing: { beforeCents: before, afterCents: after } }));
    } catch (e) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(e) }));
    }
    return;
  }
  const file = path.join(__dirname, "public", req.url === "/" ? "index.html" : path.normalize(req.url).replace(/^(\.\.[\/\\])+/, ""));
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end("Not found"); }
    res.writeHead(200, { "Content-Type": file.endsWith(".html") ? "text/html" : "application/octet-stream" });
    res.end(data);
  });
}).listen(PORT, "127.0.0.1", () => console.log(`http://localhost:${PORT}`));
