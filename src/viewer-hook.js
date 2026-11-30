import { config } from "./config.js"
import { customize } from "./customize.js"

const hookOwner = Symbol.for("fanatec-p1-v2-imagepack.makeViewerObj")
const prefix = "[Fanatec P1 V2 FR]"

export function attachViewerHook(store, { diagnostics = config.diagnostics, createPictograms, iconOverride, profileButton, selectedPack } = {}) {
  const original = store?.makeViewerObj
  if (typeof original !== "function") {
    console.warn(`${prefix} Service makeViewerObj indisponible.`)
    return
  }
  if (store[hookOwner]) return

  const pictograms = createPictograms?.()
  let active = true
  const displayed = new Set()
  const onLabel = diagnostics ? (device, id, label) => {
    const key = `${device}/${id}`
    if (displayed.has(key)) return
    displayed.add(key)
    console.info(`${prefix} ${key} → ${label}`)
  } : undefined

  function patched(...args) {
    const viewer = original.apply(this, args)
    return active ? customize(viewer, store.controllers, onLabel, pictograms?.classFor, iconOverride, profileButton, selectedPack) : viewer
  }
  store.makeViewerObj = patched
  store[hookOwner] = patched
  if (diagnostics) console.info(`${prefix} Pack actif (${pictograms ? "pictogrammes" : "texte"}).`)

  return function detach() {
    if (!active) return
    active = false
    if (store.makeViewerObj === patched) store.makeViewerObj = original
    if (store[hookOwner] === patched) delete store[hookOwner]
    pictograms?.dispose()
    if (diagnostics) console.info(`${prefix} Pack désactivé.`)
  }
}
