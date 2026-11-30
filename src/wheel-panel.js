import { buttonFileStem, displayInscription, iconCatalog } from "./button-mapping.js"
import { rowsForWheel } from "./wheel-bindings.js"
import { wheelHubName, wheelText } from "./wheel-language.js"

const stylesheet = `
.wheel-hub { color-scheme: dark; color: #edf1f5; background: #131920; font: 15px/1.5 system-ui, sans-serif; text-align: left; }
.wheel-hub *, .wheel-hub-launcher { box-sizing: border-box; }
.wheel-hub-dialog { width: min(70rem, 94vw); max-height: 90vh; padding: 0; border: 1px solid #3a4755; border-radius: 12px; }
.wheel-hub-dialog::backdrop { background: #05080bbd; }
.wheel-hub .mv-panel { padding: clamp(1rem, 3vw, 2rem); }
.wheel-hub .mv-header, .wheel-hub .mv-fields, .wheel-hub .mv-navigation { display: flex; align-items: center; gap: .75rem; }
.wheel-hub .mv-header { justify-content: space-between; flex-wrap: wrap; }
.wheel-hub .mv-header-controls { display: flex; align-items: end; gap: .75rem; flex-wrap: wrap; }
.wheel-hub h1 { font: 720 clamp(1.5rem, 4vw, 2.6rem)/1.15 system-ui, sans-serif; letter-spacing: -.035em; margin: 0; }
.wheel-hub .mv-fields { flex-wrap: wrap; align-items: end; margin: 1.25rem 0 .6rem; }
.wheel-hub label { display: grid; gap: .25rem; color: #dce4ed; font-weight: 600; min-width: 0; max-width: 100%; }
.wheel-hub label > select, .wheel-hub label > input { width: 100%; min-width: 0; }
.wheel-hub button, .wheel-hub input, .wheel-hub select, .wheel-hub-launcher {
  min-height: 2.45rem; max-width: 100%; padding: .35rem .7rem; border: 1px solid #506071;
  border-radius: 6px; color: #edf1f5; background: #222d39; font: inherit; }
.wheel-hub button, .wheel-hub-launcher { cursor: pointer; }
.wheel-hub button:disabled { opacity: .55; cursor: default; }
.wheel-hub button:hover:not(:disabled), .wheel-hub-launcher:hover { background: #304052; }
.wheel-hub :focus-visible, .wheel-hub-launcher:focus-visible { outline: 2px solid #9ddcf6; outline-offset: 2px; }
.wheel-hub .mv-primary { color: #101b23; background: #ace4fa; border-color: #ace4fa; font-weight: 700; }
.wheel-hub .mv-primary:hover:not(:disabled) { background: #d2f1ff; }
.wheel-hub .mv-navigation { flex-wrap: wrap; margin-top: 1rem; }
.wheel-hub .mv-nav-label { font-weight: 650; }
.wheel-hub .mv-navigation [aria-pressed="true"] { background: #33495c; border-color: #9ddcf6; font-weight: 700; }
.wheel-hub p { margin: .55rem 0; }
.wheel-hub .mv-note { color: #b9c7d4; }
.wheel-hub .mv-status { color: #ace4fa; }
.wheel-hub .mv-status:empty { margin: 0; }
.wheel-hub .mv-scroll { overflow: auto; max-width: 100%; border: 1px solid #394652; border-radius: 8px; margin-top: .85rem; }
.wheel-hub table { width: 100%; border-collapse: collapse; }
.wheel-hub th, .wheel-hub td { padding: .5rem .7rem; border-bottom: 1px solid #394652; text-align: left; vertical-align: middle; }
.wheel-hub thead th { background: #24303c; }
.wheel-hub tbody th { font-weight: 600; }
.wheel-hub tr:last-child td, .wheel-hub tbody tr:last-child th { border-bottom: 0; }
.wheel-hub .mv-button-id { width: 1%; white-space: nowrap; }
.wheel-hub .mv-edit-column { width: 1%; text-align: center; white-space: nowrap; }
.wheel-hub .mv-artwork, .wheel-hub .mv-label { width: 1%; text-align: center; white-space: nowrap; }
.wheel-hub .mv-row-editing { background: #1e2a35; }
.wheel-hub .mv-edit { min-width: 5rem; min-height: 2rem; padding: .15rem .5rem; background: #402d5e; border-color: #856aa7; color: #f4eaff; }
.wheel-hub .mv-edit:hover:not(:disabled), .wheel-hub .mv-edit[aria-expanded="true"] { background: #563c79; }
.wheel-hub .mv-danger { color: #ffdcdf; background: #552a35; border-color: #a66b78; }
.wheel-hub .mv-danger:hover:not(:disabled) { background: #713744; }
.wheel-hub .mv-icon { display: block; margin-inline: auto; filter: invert(1); }
.wheel-hub .mv-create-profile { display: flex; align-items: end; flex-wrap: wrap; gap: .75rem; }
.wheel-hub .mv-editor .mv-fields { margin: .2rem 0; }
.wheel-hub ul { margin: 0; padding-left: 1.2rem; }
.wheel-hub kbd, .wheel-hub code { font: 13px ui-monospace, monospace; color: #ccdae7; }
.wheel-hub-launcher { position: fixed; z-index: 1000; bottom: 1rem; left: 1rem; font: 600 14px system-ui, sans-serif; }
@media (max-width: 42rem) { .wheel-hub th, .wheel-hub td { padding-inline: .45rem; } }
`

export function mountWheelPanel(root, { getDevices, settings, iconUrl, simulated = false, close, onLanguageChange }) {
  const doc = root.ownerDocument
  function element(tag, text, className) {
    const node = doc.createElement(tag)
    if (text !== undefined) node.textContent = text
    if (className) node.className = className
    return node
  }

  function button(label, click, className) {
    const node = element("button", label, className)
    node.type = "button"
    node.addEventListener("click", click)
    return node
  }

  function select(label, options, value, change) {
    const field = element("label", label)
    const control = element("select")
    for (const [key, name, disabled] of options) {
      const option = element("option", name)
      option.value = key
      option.disabled = Boolean(disabled)
      control.append(option)
    }
    control.value = value
    control.addEventListener("change", () => change(control.value))
    field.append(control)
    return field
  }


  const style = element("style", stylesheet)
  const content = element("section", undefined, "mv-panel")
  const header = element("div", undefined, "mv-header")
  const title = element("h1", wheelHubName)
  title.id = "wheel-hub-title"
  const headerControls = element("div", undefined, "mv-header-controls")
  header.append(title, headerControls)
  const navigation = element("nav", undefined, "mv-navigation")
  const fields = element("div", undefined, "mv-fields")
  const note = element("p", undefined, "mv-note")
  const status = element("p", "", "mv-status")
  status.setAttribute("role", "status")
  const details = element("div")
  content.append(header, navigation, fields, note, status, details)
  root.classList.add("wheel-hub")
  root.append(style, content)

  let screen = "assign"
  let deviceId
  let deviceKey
  let selected
  let editorProfileId = settings.ids()[0]
  let editId
  let draft
  let creation = { base: "", name: "" }
  let pendingRemoval = false
  let message = []
  let language = settings.language()
  onLanguageChange?.(language)

  function profileName(profile, t) {
    return profile.name + (profile.provisional ? " · " + t.provisional : "")
  }

  function tableFor(rows, profile, t, lastColumn, fillRow) {
    const table = element("table")
    const headings = element("tr")
    const columns = [[t.buttonId, "mv-button-id"], [t.button], [t.icon, "mv-artwork"], [t.fallbackLabel, "mv-label"]]
    if (lastColumn) columns.push(lastColumn)
    for (const [label, className] of columns) {
      const th = element("th", label, className)
      th.scope = "col"
      headings.append(th)
    }
    const head = element("thead")
    head.append(headings)
    const body = element("tbody")
    for (const row of rows) {
      const tr = element("tr")
      const inscription = displayInscription(row.inscription, language)
      const caption = element("th", inscription)
      caption.scope = "row"
      const identifier = element("td", undefined, "mv-button-id")
      const provisional = profile?.provisional && Object.hasOwn(profile.buttons, row.id)
      identifier.append(element("code", provisional ? "—" : buttonFileStem(row.id)))
      const artwork = element("td", undefined, "mv-artwork")
      if (row.icon) {
        const image = element("img", undefined, "mv-icon")
        image.src = iconUrl(row.icon)
        image.width = image.height = 24
        image.alt = ""
        artwork.append(image)
      }
      const label = element("td", row.label ?? "", "mv-label")
      tr.append(identifier, caption, artwork, label)
      body.append(tr)
      fillRow?.(tr, body, row, inscription)
    }
    table.append(head, body)
    const scroll = element("div", undefined, "mv-scroll")
    scroll.setAttribute("role", "region")
    scroll.setAttribute("aria-label", screen === "assign" ? t.buttonsAndActions : t.profileButtons)
    scroll.tabIndex = 0
    scroll.append(table)
    details.append(scroll)
  }

  function renderAssignment(t, focused) {
    const devices = getDevices(language)
    const device = devices.find(item => item.id === deviceId) ?? devices[0]
    if (deviceId !== device?.id || deviceKey !== device?.key) {
      deviceId = device?.id
      deviceKey = device?.key
      selected = undefined
    }
    const refresh = button(t.refresh, () => render("refresh"))
    focused.refresh = refresh
    if (!device) {
      note.textContent = t.noWheel
      fields.append(refresh)
      return
    }
    const compatible = profile => simulated
      ? device.compatible.includes(profile.base)
      : !profile.provisional && profile.base === device.defaultPack
    const stored = settings.selected(device.key)
    const savedProfile = settings.profile(stored)
    const active = savedProfile && compatible(savedProfile) ? stored : ""
    const profileId = selected ?? active
    const profile = settings.profile(profileId || device.defaultPack)
    const usable = profile && compatible(profile)

    const deviceSelect = select(t.controller, devices.map(item => [item.id, item.name]), deviceId, value => {
      deviceId = value
      selected = undefined
      message = []
      render("device")
    })
    const automatic = settings.profile(device.defaultPack)
    const automaticLabel = automatic ? t.automatic + " · " + automatic.name : t.automaticProfile
    const assignmentSelect = select(t.profile, [["", automaticLabel], ...settings.ids().map(id => {
      const item = settings.profile(id)
      return [id, profileName(item, t), !compatible(item)]
    })], profileId, value => {
      selected = value
      message = []
      render("assignment")
    })
    const apply = button(t.apply, () => {
      const saved = settings.select(device.key, profileId)
      selected = undefined
      message = [saved ? "applied" : "appliedForSession"]
      render("assignment")
    }, "mv-primary")
    apply.disabled = !device.key || Boolean(profile && !usable) || selected === undefined
    fields.append(deviceSelect, assignmentSelect, apply)
    if (!simulated) fields.append(refresh)
    Object.assign(focused, { device: deviceSelect.lastElementChild, assignment: assignmentSelect.lastElementChild })

    const notes = simulated ? [t.preview] : []
    if (device.key?.startsWith("session-")) notes.push(t.sessionWheel)
    if (!device.bindingsAvailable) notes.push(t.missingBindings)
    else if (!usable) notes.push(t.limitedBindings)
    if (usable && profile.provisional) notes.push(t.verifyMapping)
    note.textContent = notes.join(" ")
    const displayedDevice = { ...device, ...device.byPack?.[profile?.base] }
    const rowProfile = usable ? profile : undefined
    const rows = rowsForWheel(displayedDevice, rowProfile)
    if (!rows.length) return

    tableFor(rows, rowProfile, t, [t.actions], (tr, _body, row) => {
      const actions = element("td")
      if (row.actions.length) {
        const list = element("ul")
        for (const { action, combination } of row.actions) {
          const item = element("li", action)
          if (combination.length) item.append(element("br"), element("kbd", combination.join(" + ")))
          list.append(item)
        }
        actions.append(list)
      } else {
        actions.append(element("span", device.bindingsAvailable ? t.unassigned : t.unavailable, "mv-note"))
      }
      tr.append(actions)
    })
  }

  function clearDraft() {
    editId = draft = undefined
  }

  function renderCreation(t) {
    const form = element("form", undefined, "mv-create-profile")
    const base = select(t.template, [["", t.chooseTemplate, true], ...settings.baseIds().map(id =>
      [id, profileName(settings.profile(id), t)])], creation.base, value => { creation.base = value })
    const baseSelect = base.lastElementChild
    baseSelect.required = true
    const label = element("label", t.profileName)
    const input = element("input")
    input.type = "text"
    input.required = true
    input.maxLength = 48
    input.value = creation.name
    input.addEventListener("input", () => { creation.name = input.value })
    label.append(input)
    const submit = element("button", t.create, "mv-primary")
    submit.type = "submit"
    form.append(base, label, submit, button(t.cancel, () => {
      creation = { base: "", name: "" }
      screen = "editor"
      render("editor")
    }))
    form.addEventListener("submit", event => {
      event.preventDefault()
      const created = settings.create(creation.base, creation.name)
      if (!created) {
        input.focus()
        return
      }
      editorProfileId = created.id
      creation = { base: "", name: "" }
      screen = "editor"
      clearDraft()
      message = [created.persisted ? "created" : "createdForSession"]
      render("editorProfile")
    })
    fields.append(form)
  }

  function renderEditor(t, focused) {
    const profile = settings.profile(editorProfileId)
    const isCustom = settings.customIds().includes(editorProfileId)
    const profileSelect = select(t.profile, settings.ids().map(id =>
      [id, profileName(settings.profile(id), t)]), editorProfileId, value => {
      editorProfileId = value
      pendingRemoval = false
      clearDraft()
      message = []
      render("editorProfile")
    })
    fields.append(profileSelect)
    focused.editorProfile = profileSelect.lastElementChild
    if (isCustom && !pendingRemoval && editId === undefined) {
      const remove = button(t.removeProfile, () => {
        pendingRemoval = true
        render("cancelRemoval")
      }, "mv-danger")
      fields.append(remove)
      focused.remove = remove
    }
    if (pendingRemoval) {
      fields.append(element("p", t.confirmRemoval(profile.name)))
      const cancel = button(t.cancel, () => {
        pendingRemoval = false
        render("remove")
      })
      fields.append(cancel, button(t.remove, () => {
        const removedId = editorProfileId
        const persisted = settings.remove(removedId)
        if (selected === removedId) selected = undefined
        editorProfileId = profile.base
        pendingRemoval = false
        clearDraft()
        message = [persisted ? "removed" : "removedForSession"]
        render("editorProfile")
      }, "mv-danger"))
      focused.cancelRemoval = cancel
    }
    const notes = []
    if (!isCustom) notes.push(t.readOnlyProfile)
    if (profile.provisional) notes.push(t.verifyMapping)
    note.textContent = notes.join(" ")

    const rows = rowsForWheel({ bindings: [] }, { ...profile, icons: draft ?? profile.icons })
    if (!isCustom) {
      tableFor(rows, profile, t)
      return
    }
    tableFor(rows, profile, t, [t.editColumn, "mv-edit-column"], (tr, body, row, inscription) => {
      const editing = row.id === editId
      const edit = button(t.edit, () => {
        editId = row.id
        draft ??= { ...profile.icons }
        render("icon")
      }, "mv-edit")
      edit.setAttribute("aria-label", t.editIcon + " " + inscription)
      edit.setAttribute("aria-expanded", String(editing))
      const editCell = element("td", undefined, "mv-edit-column")
      editCell.append(edit)
      tr.append(editCell)
      if (!editing) return

      tr.classList.add("mv-row-editing")
      const choices = Object.entries(iconCatalog)
        .map(([id, text]) => [id, displayInscription(text, language)])
        .sort((left, right) => left[1].localeCompare(right[1], language))
      const picker = select(t.iconFor + " " + inscription,
        [["", t.packIcon], ...choices], draft[row.id] ?? "", value => {
          if (value) draft[row.id] = value
          else delete draft[row.id]
          render("icon")
        })
      focused.icon = picker.lastElementChild
      const form = element("form", undefined, "mv-fields")
      form.id = "wheel-hub-profile-form"
      const confirm = element("button", t.save)
      confirm.type = "submit"
      form.append(picker, confirm, button(t.cancel, () => {
        clearDraft()
        render("editorProfile")
      }))
      form.addEventListener("submit", event => {
        event.preventDefault()
        const persisted = settings.updateIcons(editorProfileId, draft)
        clearDraft()
        message = [persisted ? "saved" : "savedForSession"]
        render("editorProfile")
      })
      const editor = element("tr", undefined, "mv-editor")
      const editorCell = element("td")
      editorCell.colSpan = 5
      editorCell.append(form)
      editor.append(editorCell)
      body.append(editor)
    })
  }

  function render(focus) {
    const t = wheelText[language]
    root.lang = language
    const languageSelect = select(t.language, [["fr", "Français"], ["en", "English"]], language, value => {
      language = value
      settings.setLanguage(value)
      onLanguageChange?.(value)
      render("language")
    })
    const languageOptions = languageSelect.lastElementChild.options
    languageOptions[0].lang = "fr"
    languageOptions[1].lang = "en"
    headerControls.replaceChildren(languageSelect)
    if (close) headerControls.append(button(t.close, close))

    const focused = { language: languageSelect.lastElementChild }
    navigation.setAttribute("aria-label", t.profiles)
    const navLabel = element("span", t.profilesLabel, "mv-nav-label")
    navLabel.setAttribute("aria-hidden", "true")
    navigation.replaceChildren(navLabel)
    for (const [id, label] of [["assign", t.assignmentScreen], ["editor", t.profileScreen], ["create", t.creationScreen]]) {
      const tab = button(label, () => {
        if (screen === id) return
        screen = id
        pendingRemoval = false
        message = []
        render(id)
      })
      tab.setAttribute("aria-pressed", String(screen === id))
      navigation.append(tab)
      focused[id] = tab
    }
    fields.replaceChildren()
    details.replaceChildren()
    note.textContent = ""
    status.textContent = message.map(key => t[key]).join(" ")
    if (screen === "assign") renderAssignment(t, focused)
    else if (screen === "editor") renderEditor(t, focused)
    else renderCreation(t)
    focused[focus]?.focus()
  }

  render()
  return { refresh: render, dispose() { style.remove(); content.remove() } }
}

export function mountBeamngPanel(options) {
  const doc = globalThis.document
  if (!doc?.body || typeof doc.createElement("dialog").showModal !== "function") return
  const dialog = doc.createElement("dialog")
  dialog.className = "wheel-hub-dialog"
  dialog.setAttribute("aria-labelledby", "wheel-hub-title")
  const panel = mountWheelPanel(dialog, { ...options, close: () => dialog.close() })
  const launcher = doc.createElement("button")
  launcher.type = "button"
  launcher.className = "wheel-hub-launcher"
  launcher.textContent = wheelHubName
  launcher.addEventListener("click", () => {
    if (dialog.open) return
    panel.refresh()
    dialog.showModal()
  })
  doc.body.append(dialog, launcher)
  return () => {
    panel.dispose()
    dialog.remove()
    launcher.remove()
  }
}
