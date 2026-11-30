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

function packButtons(entries) {
  return Object.fromEntries(Object.entries(entries).map(([id, [inscription, label = inscription, icon = `pack-${id}`]]) =>
    [id, { inscription, label, icon }]))
}

// Les clés des nouveaux packs désignent des commandes physiques. Les identifiants
// numériques BeamNG seront ajoutés après relevé sur le matériel.
export const packs = {
  "fanatec-p1-v2": {
    name: "Fanatec P1 V2",
    buttons: Object.fromEntries(Object.entries(buttons).map(([id, row]) => [id, { ...row, icon: buttonFileStem(id) }])),
  },
  "fanatec-csl-gt3": { name: "Fanatec CSL Steering Wheel GT3", provisional: true, buttons: packButtons(cslGt3) },
  "moza-es-lite": { name: "MOZA ES Lite · R3 PC", provisional: true, buttons: packButtons(mozaPc) },
  "moza-es": { name: "MOZA ES · R5", provisional: true, buttons: packButtons(mozaPc) },
  "moza-esx": { name: "MOZA ESX · R3 Xbox", provisional: true, buttons: packButtons(mozaEsx) },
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
