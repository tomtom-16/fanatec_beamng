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

export function observeBeamngBindings({ events, lua }, onChange) {
  let snapshot
  function receive(data) {
    snapshot = data
    onChange()
  }
  events.on("InputBindingsChanged", receive)
  return {
    get snapshot() { return snapshot },
    async request() {
      try {
        await lua.extensions.core_input_bindings.notifyUI("Wheel Hub")
      } catch (error) {
        console.warn("[Wheel Hub] Impossible d’actualiser les affectations.", error)
      }
    },
    dispose() { events.off("InputBindingsChanged", receive) },
  }
}

function bindingGroups(snapshot) {
  const groups = new Map()
  if (!Array.isArray(snapshot?.bindings)) return groups
  for (const entry of snapshot.bindings) {
    const contents = entry?.contents
    if (typeof entry?.devname !== "string" || !contents?.bindings || typeof contents.bindings !== "object") continue
    const bindings = Array.isArray(contents.bindings) ? contents.bindings : Object.values(contents.bindings)
    groups.set(entry.devname, { bindings, imagePack: contents.imagePack })
  }
  return groups
}

function bindingParts(store, device, control) {
  if (!control.startsWith("modifier")) return [{ devName: device, control }]

  // Les combinaisons Lua encodent les modificateurs dans le nom de la commande.
  const parts = []
  for (const { groups: { modifier, key } } of control.matchAll(/modifier(?<modifier>\d+)[ -]+|[ -]*(?<key>.+)/gi)) {
    if (!modifier) {
      parts.push({ devName: device, control: key })
      continue
    }
    const action = "customModifier" + modifier
    const binding = store.findBindingForAction(action, device) ?? store.findBindingForAction(action)
    if (!binding) return []
    parts.push(binding)
  }
  return parts
}

export function readBeamngWheels(store, snapshot, observedPacks = new WeakMap(), translate = title => title) {
  const controllers = store.controllers ?? {}
  const groups = bindingGroups(snapshot)
  const wheels = new Map()
  for (const [id, controller] of Object.entries(controllers)) {
    if (!/^wheel\d+$/.test(id)) continue
    const group = groups.get(id)
    const imagePack = group?.imagePack ?? controller?.imagePack ?? observedPacks.get(controller)
    wheels.set(id, {
      id, key: wheelSelectionKey(controllers, id), name: controller?.name ? `${controller.name} · ${id}` : id,
      defaultPack: isWheelP1(controller, imagePack) ? p1Pack : undefined,
      buttons: [], bindings: [], bindingsAvailable: Boolean(group),
    })
  }
  for (const [device, group] of groups) {
    for (const binding of group.bindings) {
      if (typeof binding?.control !== "string" || typeof binding.action !== "string") continue
      const parts = bindingParts(store, device, binding.control)
      const controls = []
      const targets = new Set()
      for (const part of parts) {
        const { devName, control } = part
        if (part.isAxis || controllers[devName]?.controls?.[control]?.control_type === "axis") break
        if (wheels.has(devName)) {
          const id = buttonId(control)
          if (id === undefined) break
          controls.push({ device: devName, id, label: buttonFileStem(id) })
          targets.add(devName)
        } else {
          controls.push({ device: devName, id: control })
        }
      }
      if (controls.length !== parts.length || !targets.size) continue
      const action = snapshot.actions?.[binding.action]
      if (snapshot.actions && !action) continue
      const title = typeof action?.title === "string" ? translate(action.title) : binding.action
      for (const id of targets) {
        const wheel = wheels.get(id)
        for (const control of controls) {
          if (control.device === id && !wheel.buttons.includes(control.id)) wheel.buttons.push(control.id)
        }
        wheel.bindings.push({ action: title, controls })
      }
    }
  }
  return [...wheels.values()]
}
