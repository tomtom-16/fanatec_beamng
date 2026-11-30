import { buttons, buttonId } from "./button-mapping.js"
import { isWheelP1 } from "./beamng-wheel-data.js"

export function customize(viewer, controllers, onLabel, pictogramClass, iconOverride, profileButton) {
  if (!viewer || typeof viewer !== "object") return viewer

  let result = viewer
  const id = buttonId(viewer.control)
  if (
    id !== undefined &&
    !viewer.isAxis &&
    /^wheel\d+$/.test(viewer.devName) &&
    isWheelP1(controllers?.[viewer.devName], viewer.imagePack)
  ) {
    const base = buttons[id]
    const custom = profileButton?.(viewer.devName, id, viewer.imagePack)
    const label = custom?.label ?? base?.label
    if (label !== undefined) {
      result = { ...viewer, control: label, ownLabel: label }
      delete result.controlSegments
      const icon = custom?.icon ?? (base && iconOverride?.(viewer.devName, id, viewer.imagePack))
      const iconClass = (base || icon) && pictogramClass?.(id, icon)
      if (iconClass || !base) delete result.labelIcon
      if (iconClass) result.controlSegments = [{ value: label, class: iconClass }]
      onLabel?.(viewer.devName, id, label)
    }
  }

  for (const key of ["variants", "multiControls"]) {
    const children = viewer[key]
    if (!Array.isArray(children)) continue
    const updated = children.map(child => customize(child, controllers, onLabel, pictogramClass, iconOverride, profileButton))
    if (updated.some((child, index) => child !== children[index])) {
      if (result === viewer) result = { ...viewer }
      result[key] = updated
    }
  }

  return result
}
