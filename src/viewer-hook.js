import { config } from "./config.js"
import { customize } from "./customize.js"

const hookOwner = Symbol.for("fanatec-p1-v2-imagepack.makeViewerObj")
const prefix = "[Fanatec P1 V2 FR]"

export function attachViewerHook(store, diagnostics = config.diagnostics) {
  const original = store?.makeViewerObj
  if (typeof original !== "function") {
    console.warn(`${prefix} Service makeViewerObj indisponible.`)
    return
  }
  if (store[hookOwner]) return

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
    return active ? customize(viewer, store.controllers, onLabel) : viewer
  }
  store.makeViewerObj = patched
  store[hookOwner] = patched
  if (diagnostics) console.info(`${prefix} Pack texte actif.`)

  return function detach() {
    if (!active) return
    active = false
    if (store.makeViewerObj === patched) store.makeViewerObj = original
    if (store[hookOwner] === patched) delete store[hookOwner]
    if (diagnostics) console.info(`${prefix} Pack texte désactivé.`)
  }
}
