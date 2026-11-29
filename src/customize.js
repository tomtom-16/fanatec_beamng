import { buttons } from "./button-mapping.js"
import { config } from "./config.js"

function buttonId(control) {
  if (typeof control !== "string" && typeof control !== "number") return undefined
  return String(control).toLowerCase().replace(/^button(?=\d+$)/, "")
}

export function customize(viewer, controllers, onLabel, pictogramClass) {
  if (!viewer || typeof viewer !== "object") return viewer

  let result = viewer
  const id = buttonId(viewer.control)
  const vidpid = controllers?.[viewer.devName]?.vidpid
  if (
    Object.hasOwn(buttons, id) &&
    !viewer.isAxis &&
    /^wheel\d+$/.test(viewer.devName) &&
    config.imagePacks.includes(viewer.imagePack) &&
    typeof vidpid === "string" && vidpid.toUpperCase() === config.vidpid
  ) {
    const { label } = buttons[id]
    result = { ...viewer, control: label, ownLabel: label }
    delete result.controlSegments
    const iconClass = pictogramClass?.(id)
    if (iconClass) {
      delete result.labelIcon
      result.controlSegments = [{ value: label, class: iconClass }]
    }
    onLabel?.(viewer.devName, id, label)
  }

  for (const key of ["variants", "multiControls"]) {
    const children = viewer[key]
    if (!Array.isArray(children)) continue
    const updated = children.map(child => customize(child, controllers, onLabel, pictogramClass))
    if (updated.some((child, index) => child !== children[index])) {
      if (result === viewer) result = { ...viewer }
      result[key] = updated
    }
  }

  return result
}
