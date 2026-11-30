import { buttonFileStem, buttonId } from "./button-mapping.js"
import { config } from "./config.js"
import { p1Pack } from "./wheel-profiles.js"

const gt3Pack = "fanatec-csl-gt3"
const fanatecPacks = [p1Pack, gt3Pack]
const mozaPacks = {
  "0005346E": ["moza-es-lite", "moza-esx"],
  "0004346E": ["moza-es"],
}

function mozaProfiles(controllers, id) {
  if (!/^(wheel|joystick)\d+$/.test(id)) return undefined
  const vidpid = controllers?.[id]?.vidpid
  return typeof vidpid === "string" ? mozaPacks[vidpid.toUpperCase()] : undefined
}

function isWheelDevice(controllers, id) {
  return /^wheel\d+$/.test(id) || Boolean(mozaProfiles(controllers, id))
}

export function wheelPacks(controllers, id, imagePack) {
  const vidpid = controllers?.[id]?.vidpid
  if (/^wheel\d+$/.test(id) && typeof vidpid === "string" && vidpid.toUpperCase() === config.vidpid) {
    if (config.imagePacks.includes(imagePack)) return fanatecPacks
    if (imagePack === "ps_wheel_fanatec") return [gt3Pack]
  }
  return imagePack ? [] : mozaProfiles(controllers, id) ?? []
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
  if (!isWheelDevice(controllers, id) || !controller || typeof controller !== "object") return undefined
  const key = wheelIdentity(controller)
  const matches = Object.entries(controllers).filter(([name, controller]) =>
    isWheelDevice(controllers, name) && wheelIdentity(controller) === key)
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

export function listenForWheelButton(events, engineLua, device, onPress) {
  function receive(data) {
    if (data?.devName !== device || !Number.isFinite(data.value) || data.value <= 0 ||
        (data.controlType && !["button", "pov"].includes(data.controlType))) return
    const id = buttonId(data.control)
    if (id !== undefined) onPress(id)
  }

  events.on("RawInputChanged", receive)
  const forward = enabled => engineLua(
    `if WinInput and WinInput.setForwardRawEvents then WinInput.setForwardRawEvents(${enabled}) end`)
  try {
    forward(true)
  } catch (error) {
    events.off("RawInputChanged", receive)
    throw error
  }
  return () => {
    events.off("RawInputChanged", receive)
    try {
      forward(false)
    } catch (error) {
      console.warn("[Wheel Hub] Impossible d’arrêter le suivi des appuis.", error)
    }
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
    if (!isWheelDevice(controllers, id)) continue
    const group = groups.get(id)
    const imagePack = group?.imagePack ?? controller?.imagePack ?? observedPacks.get(controller)
    const compatible = wheelPacks(controllers, id, imagePack)
    wheels.set(id, {
      id, key: wheelSelectionKey(controllers, id), name: controller?.name ? `${controller.name} · ${id}` : id,
      compatible, defaultPack: compatible.includes(p1Pack) ? p1Pack : undefined,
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
