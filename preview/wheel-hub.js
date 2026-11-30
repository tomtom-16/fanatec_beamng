import { mountWheelPanel } from "../src/wheel-panel.js"
import { openProfileSettings } from "../src/wheel-profiles.js"
import { listenForWheelButton } from "../src/beamng-wheel-data.js"

const input = (device, id, label) => ({ device, id, label })
const assignment = (action, ...controls) => ({ action, controls })

const testText = {
  en: {
    fanatec: "Fanatec base", moza: "MOZA base", camera: "Next camera", horn: "Horn",
    up: "Shift up", down: "Shift down", recenter: "Recenter camera", reset: "Reset vehicle", shift: "Shift",
    menu: "Open radial menu", left: "Left turn signal", right: "Right turn signal", lights: "Toggle headlights",
  },
  fr: {
    fanatec: "Base Fanatec", moza: "Base MOZA", camera: "Caméra suivante", horn: "Klaxon",
    up: "Rapport supérieur", down: "Rapport inférieur", recenter: "Recentrer la caméra",
    reset: "Réinitialiser le véhicule", shift: "Maj", menu: "Ouvrir le menu radial",
    left: "Clignotant gauche", right: "Clignotant droit", lights: "Allumer ou éteindre les phares",
  },
}

function devicesFor(language) {
  const { fanatec, moza, camera, horn, up, down, recenter, reset, shift, menu, left, right, lights } = testText[language]
  const mozaBindings = [
    assignment(up, input("wheel1", "13")),
    assignment(down, input("wheel1", "12")),
    assignment(left, input("wheel1", "lpov")),
    assignment(right, input("wheel1", "rpov")),
  ]
  return [
    {
      id: "wheel0", key: '["demo","fanatec"]', name: fanatec, defaultPack: "fanatec-p1-v2",
      compatible: ["fanatec-p1-v2", "fanatec-csl-gt3"],
      bindingsAvailable: true, buttons: ["12"],
      bindings: [
        assignment(camera, input("wheel0", "1")),
        assignment(horn, input("wheel0", "10")),
        assignment(lights, input("wheel0", "12")),
        assignment(up, input("wheel0", "4")),
        assignment(down, input("wheel0", "5")),
        assignment(recenter, input("wheel0", "24"), input("wheel0", "upov")),
        assignment(reset, input("keyboard0", "shift", shift), input("wheel0", "26")),
      ],
      byPack: {
        "fanatec-csl-gt3": {
          buttons: [],
          bindings: [
            assignment(camera, input("wheel0", "11")),
            assignment(up, input("wheel0", "4")),
            assignment(down, input("wheel0", "5")),
          ],
        },
      },
    },
    {
      id: "wheel1", key: '["demo","moza"]', name: moza, defaultPack: "moza-es-lite",
      compatible: ["moza-es-lite", "moza-es", "moza-esx"],
      bindingsAvailable: true,
      bindings: [...mozaBindings, assignment(menu, input("wheel1", "37"))],
      byPack: {
        "moza-esx": { bindings: [...mozaBindings, assignment(menu, input("wheel1", "36"))] },
      },
    },
  ]
}

const catalogueText = [...document.querySelectorAll("[data-en]")].map(node =>
  ({ node, fr: node.textContent, en: node.dataset.en }))
const rawInput = new EventTarget()
const events = {
  on: (name, handler) => rawInput.addEventListener(name, handler),
  off: (name, handler) => rawInput.removeEventListener(name, handler),
}
mountWheelPanel(document.querySelector("#wheel-hub"), {
  getDevices: devicesFor,
  settings: openProfileSettings({ selected: {}, custom: {} }),
  iconUrl: id => "../src/icons/" + id + ".svg",
  simulated: true,
  listenForButton: (device, handler) => listenForWheelButton(events, () => {}, device, handler),
  simulateButton(devName, control = devName === "wheel0" ? "button1" : "button13") {
    rawInput.dispatchEvent(Object.assign(new Event("RawInputChanged"), { devName, control, controlType: "button", value: 1 }))
  },
  onLanguageChange(language) {
    document.documentElement.lang = language
    for (const item of catalogueText) item.node.textContent = item[language]
  },
})
