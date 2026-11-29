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
