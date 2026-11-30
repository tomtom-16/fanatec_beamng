import { buttonFileStem, buttons, iconCatalog } from "./button-mapping.js"
import { config } from "./config.js"

const assetRoot = "/ui/ui-vue/mods/fanatec_p1_v2_imagepack/icons"
const classPrefix = "fanatec-p1-v2-pictogram"

export const pictogramUrl = icon => `${assetRoot}/${icon}.svg`

function iconRules(id, imageUrl) {
  const selector = `.binding-container kbd > .${classPrefix}.${classPrefix}-${id}`
  return [`${selector} {
    display: inline-block;
    position: relative;
    font-size: 1em;
    width: 1.4em;
    height: 1.4em;
    padding: 0;
    overflow: hidden;
    text-indent: -100vw;
    vertical-align: middle;
    transform: none;
  }`, `${selector}::after {
    content: "";
    position: absolute;
    inset: 0;
    background-color: currentColor;
    mask: url("${imageUrl}") center / contain no-repeat;
  }`]
}

export function mountPictograms(ready, options = config) {
  if (
    options.displayMode !== "pictogrammes" ||
    !globalThis.document?.head ||
    !globalThis.CSS?.supports("mask-image", "url(data:image/svg+xml,%3Csvg%3E)")
  ) return

  const ids = Object.keys(buttons).filter(id => options.pictogramButtons?.includes(id) ?? true)
  if (ids.length === 0) return

  const style = document.createElement("style")
  document.head.append(style)
  if (!style.sheet) {
    style.remove()
    return
  }

  const controller = new AbortController()
  const pending = new Set()
  async function prepare(icon) {
    pending.add(icon)
    const filename = `${icon}.svg`
    try {
      const response = await fetch(pictogramUrl(icon), { signal: controller.signal })
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const imageUrl = `data:image/svg+xml,${encodeURIComponent(await response.text())}`
      const image = new Image()
      image.src = imageUrl
      await image.decode()
      if (controller.signal.aborted) return

      const [layout, mask] = iconRules(icon, imageUrl)
      const index = style.sheet.insertRule(layout, style.sheet.cssRules.length)
      try {
        style.sheet.insertRule(mask, index + 1)
      } catch (error) {
        style.sheet.deleteRule(index)
        throw error
      }
      ready.add(icon)
      if (options.diagnostics) console.info(`[Fanatec P1 V2 FR] SVG prêt (${filename}).`)
    } catch (error) {
      if (options.diagnostics && !controller.signal.aborted) {
        console.warn(`[Fanatec P1 V2 FR] SVG indisponible (${filename}), libellé texte conservé.`, error)
      }
    }
  }

  for (const id of ids) void prepare(buttonFileStem(id))

  return {
    classFor(id, override) {
      if (options.pictogramButtons && !options.pictogramButtons.includes(id)) return
      const icon = override ?? buttonFileStem(id)
      if (ready.has(icon)) return `${classPrefix} ${classPrefix}-${icon}`
      if (!pending.has(icon) && Object.hasOwn(iconCatalog, icon)) void prepare(icon)
    },
    dispose() {
      controller.abort()
      ready.clear()
      style.remove()
    },
  }
}
