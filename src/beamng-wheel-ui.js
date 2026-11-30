import { wheelHubName } from "./wheel-language.js"
import { mountWheelPanel } from "./wheel-panel.js"
import { listenForWheelButton } from "./beamng-wheel-data.js"

export function mountControlsMenu({ icons, bridge, requestBindings, ...options }) {
  const doc = globalThis.document
  if (!doc?.body) return

  const root = doc.createElement("section")
  root.className = "wheel-hub-options-page"
  root.id = "wheel-hub-options"
  root.setAttribute("aria-labelledby", "wheel-hub-title")
  root.tabIndex = -1
  const api = globalThis.bngApi
  const listenForButton = typeof api?.engineLua === "function"
    ? (device, onPress) => listenForWheelButton(bridge.events, api.engineLua.bind(api), device, onPress)
    : undefined
  const panel = mountWheelPanel(root, { ...options, inOptions: true, requestBindings, listenForButton })
  const typing = mountTyping(root, bridge)

  let entry
  let anchor
  let rail
  let main
  let nativeSelection
  const glyph = item => item?.querySelector(".icon.icon-base")?.textContent
  const selectedCategory = () => rail?.querySelector(":scope > .options-category-side.selected:not(.wheel-hub-menu-entry)")
  const contentFor = parent => parent?.parentElement?.querySelector(":scope > .options-content-wrapper > .options-content-main")

  function close() {
    if (!main) return
    panel.stopIdentification()
    if (root.contains(doc.activeElement)) doc.activeElement.blur()
    typing.stop()
    root.remove()
    main.classList.remove("wheel-hub-options-active")
    rail.classList.remove("wheel-hub-options-active")
    entry.classList.remove("selected")
    entry.removeAttribute("aria-current")
    main = nativeSelection = undefined
  }

  function open() {
    if (main) return
    main = contentFor(rail)
    if (!main) return
    nativeSelection = selectedCategory()
    panel.refresh()
    main.append(root)
    main.classList.add("wheel-hub-options-active")
    rail.classList.add("wheel-hub-options-active")
    entry.classList.add("selected")
    entry.setAttribute("aria-current", "page")
    root.scrollTop = 0
    root.focus()
    requestBindings()
  }

  function sync() {
    const hardware = [...doc.querySelectorAll(".options-subcategories > button.options-category-side")]
      .find(item => glyph(item) === icons.steeringWheelSporty.glyph &&
        glyph(item.previousElementSibling) === icons.forceFieldPush1.glyph)
    const nextRail = hardware?.parentElement
    if (main && (rail !== nextRail || main !== contentFor(nextRail) ||
        root.parentElement !== main || nativeSelection !== selectedCategory())) close()
    if (anchor === hardware && rail === nextRail && (!hardware || hardware.nextElementSibling === entry)) return

    const wasOpen = Boolean(main)
    entry?.remove()
    anchor = hardware
    rail = nextRail
    categoryObserver.disconnect()
    if (!anchor) return
    categoryObserver.observe(rail, { attributes: true, attributeFilter: ["class"], subtree: true })

    // Reprendre le balisage et les styles à portée limitée de la catégorie native.
    entry = anchor.cloneNode(false)
    entry.removeAttribute("id")
    entry.removeAttribute("bng-scoped-nav-autofocus")
    entry.removeAttribute("aria-current")
    entry.classList.remove("selected")
    entry.classList.add("wheel-hub-menu-entry")
    entry.type = "button"
    entry.tabIndex = 0
    entry.setAttribute("aria-controls", root.id)
    for (const child of anchor.children) entry.append(child.cloneNode(true))
    entry.append(wheelHubName)
    entry.addEventListener("click", open)
    anchor.after(entry)
    if (wasOpen) {
      entry.classList.add("selected")
      entry.setAttribute("aria-current", "page")
    }
  }

  function onNativeCategoryClick(event) {
    if (!main) return
    const category = event.target.closest(".options-category-side, .options-category-button")
    if (category && category !== entry && rail.closest(".options-wrapper")?.contains(category)) close()
  }

  const categoryObserver = new MutationObserver(sync)
  const observer = new MutationObserver(sync)
  sync()
  observer.observe(doc.body, { childList: true, subtree: true })
  doc.addEventListener("click", onNativeCategoryClick, true)
  return {
    refreshAssignments() {
      if (main) panel.refreshAssignments()
    },
    dispose() {
      observer.disconnect()
      categoryObserver.disconnect()
      doc.removeEventListener("click", onNativeCategoryClick, true)
      close()
      entry?.remove()
      typing.dispose()
      panel.dispose()
    },
  }
}

function mountTyping(root, { lua, events }) {
  let input

  function start(event) {
    if (!event.target.matches(".mv-profile-form input")) return
    input = event.target
    lua.setCEFTyping(true)
  }

  function stop() {
    if (!input) return
    input = undefined
    lua.setCEFTyping(false)
  }

  function onBlur(event) {
    if (event.target === input) stop()
  }

  function onLostFocus() {
    input?.blur()
  }

  root.addEventListener("focusin", start)
  root.addEventListener("focusout", onBlur)
  events.on("CEFTypingLostFocus", onLostFocus)
  function dispose() {
    stop()
    events.off("CEFTypingLostFocus", onLostFocus)
    root.removeEventListener("focusin", start)
    root.removeEventListener("focusout", onBlur)
  }
  return { stop, dispose }
}
