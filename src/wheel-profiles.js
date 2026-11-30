import { buttonId, iconCatalog, packs } from "./button-mapping.js"

export const p1Pack = "fanatec-p1-v2"
export const storageKey = "mon-volant.profiles.v1"

export function openProfileSettings(state, getStorage = () => globalThis.localStorage) {
  let storage
  try {
    storage = getStorage()
    const saved = JSON.parse(storage?.getItem(storageKey) ?? "{}")
    if (saved?.language === "fr" || saved?.language === "en") state.language = saved.language
    for (const [id, profile] of Object.entries(saved?.custom ?? {})) {
      if (!/^custom-[a-z\d-]+$/.test(id) || !Object.hasOwn(packs, profile?.base) ||
          typeof profile.name !== "string" || !profile.name.trim()) continue
      state.custom[id] = {
        base: profile.base, name: profile.name.trim().slice(0, 48),
        icons: validIcons(profile.base, profile.icons),
        added: Object.fromEntries(Object.entries(profile.added ?? {}).flatMap(([key, button]) => {
          const id = buttonId(key)
          const entry = validButton(id, button?.label, button?.icon)
          return entry ? [[id, entry]] : []
        })),
      }
    }
    for (const [device, id] of Object.entries(saved?.selected ?? {})) {
      if (device.startsWith("[") && (Object.hasOwn(packs, id) || Object.hasOwn(state.custom, id))) {
        state.selected[device] = id
      }
    }
  } catch {
    storage = undefined
  }

  function persist() {
    try {
      if (!storage) return false
      const selected = Object.fromEntries(Object.entries(state.selected).filter(([key]) => key.startsWith("[")))
      storage.setItem(storageKey, JSON.stringify({ selected, custom: state.custom, language: state.language }))
      return true
    } catch {
      return false
    }
  }

  return {
    language: () => state.language ?? "fr",
    setLanguage(language) {
      if (language !== "fr" && language !== "en") return false
      state.language = language
      return persist()
    },
    profile(id) {
      if (Object.hasOwn(packs, id)) return { ...packs[id], base: id, icons: {} }
      if (!Object.hasOwn(state.custom, id)) return undefined
      const { base, name, icons, added } = state.custom[id]
      return { ...packs[base], base, name, icons, added, buttons: { ...packs[base].buttons, ...added } }
    },
    base: id => Object.hasOwn(packs, id) ? id : state.custom[id]?.base,
    button(id, control, base) {
      if (!Object.hasOwn(state.custom, id)) return undefined
      const profile = state.custom[id]
      if (profile.base !== base) return undefined
      if (Object.hasOwn(profile.added, control)) return profile.added[control]
      if (Object.hasOwn(profile.icons, control)) {
        return { ...packs[base].buttons[control], icon: profile.icons[control] }
      }
    },
    ids: () => [...Object.keys(packs), ...Object.keys(state.custom)],
    baseIds: () => Object.keys(packs),
    customIds: () => Object.keys(state.custom),
    selected: key => key && state.selected[key],
    select(key, id) {
      const selected = { ...state.selected }
      if (id) selected[key] = id
      else delete selected[key]
      state.selected = selected
      return key.startsWith("[") && persist()
    },
    create(base, name) {
      if (!Object.hasOwn(packs, base) || typeof name !== "string" || !name.trim()) return undefined
      const profileId = "custom-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2)
      state.custom = { ...state.custom, [profileId]: { base, name: name.trim().slice(0, 48), icons: {}, added: {} } }
      return { id: profileId, persisted: persist() }
    },
    updateIcons(id, icons) {
      if (!Object.hasOwn(state.custom, id)) return undefined
      const profile = state.custom[id]
      state.custom = { ...state.custom, [id]: { ...profile, icons: validIcons(profile.base, icons) } }
      return persist()
    },
    saveButton(id, control, label, icon, editing = false) {
      if (!Object.hasOwn(state.custom, id)) return undefined
      const profile = state.custom[id]
      const key = buttonId(control)
      if (!editing && Object.hasOwn(packs[profile.base].buttons, key)) return undefined
      const entry = validButton(key, label, icon)
      if (!entry || Object.hasOwn(profile.added, key) !== editing) return undefined
      state.custom = { ...state.custom, [id]: { ...profile, added: { ...profile.added, [key]: entry } } }
      return persist()
    },
    removeButton(id, control) {
      if (!Object.hasOwn(state.custom, id)) return undefined
      const profile = state.custom[id]
      if (!Object.hasOwn(profile.added, control)) return undefined
      const added = { ...profile.added }
      delete added[control]
      state.custom = { ...state.custom, [id]: { ...profile, added } }
      return persist()
    },
    remove(id) {
      if (!Object.hasOwn(state.custom, id)) return undefined
      const custom = { ...state.custom }
      delete custom[id]
      state.custom = custom
      state.selected = Object.fromEntries(Object.entries(state.selected).filter(([, profile]) => profile !== id))
      return persist()
    },
  }
}

function validButton(id, label, icon) {
  if (id === undefined || typeof label !== "string") return undefined
  const name = label.trim().slice(0, 48)
  if (!name) return undefined
  return { inscription: name, label: name, icon: Object.hasOwn(iconCatalog, icon) ? icon : undefined }
}

function validIcons(base, icons) {
  const { buttons, aliases } = packs[base]
  const entries = Object.entries(icons ?? {}).map(([id, icon]) => [aliases?.[id] ?? id, icon])
  return Object.fromEntries(entries.filter(([id, icon]) =>
    Object.hasOwn(buttons, id) && Object.hasOwn(iconCatalog, icon) && icon !== buttons[id].icon))
}
