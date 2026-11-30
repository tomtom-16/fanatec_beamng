import { buttonFileStem, displayInscription, iconCatalog } from "./button-mapping.js"
import { rowsForWheel } from "./wheel-bindings.js"
import { wheelHubName, wheelText } from "./wheel-language.js"

const stylesheet = `
.wheel-hub { color-scheme: dark; color: #edf1f5; background: #131920; font: 15px/1.5 system-ui, sans-serif; text-align: left; }
.wheel-hub * { box-sizing: border-box; }
.wheel-hub-options-page { flex: 1 1 auto; min-height: 0; min-width: 0; overflow: auto; background: transparent; }
.options-content-main.wheel-hub-options-active > :is(.options-content, .options-apply-footer) { display: none; }
.options-subcategories.wheel-hub-options-active > .options-category-side.selected:not(.wheel-hub-menu-entry) {
  --bng-bg-enabled: var(--category-button-bg, transparent);
  --bng-bg-hover: var(--category-button-hover-bg, var(--bng-orange-500));
  --bng-bg-enabled-opacity: var(--category-button-bg-opacity, 1);
  --bng-bg-border-radius: var(--category-button-border-radius, var(--bng-corners-2));
  --category-side-bg-right: var(--category-button-bg-right, 0);
}
.wheel-hub .mv-panel { padding: clamp(1rem, 3vw, 2rem); }
.wheel-hub-options-page .mv-panel { padding: .75rem; }
.wheel-hub .mv-header, .wheel-hub .mv-fields, .wheel-hub .mv-navigation { display: flex; align-items: center; gap: .75rem; }
.wheel-hub .mv-header { justify-content: space-between; flex-wrap: wrap; }
.wheel-hub .mv-header-controls { display: flex; align-items: end; gap: .75rem; flex-wrap: wrap; }
.wheel-hub h1 { font: 720 clamp(1.5rem, 4vw, 2.6rem)/1.15 system-ui, sans-serif; letter-spacing: -.035em; margin: 0; }
.wheel-hub .mv-fields { flex-wrap: wrap; align-items: end; margin: 1.25rem 0 .6rem; }
.wheel-hub label, .wheel-hub .mv-choice { display: grid; gap: .25rem; color: #dce4ed; font-weight: 600; min-width: 0; max-width: 100%; }
.wheel-hub label > input { width: 100%; min-width: 0; }
.wheel-hub .mv-choice > details { margin: 0; }
.wheel-hub button, .wheel-hub input, .wheel-hub summary {
  min-height: 2.45rem; max-width: 100%; padding: .35rem .7rem; border: 1px solid #506071;
  border-radius: 6px; color: #edf1f5; background: #222d39; font: inherit; }
.wheel-hub button, .wheel-hub summary { cursor: pointer; }
.wheel-hub .mv-choice summary, .wheel-hub .mv-choices button, .wheel-hub .mv-reset-icon {
  display: flex; align-items: center; gap: .5rem; }
.wheel-hub .mv-choice summary { list-style: none; }
.wheel-hub .mv-choice summary::-webkit-details-marker { display: none; }
.wheel-hub .mv-choice summary::before {
  content: ""; flex: none; border-block: .25em solid transparent; border-inline-start: .35em solid currentColor; }
.wheel-hub .mv-choice details[open] > summary::before { transform: rotate(90deg); }
.wheel-hub .mv-choices { display: grid; gap: .25rem; margin-top: .25rem; max-height: 12rem; overflow: auto; }
.wheel-hub .mv-choices button { text-align: left; }
.wheel-hub .mv-choice-icon { flex: none; width: 1.5rem; height: 1.5rem; filter: invert(1); }
.wheel-hub .mv-choices [aria-current="true"] { border-color: #9ddcf6; }
.wheel-hub .mv-fields:has(details[open]), .wheel-hub .mv-create-profile:has(details[open]), .wheel-hub .mv-header-controls:has(details[open]) { align-items: start; }
.wheel-hub button:disabled { opacity: .55; cursor: default; }
.wheel-hub button:hover:not(:disabled), .wheel-hub summary:hover { background: #304052; }
.wheel-hub :focus-visible { outline: 2px solid #9ddcf6; outline-offset: 2px; }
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
.wheel-hub .mv-icon-changed { display: block; margin-top: .2rem; color: #ace4fa; font-size: .85em; }
.wheel-hub .mv-edit-actions { display: flex; align-items: center; justify-content: end; gap: .4rem; }
.wheel-hub .mv-edit { min-width: 5rem; min-height: 2rem; padding: .15rem .5rem; background: #402d5e; border-color: #856aa7; color: #f4eaff; }
.wheel-hub .mv-edit:hover:not(:disabled), .wheel-hub .mv-edit[aria-expanded="true"] { background: #563c79; }
.wheel-hub .mv-danger { color: #ffdcdf; background: #552a35; border-color: #a66b78; }
.wheel-hub .mv-danger:hover:not(:disabled) { background: #713744; }
.wheel-hub .mv-icon { display: block; margin-inline: auto; filter: invert(1); }
.wheel-hub .mv-create-profile { display: flex; align-items: end; flex-wrap: wrap; gap: .75rem; }
.wheel-hub .mv-editor .mv-fields { margin: .2rem 0; }
.wheel-hub ul { margin: 0; padding-left: 1.2rem; }
.wheel-hub kbd, .wheel-hub code { font: 13px ui-monospace, monospace; color: #ccdae7; }
@media (max-width: 42rem) { .wheel-hub th, .wheel-hub td { padding-inline: .45rem; } }
`

export function mountWheelPanel(root, {
  getDevices, settings, iconUrl, simulated = false, inOptions = false, onLanguageChange, requestBindings,
}) {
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
    if (inOptions) node.setAttribute("bng-nav-item", "")
    node.addEventListener("click", click)
    return node
  }

  function setChoiceContent(node, name, icon) {
    node.textContent = name
    if (!icon) return
    const image = element("img", undefined, "mv-choice-icon")
    image.src = iconUrl(icon)
    image.loading = "lazy"
    image.alt = ""
    node.prepend(image)
  }

  function select(label, options, value, change) {
    const field = element("div", undefined, "mv-choice")
    const caption = element("span", label)
    const disclosure = element("details")
    const selected = options.find(([key]) => key === value) ?? options[0]
    const control = element("summary")
    if (inOptions) control.setAttribute("bng-nav-item", "")
    function show(name, icon) {
      setChoiceContent(control, name, icon)
      control.setAttribute("aria-label", label + " · " + name)
    }
    show(selected?.[1] ?? "", selected?.[3])
    const list = element("div", undefined, "mv-choices")
    for (const [key, name, disabled, icon] of options) {
      const option = button(name, () => {
        disclosure.open = false
        show(name, icon)
        list.querySelector("[aria-current]")?.removeAttribute("aria-current")
        option.setAttribute("aria-current", "true")
        control.focus()
        change(key)
      })
      setChoiceContent(option, name, icon)
      if (key === value) option.setAttribute("aria-current", "true")
      option.disabled = Boolean(disabled)
      list.append(option)
    }
    disclosure.addEventListener("focusout", event => {
      if (!disclosure.contains(event.relatedTarget)) disclosure.open = false
    })
    disclosure.addEventListener("keydown", event => {
      if (event.key !== "Escape" || !disclosure.open) return
      event.preventDefault()
      event.stopPropagation()
      control.focus()
      disclosure.open = false
    })
    disclosure.append(control, list)
    field.append(caption, disclosure)
    return { field, control, disclosure, list }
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
  let refreshButton
  let editorProfileId = settings.ids()[0]
  let editId
  let draft
  let creation = { base: "", name: "" }
  let nameInput
  let pendingAction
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
    const refresh = button(t.refresh, () => {
      if (requestBindings) requestBindings()
      else render("refresh")
    })
    refreshButton = refresh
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
    fields.append(deviceSelect.field, assignmentSelect.field, apply)
    if (!simulated) fields.append(refresh)
    Object.assign(focused, { device: deviceSelect.control, assignment: assignmentSelect.control })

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

  function saveIcons(icons, focus = "editorProfile") {
    const persisted = settings.updateIcons(editorProfileId, icons)
    clearDraft()
    message = [persisted ? "saved" : "savedForSession"]
    render(focus)
  }

  function renderCreation(t) {
    const form = element("form", undefined, "mv-create-profile")
    const base = select(t.template, [["", t.chooseTemplate, true], ...settings.baseIds().map(id =>
      [id, profileName(settings.profile(id), t)])], creation.base, value => { creation.base = value })
    const label = element("label", t.profileName)
    const input = element("input")
    nameInput = input
    if (inOptions) input.setAttribute("bng-nav-item", "")
    input.type = "text"
    input.required = true
    input.maxLength = 48
    input.value = creation.name
    input.addEventListener("input", () => { creation.name = input.value })
    label.append(input)
    const submit = element("button", t.create, "mv-primary")
    submit.type = "submit"
    if (inOptions) submit.setAttribute("bng-nav-item", "")
    form.append(base.field, label, submit, button(t.cancel, () => {
      creation = { base: "", name: "" }
      screen = "editor"
      render("editor")
    }))
    form.addEventListener("submit", event => {
      event.preventDefault()
      if (!creation.base) {
        base.control.focus()
        base.disclosure.open = true
        return
      }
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
    const base = settings.profile(profile.base)
    const profileSelect = select(t.profile, settings.ids().map(id =>
      [id, profileName(settings.profile(id), t)]), editorProfileId, value => {
      editorProfileId = value
      pendingAction = undefined
      clearDraft()
      message = []
      render("editorProfile")
    })
    fields.append(profileSelect.field)
    focused.editorProfile = profileSelect.control
    if (isCustom && !pendingAction && editId === undefined) {
      const reset = button(t.resetIcons, () => {
        pendingAction = "reset"
        render("cancelAction")
      })
      reset.disabled = Object.keys(profile.icons).length === 0
      const remove = button(t.removeProfile, () => {
        pendingAction = "remove"
        render("cancelAction")
      }, "mv-danger")
      fields.append(reset, remove)
      Object.assign(focused, { reset, remove })
    }
    if (pendingAction) {
      const reset = pendingAction === "reset"
      fields.append(element("p", reset ? t.confirmReset(profile.name) : t.confirmRemoval(profile.name)))
      const cancel = button(t.cancel, () => {
        pendingAction = undefined
        render(reset ? "reset" : "remove")
      })
      fields.append(cancel, button(reset ? t.reset : t.remove, () => {
        pendingAction = undefined
        if (reset) {
          saveIcons({})
          return
        }
        const removedId = editorProfileId
        const persisted = settings.remove(removedId)
        if (selected === removedId) selected = undefined
        editorProfileId = profile.base
        clearDraft()
        message = [persisted ? "removed" : "removedForSession"]
        render("editorProfile")
      }, "mv-danger"))
      focused.cancelAction = cancel
    }
    const notes = [isCustom ? t.basedOn(base.name) : t.readOnlyProfile]
    if (profile.provisional) notes.push(t.verifyMapping)
    note.textContent = notes.join(" ")

    const rows = rowsForWheel({ bindings: [] }, { ...profile, icons: draft ?? profile.icons })
    if (!isCustom) {
      tableFor(rows, profile, t)
      return
    }
    tableFor(rows, profile, t, [t.editColumn, "mv-edit-column"], (tr, body, row, inscription) => {
      const editing = row.id === editId
      const baseIcon = base.buttons[row.id].icon
      const changed = row.icon !== baseIcon
      const edit = button(t.edit, () => {
        editId = row.id
        draft ??= { ...profile.icons }
        render("icon")
      }, "mv-edit")
      edit.setAttribute("aria-label", t.editIcon + " " + inscription)
      edit.setAttribute("aria-expanded", String(editing))
      edit.disabled = Boolean(pendingAction)
      focused["edit-" + row.id] = edit
      const editCell = element("td", undefined, "mv-edit-column")
      const actions = element("div", undefined, "mv-edit-actions")
      actions.append(edit)
      editCell.append(actions)
      tr.append(editCell)
      if (changed) {
        tr.querySelector(".mv-artwork").append(element("span", t.changedIcon, "mv-icon-changed"))
        if (editId === undefined && !pendingAction) {
          const reset = button(t.resetIcon, () => {
            const icons = { ...profile.icons }
            delete icons[row.id]
            saveIcons(icons, "edit-" + row.id)
          }, "mv-reset-icon")
          setChoiceContent(reset, t.resetIcon, baseIcon)
          reset.setAttribute("aria-label", t.resetIconFor + " " + inscription)
          actions.append(reset)
        }
      }
      if (!editing) return

      tr.classList.add("mv-row-editing")
      const choices = Object.entries(iconCatalog)
        .filter(([id]) => id !== baseIcon)
        .map(([id, text]) => [id, displayInscription(text, language), false, id])
        .sort((left, right) => left[1].localeCompare(right[1], language))
      const picker = select(t.iconFor + " " + inscription,
        [["", t.packIcon, false, baseIcon], ...choices], draft[row.id] ?? "", value => {
          if (value) draft[row.id] = value
          else delete draft[row.id]
          render("icon")
        })
      focused.icon = picker.control
      const form = element("form", undefined, "mv-fields")
      form.id = "wheel-hub-profile-form"
      const confirm = element("button", t.save)
      confirm.type = "submit"
      if (inOptions) confirm.setAttribute("bng-nav-item", "")
      form.append(picker.field, confirm, button(t.cancel, () => {
        clearDraft()
        render("editorProfile")
      }))
      form.addEventListener("submit", event => {
        event.preventDefault()
        saveIcons(draft, "edit-" + row.id)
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
    releaseNameInput()
    const t = wheelText[language]
    root.lang = language
    const languageSelect = select(t.language, [["fr", "Français"], ["en", "English"]], language, value => {
      language = value
      settings.setLanguage(value)
      onLanguageChange?.(value)
      render("language")
    })
    const languageOptions = languageSelect.list.children
    languageOptions[0].lang = "fr"
    languageOptions[1].lang = "en"
    headerControls.replaceChildren(languageSelect.field)

    const focused = { language: languageSelect.control }
    navigation.setAttribute("aria-label", t.profiles)
    const navLabel = element("span", t.profilesLabel, "mv-nav-label")
    navLabel.setAttribute("aria-hidden", "true")
    navigation.replaceChildren(navLabel)
    for (const [id, label] of [["assign", t.assignmentScreen], ["editor", t.profileScreen], ["create", t.creationScreen]]) {
      const tab = button(label, () => {
        if (screen === id) return
        screen = id
        pendingAction = undefined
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

  function releaseNameInput() {
    if (nameInput === doc.activeElement) nameInput.blur()
    nameInput = undefined
  }

  render()
  return {
    refresh: render,
    refreshAssignments() {
      if (screen === "assign") render(doc.activeElement === refreshButton ? "refresh" : undefined)
    },
    dispose() { releaseNameInput(); style.remove(); content.remove() },
  }
}
