export const buttons = Object.freeze({
  "0": { inscription: "Moins", label: "−" },
  "1": { inscription: "Œil", label: "VUE" },
  "2": { inscription: "Point d’exclamation", label: "!" },
  "3": { inscription: "Plus", label: "+" },
  "4": { inscription: "Palette droite", label: "PAL+" },
  "5": { inscription: "Palette gauche", label: "PAL−" },
  "6": { inscription: "Flèche bas", label: "↓" },
  "7": { inscription: "Bouton 1", label: "1" },
  "8": { inscription: "Bouton 4", label: "4" },
  "9": { inscription: "Bouton 3", label: "3" },
  "10": { inscription: "Flèche haut", label: "↑" },
  "11": { inscription: "Bouton 2", label: "2" },
  "21": { inscription: "Compteur de vitesse", label: "VIT" },
  "24": { inscription: "Clic du joystick", label: "CLIC" },
  "26": { inscription: "Reset", label: "RAZ" },
  "27": { inscription: "Clé plate (réglages Fanatec)", label: "CLÉ" },
  rpov: { inscription: "Joystick droit", label: "J→" },
  lpov: { inscription: "Joystick gauche", label: "J←" },
  dpov: { inscription: "Joystick bas", label: "J↓" },
  upov: { inscription: "Joystick haut", label: "J↑" },
})

// Positions schématiques en pourcentage, de face, d’après le guide Fanatec.
const p1Layout = {
  "5": [16, 29, "paddle"], "4": [84, 29, "paddle"],
  "11": [20, 42], "8": [33, 42], "21": [42, 48], "27": [42, 61],
  "7": [20, 67], "9": [33, 67],
  upov: [26.5, 47.5], lpov: [20, 55], "24": [26.5, 55], rpov: [33, 55], dpov: [26.5, 62.5],
  "10": [59, 48], "6": [59, 61],
  "3": [70, 42], "0": [70, 67], "26": [76.5, 55], "2": [83, 42], "1": [83, 67],
}

export function buttonFileStem(id) {
  return /^\d+$/.test(id) ? `button${id}` : id
}

export function buttonId(control) {
  if (typeof control !== "string" && typeof control !== "number") return undefined
  const id = String(control).trim().toLowerCase().replace(/^button(?=\d+$)/, "").replace(/^0+(?=\d)/, "")
  if (/^(\d+|[rlud]pov)$/.test(id)) return id
}

const directions = {
  upov: ["Croix haut", "↑", "upov"], lpov: ["Croix gauche", "←", "lpov"],
  rpov: ["Croix droite", "→", "rpov"], dpov: ["Croix bas", "↓", "dpov"],
}
const paddles = {
  "shift-down": ["Palette gauche", "PAL−", "button5"],
  "shift-up": ["Palette droite", "PAL+", "button4"],
}
const letters = { x: ["X"], y: ["Y"], b: ["B"], a: ["A"] }

const mozaPc = {
  n: ["N"], wip: ["WIP"], fl: ["FL"], pl: ["PL"], box: ["BOX"], p: ["P"], cam: ["CAM"],
  ...letters, r: ["R"], radio: ["RADIO"], s1: ["S1"], s2: ["S2"],
  start: ["START"], home: ["HOME"], menu: ["MENU"], ...directions, ...paddles,
}
const mozaEsx = {
  lt: ["LT"], lb: ["LB"], rt: ["RT"], rb: ["RB"], ...letters,
  n: ["N"], p: ["P"], home: ["HOME"],
  lsb: ["LSB"], rsb: ["RSB"], radio: ["RADIO"], xbox: ["Xbox", "XBOX", "pack-xbox"],
  view: ["Affichage", "VIEW", "pack-view"], menu: ["MENU"], share: ["Partager", "SHARE", "pack-share"],
  s1: ["S1"], s2: ["S2"], ...directions, ...paddles,
}
const cslGt3 = {
  n: ["N"], p: ["P"], ...letters, view: ["Affichage", "VIEW", "pack-view"], menu: ["MENU"],
  guide: ["Guide", "GUIDE", "pack-xbox"], ...directions,
  "funky-click": ["Clic du FunkySwitch", "CLIC", "button24"],
  "funky-minus": ["Rotation du FunkySwitch à gauche", "J−", "pack-encoder-left"],
  "funky-plus": ["Rotation du FunkySwitch à droite", "J+", "pack-encoder-right"],
  "toggle-left-up": ["Bascule gauche vers le haut", "G↑", "pack-left-up"],
  "toggle-left-down": ["Bascule gauche vers le bas", "G↓", "pack-left-down"],
  "toggle-right-up": ["Bascule droite vers le haut", "D↑", "pack-right-up"],
  "toggle-right-down": ["Bascule droite vers le bas", "D↓", "pack-right-down"],
  "rotary-left": ["Sélecteur rotatif gauche", "ROT G", "pack-rotary-left"],
  "rotary-right": ["Sélecteur rotatif droit", "ROT D", "pack-rotary-right"],
  tuning: ["Menu de réglages Fanatec", "CLÉ", "button27"], ...paddles,
}

// Les positions utilisent les noms physiques, indépendamment de la numérotation PC.
const cslGt3Layout = {
  view: [22, 23], n: [28, 29], y: [30, 45], x: [30, 58],
  menu: [78, 23], p: [72, 29], b: [70, 45], a: [70, 58], guide: [73, 82],
  "toggle-left-up": [35, 29], "toggle-left-down": [35, 39],
  "toggle-right-up": [65, 29], "toggle-right-down": [65, 39],
  "rotary-left": [42, 37], "rotary-right": [58, 37], tuning: [45, 54],
  upov: [25, 72], lpov: [18.5, 83], "funky-click": [25, 83], rpov: [31.5, 83], dpov: [25, 94],
  "funky-minus": [18.5, 94], "funky-plus": [31.5, 94],
  "shift-down": [13, 36, "paddle"], "shift-up": [87, 36, "paddle"],
}
const mozaLayout = {
  "shift-down": [23, 38, "paddle"], "shift-up": [77, 38, "paddle"],
  upov: [31, 48], lpov: [25, 55], rpov: [37, 55], dpov: [31, 62],
  y: [69, 48], x: [63, 55], b: [75, 55], a: [69, 62],
  radio: [36, 73], home: [50, 77],
}
const mozaPcLayout = {
  ...mozaLayout,
  n: [28, 42], wip: [34, 39], fl: [40, 45], pl: [60, 45], box: [66, 39], p: [72, 42],
  cam: [28, 66], r: [72, 66], s1: [46, 70], s2: [54, 70], start: [64, 73], menu: [50, 84],
}
const mozaEsxLayout = {
  // LB et RB désignent les palettes en mode Xbox.
  ...mozaLayout,
  s1: [28, 42], lt: [34, 39], n: [40, 45], p: [60, 45], rt: [66, 39], s2: [72, 42],
  lsb: [28, 66], rsb: [72, 66], view: [46, 70], menu: [54, 70], xbox: [64, 73], share: [50, 84],
}

function mappedPack(name, entries, pcNumbers, shape, layout) {
  const buttons = {}
  const aliases = {}
  for (const [key, [inscription, label = inscription, icon = `pack-${key}`]] of Object.entries(entries)) {
    const number = pcNumbers[key]
    const id = number === undefined ? (buttonId(key) ? `physical-${key}` : key) : String(number - 1)
    buttons[id] = { inscription, label, icon }
    if (id !== key) aliases[key] = id
  }
  const points = Object.fromEntries(Object.entries(layout).map(([key, point]) => [aliases[key] ?? key, point]))
  return { name, buttons, aliases, diagram: { shape, points } }
}

// Numéros PC des constructeurs. BeamNG indexe les boutons à partir de zéro.
const mozaCommonNumbers = { a: 1, b: 2, y: 3, x: 4, "shift-down": 13, "shift-up": 14, radio: 23, home: 25 }
const mozaPcNumbers = {
  ...mozaCommonNumbers, n: 19, wip: 20, fl: 21, cam: 22, s1: 24,
  p: 32, box: 33, pl: 34, r: 35, start: 36, s2: 37, menu: 38,
}

export const packs = {
  "fanatec-p1-v2": {
    name: "Fanatec P1 V2",
    buttons: Object.fromEntries(Object.entries(buttons).map(([id, row]) => [id, { ...row, icon: buttonFileStem(id) }])),
    diagram: { shape: "round", points: p1Layout },
  },
  "fanatec-csl-gt3": mappedPack("Fanatec CSL Steering Wheel GT3", cslGt3, {
    x: 1, a: 2, b: 3, y: 4, "shift-up": 5, "shift-down": 6,
    n: 9, p: 10, menu: 11, view: 12, guide: 25,
  }, "gt3", cslGt3Layout),
  "moza-es-lite": mappedPack("MOZA ES Lite · R3 PC", mozaPc, mozaPcNumbers, "moza", mozaPcLayout),
  "moza-es": mappedPack("MOZA ES · R5", mozaPc, mozaPcNumbers, "moza", mozaPcLayout),
  "moza-esx": mappedPack("MOZA ESX · R3 Xbox", mozaEsx, {
    ...mozaCommonNumbers, s1: 19, lt: 20, n: 21, lsb: 22, view: 24,
    s2: 32, rt: 33, p: 34, rsb: 35, xbox: 36, menu: 37, share: 38,
  }, "moza", mozaEsxLayout),
}

export const iconCatalog = Object.fromEntries(Object.values(packs).flatMap(pack =>
  Object.values(pack.buttons).map(({ icon, inscription }) => [icon, inscription])))

const englishInscriptions = {
  "Moins": "Minus", "Œil": "Eye", "Point d’exclamation": "Exclamation mark", "Plus": "Plus",
  "Palette droite": "Right paddle", "Palette gauche": "Left paddle",
  "Flèche bas": "Down arrow", "Flèche haut": "Up arrow", "Compteur de vitesse": "Speedometer",
  "Clic du joystick": "Joystick press", "Clé plate (réglages Fanatec)": "Wrench (Fanatec settings)",
  "Joystick droit": "Joystick right", "Joystick gauche": "Joystick left",
  "Joystick bas": "Joystick down", "Joystick haut": "Joystick up",
  "Croix haut": "D-pad up", "Croix gauche": "D-pad left", "Croix droite": "D-pad right", "Croix bas": "D-pad down",
  "Affichage": "View", "Partager": "Share", "Clic du FunkySwitch": "FunkySwitch press",
  "Rotation du FunkySwitch à gauche": "FunkySwitch counterclockwise",
  "Rotation du FunkySwitch à droite": "FunkySwitch clockwise",
  "Bascule gauche vers le haut": "Left toggle up", "Bascule gauche vers le bas": "Left toggle down",
  "Bascule droite vers le haut": "Right toggle up", "Bascule droite vers le bas": "Right toggle down",
  "Sélecteur rotatif gauche": "Left rotary selector", "Sélecteur rotatif droit": "Right rotary selector",
  "Menu de réglages Fanatec": "Fanatec settings menu",
}

export function displayInscription(inscription, language) {
  if (language !== "en") return inscription
  if (Object.hasOwn(englishInscriptions, inscription)) return englishInscriptions[inscription]
  return inscription.replace(/^Bouton (?=\d+$)/, "Button ")
}
