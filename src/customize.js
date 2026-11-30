import { packs, buttonId } from "./button-mapping.js"
import { wheelPacks } from "./beamng-wheel-data.js"
import { p1Pack } from "./wheel-profiles.js"

export function customize(viewer, controllers, onLabel, pictogramClass, iconOverride, profileButton, selectedPack) {
  if (!viewer || typeof viewer !== "object") return viewer

  let result = viewer
  const id = buttonId(viewer.control)
  if (id !== undefined && !viewer.isAxis) {
    const { devName, imagePack } = viewer
    const compatible = wheelPacks(controllers, devName, imagePack)
    const selected = compatible.length ? selectedPack?.(devName, imagePack) : undefined
    const pack = compatible.includes(selected) ? selected : compatible.includes(p1Pack) ? p1Pack : undefined
    const base = packs[pack]?.buttons[id]
    const custom = pack && profileButton?.(devName, id, imagePack, pack)
    const label = custom?.label ?? base?.label
    if (label !== undefined) {
      result = { ...viewer, control: label, ownLabel: label }
      delete result.controlSegments
      const icon = custom ? custom.icon : iconOverride?.(devName, id, imagePack)
      const iconClass = custom && !icon ? undefined
        : pictogramClass?.(id, icon ?? (pack === p1Pack ? undefined : base?.icon))
      if (iconClass || !base || (custom && !icon)) delete result.labelIcon
      if (iconClass) result.controlSegments = [{ value: label, class: iconClass }]
      onLabel?.(viewer.devName, id, label)
    }
  }

  for (const key of ["variants", "multiControls"]) {
    const children = viewer[key]
    if (!Array.isArray(children)) continue
    const updated = children.map(child => customize(child, controllers, onLabel, pictogramClass, iconOverride, profileButton, selectedPack))
    if (updated.some((child, index) => child !== children[index])) {
      if (result === viewer) result = { ...viewer }
      result[key] = updated
    }
  }

  return result
}
