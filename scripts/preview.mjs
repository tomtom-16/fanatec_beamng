import { readFileSync, writeFileSync } from "node:fs"
import { buttonFileStem, buttons, displayInscription, iconCatalog } from "../src/button-mapping.js"
import { wheelHubName } from "../src/wheel-language.js"

const escapeHtml = value => value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;")
const rows = Object.entries(buttons).map(([id, { inscription, label }]) => {
  const name = buttonFileStem(id)
  const svg = new URL(`../src/icons/${name}.svg`, import.meta.url)
  readFileSync(svg)
  const image = `<img src="../src/icons/${name}.svg" alt="" width="24" height="24">`
  return `          <tr><th scope="row"><code>${name}</code></th><td data-en="${escapeHtml(displayInscription(inscription, "en"))}">${escapeHtml(inscription)}</td><td><kbd>${escapeHtml(label)}</kbd></td><td class="light">${image}</td><td class="dark">${image}</td></tr>`
}).join("\n")

for (const icon of Object.keys(iconCatalog)) readFileSync(new URL(`../src/icons/${icon}.svg`, import.meta.url))
// Les URL de données permettent l’ouverture directe depuis file://.
const imports = {}
function embed(url) {
  const name = `wheel-hub/${url.pathname.split("/").at(-1)}`
  if (Object.hasOwn(imports, name)) return name
  const source = readFileSync(url, "utf8").replaceAll("\r\n", "\n").replace(/from "(\.{1,2}\/[^"]+)"/g, (_, path) =>
    `from "${embed(new URL(path, url))}"`)
  imports[name] = `data:text/javascript;base64,${Buffer.from(source).toString("base64")}`
  return name
}
const entryModule = embed(new URL("../preview/wheel-hub.js", import.meta.url))

const html = `<!doctype html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title data-en="${wheelHubName} · Offline preview">${wheelHubName} · Aperçu hors jeu</title>
  <style>
    * { box-sizing: border-box; }
    body { margin: 0; background: #f1f3f5; color: #20242b; font: 1rem/1.5 system-ui, sans-serif; }
    main { max-width: 62rem; margin: 3.5rem auto; padding: 0 1.25rem; }
    #wheel-hub { border-radius: .75rem; }
    details { margin-top: 1.25rem; }
    summary { cursor: pointer; font-weight: 650; }
    h1 { margin: 0; font-size: clamp(1.65rem, 5vw, 2.6rem); line-height: 1.15; letter-spacing: -.04em; }
    p { margin: .7rem 0 1.5rem; color: #535a64; }
    .scroll { overflow: auto; border: 1px solid #c5cbd4; border-radius: .75rem; background: #fff; }
    table { width: 100%; border-collapse: collapse; text-align: left; }
    th, td { padding: .55rem .9rem; border-bottom: 1px solid #d9dde3; }
    thead { background: #e9ecf0; font-size: .875rem; }
    tbody th { font-weight: 400; }
    tr:last-child > * { border-bottom: 0; }
    code { font-size: .9rem; white-space: nowrap; }
    td:nth-child(n+3), th:nth-child(n+3) { text-align: center; }
    .light { background: #fff; color: #20242b; }
    .dark { background: #242932; color: #f8fafc; border-color: #4b5361; }
    td img { display: inline-block; vertical-align: middle; }
    .dark img { filter: invert(1); }
    kbd { display: inline-block; min-width: 2.65rem; padding: .12rem .35rem; border: 1px solid currentColor; border-radius: .3rem; font: 650 .875rem/1.2 system-ui, sans-serif; white-space: nowrap; }
    td:nth-child(3) kbd { border-color: transparent; }
    @media (max-width: 40rem) { main { margin: 1.75rem auto; } th, td { padding-inline: .55rem; } }
  </style>
  <script type="importmap">${JSON.stringify({ imports })}</script>
</head>
<body>
  <main>
    <div id="wheel-hub"></div>
    <noscript>Active JavaScript pour ouvrir l’aperçu interactif.</noscript>
    <details>
    <summary id="catalogue-heading" data-en="Fanatec P1 V2 catalog on light and dark backgrounds">Catalogue Fanatec P1 V2 sur fonds clair et sombre</summary>
    <p id="mode" data-en="SVG icons and fallback labels.">Pictogrammes SVG et libellés de secours.</p>
    <div class="scroll" role="region" aria-labelledby="catalogue-heading" tabindex="0">
      <table aria-describedby="mode">
        <thead>
          <tr><th scope="col" data-en="BeamNG identifier">Identifiant BeamNG</th><th scope="col" data-en="Physical marking">Inscription physique</th><th scope="col" data-en="Label">Libellé</th><th scope="col" data-en="Light background">Fond clair</th><th scope="col" data-en="Dark background">Fond sombre</th></tr>
        </thead>
        <tbody>
${rows}
        </tbody>
      </table>
    </div>
    </details>
  </main>
  <script type="module">import "${entryModule}"</script>
</body>
</html>
`

const output = new URL("../preview/index.html", import.meta.url)
if (process.argv.includes("--check")) {
  if (readFileSync(output, "utf8").replaceAll("\r\n", "\n") !== html) {
    console.error("L’aperçu est à régénérer avec npm run preview.")
    process.exitCode = 1
  }
} else {
  writeFileSync(output, html)
}
