import { buttonFileStem, buttonId } from "./button-mapping.js"
import { config } from "./config.js"
import { p1Pack } from "./wheel-profiles.js"

export function isWheelP1(controller, imagePack) {
  return typeof controller?.vidpid === "string" && controller.vidpid.toUpperCase() === config.vidpid &&
    config.imagePacks.includes(imagePack)
}

function wheelIdentity(controller) {
  const vidpid = typeof controller?.vidpid === "string" ? controller.vidpid.toUpperCase() : ""
  if (!/^[0-9A-F]{8}$/.test(vidpid)) return undefined
  const name = typeof controller.name === "string" ? controller.name : ""
  return JSON.stringify(["wheel", vidpid, name])
}

const sessionKeys = new WeakMap()
let sessionCount = 0

export function wheelSelectionKey(controllers, id) {
  const controller = controllers?.[id]
  if (!/^wheel\d+$/.test(id) || !controller || typeof controller !== "object") return undefined
  const key = wheelIdentity(controller)
  const matches = Object.entries(controllers).filter(([name, controller]) =>
    /^wheel\d+$/.test(name) && wheelIdentity(controller) === key)
  if (key && matches.length === 1) return key
  if (!sessionKeys.has(controller)) sessionKeys.set(controller, new Map())
  const keys = sessionKeys.get(controller)
  if (!keys.has(id)) keys.set(id, "session-" + ++sessionCount)
  return keys.get(id)
}

function bindingGroups(bindings) {
  // Adaptateur conservateur pour la structure de l’événement InputBindingsChanged.
  // L’exposition par le store Vue reste à confirmer dans BeamNG.
  if (Array.isArray(bindings)) {
    return new Map(bindings.filter(entry => typeof entry?.devname === "string" && Array.isArray(entry.contents?.bindings))
      .map(entry => [entry.devname, entry.contents]))
  }
  return new Map()
}

export function readBeamngWheels(store, observedPacks = new Map()) {
  const controllers = store.controllers ?? {}
  const groups = bindingGroups(store.bindings)
  return Object.entries(controllers).filter(([id]) => /^wheel\d+$/.test(id)).map(([id, controller]) => {
    const group = groups.get(id)
    const imagePack = group?.imagePack ?? controller?.imagePack ?? observedPacks.get(controller)
    const bindings = []
    const knownButtons = new Set()
    for (const binding of group?.bindings ?? []) {
      if (!binding || binding.isAxis || typeof binding.action !== "string") continue
      const parts = Array.isArray(binding.multiControls) ? binding.multiControls : [binding]
      const controls = []
      for (const part of parts) {
        const device = part?.devName ?? id
        const code = buttonId(part?.control)
        if (device === id && code !== undefined && !part?.isAxis) {
          knownButtons.add(code)
          controls.push({ device, id: code, label: buttonFileStem(code) })
        } else if (device !== id && typeof part?.control === "string") {
          controls.push({ device, id: part.control })
        }
      }
      if (controls.length !== parts.length || !controls.some(control => control.device === id)) continue
      const title = store.actions?.[binding.action]?.title
      bindings.push({ action: typeof title === "string" ? title : binding.action, controls })
    }
    return {
      id, key: wheelSelectionKey(controllers, id), name: controller?.name ? `${controller.name} · ${id}` : id,
      defaultPack: isWheelP1(controller, imagePack) ? p1Pack : undefined,
      buttons: [...knownButtons], bindings, bindingsAvailable: Boolean(group),
    }
  })
}
