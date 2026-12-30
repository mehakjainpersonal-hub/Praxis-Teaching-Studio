import * as esbuild from "esbuild";
import fs from "node:fs";
const logo = encodeURIComponent((await import("node:fs")).readFileSync("logo.ts", "utf8").match(/<svg.*<\/svg>/)[0]);
const out = await esbuild.build({ entryPoints: ["app.ts"], bundle: true, write: false, format: "iife", minify: true, nodePaths: ["node_modules"] });
const css = `:root{--ink:#1e1e1e;--soft:#5f5b57;--line:#d9d5cf;--bg:#fff;--paper:#f6f4f0;--accent:#8c1d2f;--tint:#f8eeee;--serif:"Libre Caslon Text","Iowan Old Style","Palatino Linotype",Palatino,Georgia,serif}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 "Helvetica Neue",Helvetica,Arial,sans-serif;border-top:6px solid var(--accent)}
main{max-width:1080px;margin:0 auto;padding:20px 16px 60px}h1,h2,h3{font-family:var(--serif);font-weight:400;line-height:1.2;margin:.4em 0}h1{margin:0;font-size:26px}p{margin:.4em 0}
header{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap}.soft{color:var(--soft)}.small{font-size:13px}.block{display:block}
.row{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:8px 0}nav{display:flex;gap:6px;flex-wrap:wrap;margin:12px 0}
button{font:inherit;font-weight:600;border:1px solid var(--accent);background:var(--accent);color:#fff;border-radius:0;padding:10px 18px;cursor:pointer}button:hover:not(:disabled){filter:brightness(1.15)}:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button.ghost{background:transparent;color:var(--accent)}button.link{background:none;border:0;color:var(--accent);padding:2px 4px}button.small{font-size:13px;padding:5px 10px}button:disabled{opacity:.45;cursor:default}
.card{display:block;background:var(--paper);border:1px solid var(--line);border-radius:0;padding:16px;margin:10px 0}.tint{background:var(--tint);border-color:var(--accent)}
.field{margin:0 0 12px}label{font-weight:600;font-size:14px}input:not([type]),input[type=number],input[type=password],textarea,select{display:block;width:100%;font:inherit;border:1px solid var(--line);border-radius:0;padding:8px 10px;margin-top:4px;background:#fff;color:inherit}
.option{display:flex;gap:10px;font-weight:400;margin:8px 0}.three{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:10px}.three>*{margin:0}
.pick{cursor:pointer;font-weight:400}.pick.on{border:2px solid var(--accent);background:var(--tint)}.pick input{margin-right:8px}
.split{display:grid;grid-template-columns:minmax(0,2fr) minmax(0,3fr);gap:14px;align-items:start}.chat{position:sticky;top:10px;max-height:90vh;overflow:auto}
.bubble{padding:8px 12px;border-radius:0;background:var(--bg)}.bubble.you{background:var(--tint);margin-left:24px}
.warn,.error,.busy,.ok{border-radius:0;padding:10px 14px;margin:8px 0}.warn{background:#fff3d6}.warn ul{margin:0;padding-left:18px}.error{background:#fde4e1}.busy,.ok{background:var(--tint)}.tailored{font-weight:600}
fieldset{border:1px solid var(--line)}legend{font-weight:600}.quote{border-left:3px solid var(--line);padding:2px 0 2px 10px;margin:10px 0}.quote select{width:auto;font-size:13px}
.bar{display:flex;align-items:center;gap:8px;margin:4px 0}.bar span:first-child{width:110px;font-size:14px}.bar i{height:12px;background:var(--accent);border-radius:0;min-width:2px}
header{border-bottom:1px solid var(--line);padding-bottom:10px;margin-bottom:12px;align-items:center}.between{justify-content:space-between}
.narrow{max-width:420px;margin:24px auto}input[type=email],input[type=text]{display:block;width:100%;font:inherit;border:1px solid var(--line);border-radius:0;padding:8px 10px;margin-top:4px;background:#fff;color:inherit}
.line{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center}
button.brand{display:flex;gap:14px;align-items:center;text-align:left;background:none;border:0;padding:0;color:inherit;font:inherit;font-weight:400}button.brand img{width:52px;height:52px;flex:none}button.brand span span{display:block;font-size:14px}
.hero{padding:clamp(40px,8vw,104px) 0 clamp(36px,6vw,72px)}.hero h2{max-width:24ch;font-size:clamp(36px,6vw,62px);line-height:1.08;margin:8px 0 20px}.hero em{font-style:italic;color:var(--accent);display:block}
.lede{font:20px/1.55 var(--serif);color:var(--soft);max-width:34em}.hero .row{margin-top:28px;gap:14px}
.eyebrow{text-transform:uppercase;letter-spacing:.14em;font-size:12px;font-weight:700;color:var(--accent);margin:0 0 14px}
.statement{background:var(--ink);color:#fff;padding:clamp(34px,6vw,64px) clamp(22px,5vw,56px);border-left:10px solid var(--accent)}.statement h2{font-size:clamp(28px,4.4vw,44px);max-width:26ch;margin:0 0 12px}.statement p{font:italic 19px/1.5 var(--serif);opacity:.85}
section+section{margin-top:56px}
.columns{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:32px}.entry{border-top:1px solid var(--ink);padding-top:14px}.numeral{font:italic 20px var(--serif);color:var(--accent)}
.method{list-style:none;padding:0;margin:0;border-top:1px solid var(--line);counter-reset:m}.method li{counter-increment:m;display:grid;grid-template-columns:64px 180px 1fr;align-items:baseline;gap:8px;padding:18px 0;border-bottom:1px solid var(--line)}
.method li::before{content:"0" counter(m);font:28px var(--serif);color:var(--accent)}.method h3,.method p{margin:0}
footer{margin-top:56px;padding-top:16px;border-top:3px solid var(--accent);font-size:13px;color:var(--soft)}
@media(max-width:760px){.method li{grid-template-columns:48px 1fr}.method p{grid-column:2}.split{grid-template-columns:1fr}.chat{position:static;max-height:none}}`;
const js = out.outputFiles[0].text.replace(/<\/script/gi, "<\\/script");
fs.mkdirSync("public", { recursive: true });
fs.writeFileSync("public/index.html", `<!DOCTYPE html><html lang="en-GB"><head><meta charset="utf-8"><title>Praxis Teaching Studio</title><link rel="icon" href="data:image/svg+xml,${logo}"><meta name="claude:search" content="A working prototype that helps a teacher design a session or course through follow-up questions, three contrasting shapes and a conversation, with a learning principle and a check for each part."><meta name="viewport" content="width=device-width, initial-scale=1"><style>${css}</style></head><body><div id="root"></div><script>${js}</script></body></html>`);
fs.copyFileSync("public/index.html", "index.html");
console.log(fs.statSync("index.html").size);
