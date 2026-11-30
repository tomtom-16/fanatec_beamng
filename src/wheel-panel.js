import { buttonFileStem, buttonId, displayInscription, iconCatalog, packs } from "./button-mapping.js"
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
.wheel-hub .mv-fields:has(details[open]), .wheel-hub .mv-profile-form:has(details[open]), .wheel-hub .mv-header-controls:has(details[open]) { align-items: start; }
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
.wheel-hub .mv-row-selected { background: #284354; }
.wheel-hub .mv-row-selected > :first-child { box-shadow: inset 3px 0 #ace4fa; }
.wheel-hub .mv-identify { display: flex; align-items: center; flex-wrap: wrap; gap: .55rem; margin: .85rem 0; }
.wheel-hub .mv-identify p { margin: 0; }
.wheel-hub .mv-wheel-tools { display: flex; flex-wrap: wrap; align-items: start; gap: .9rem; }
.wheel-hub .mv-wheel-map, .wheel-hub .mv-button-detail {
  margin: 0; padding: .8rem; border: 1px solid #394652; border-radius: 8px; background: #18212a;
}
.wheel-hub .mv-wheel-map { flex: 1 1 28rem; max-width: 35rem; min-width: 0; width: 100%; }
.wheel-hub .mv-wheel-map figcaption, .wheel-hub .mv-button-detail h2 { font-size: 1rem; font-weight: 700; margin: 0; }
.wheel-hub .mv-wheel-diagram { position: relative; aspect-ratio: 1.14; container-type: inline-size; }
.wheel-hub .mv-wheel-rim, .wheel-hub .mv-wheel-spokes, .wheel-hub .mv-wheel-stripe { position: absolute; pointer-events: none; }
.wheel-hub .mv-wheel-rim {
  inset: 3% 7%; border-radius: 50%; border: clamp(8px, 4.5cqw, 24px) solid #334351;
  box-shadow: inset 0 0 0 2px #151e26, 0 0 0 1px #526374;
}
.wheel-hub .mv-wheel-spokes {
  inset: 0; background: linear-gradient(160deg, #465666, #293846 55%, #202c37);
  clip-path: polygon(10% 40%, 39% 37%, 44% 34%, 56% 34%, 61% 37%, 90% 40%,
    90% 70%, 63% 70%, 57% 77%, 55% 93%, 45% 93%, 43% 77%, 37% 70%, 10% 70%);
}
.wheel-hub .mv-wheel-stripe { left: 48.5%; top: 3%; width: 3%; height: 5%; border-radius: 2px; background: #52a5e0; }
.wheel-hub .mv-wheel-diagram-moza .mv-wheel-rim { border-radius: 50% 50% 42% 42% / 50% 50% 40% 40%; }
.wheel-hub .mv-wheel-diagram-moza .mv-wheel-spokes {
  clip-path: polygon(10% 47%, 24% 42%, 32% 35%, 43% 40%, 57% 40%, 68% 35%, 76% 42%, 90% 47%,
    90% 63%, 73% 69%, 62% 79%, 57% 93%, 43% 93%, 38% 79%, 27% 69%, 10% 63%);
}
.wheel-hub .mv-wheel-diagram-moza .mv-wheel-stripe { background: #d4dce4; }
.wheel-hub .mv-wheel-diagram-gt3 { aspect-ratio: 1.6; }
.wheel-hub .mv-wheel-diagram-gt3 .mv-wheel-rim {
  inset: 14% 5% 7%; border-width: clamp(8px, 5cqw, 28px); border-radius: 15% / 38%;
  clip-path: polygon(0 0, 100% 0, 100% 100%, 79% 100%, 79% 0, 21% 0, 21% 100%, 0 100%);
}
.wheel-hub .mv-wheel-diagram-gt3 .mv-wheel-spokes {
  clip-path: polygon(15% 13%, 24% 13%, 39% 25%, 61% 25%, 76% 13%, 85% 13%, 81% 38%, 92% 43%,
    92% 57%, 80% 60%, 76% 73%, 82% 94%, 18% 94%, 24% 73%, 20% 60%, 8% 57%, 8% 43%, 19% 38%);
}
.wheel-hub .mv-wheel-diagram-gt3 .mv-wheel-stripe {
  left: 46%; top: 32%; width: 8%; height: 12%; background: #131920; border: 1px solid #526374;
}
.wheel-hub .mv-wheel-point {
  position: absolute; display: grid; place-items: center; width: 6%; aspect-ratio: 1;
  min-height: 0; padding: 0; transform: translate(-50%, -50%);
  border-radius: 50%; background: #18242e; gap: 0;
  font: 650 clamp(8px, 2.45cqw, 14px)/1 system-ui, sans-serif;
}
.wheel-hub .mv-wheel-paddle { width: 9%; aspect-ratio: 1.35; border-radius: 6px; background: #435465; }
.wheel-hub .mv-wheel-point img { width: 78%; height: auto; }
.wheel-hub .mv-wheel-point[aria-pressed="true"] { border-color: #b6eaff; background: #26607c; box-shadow: 0 0 0 2px #9ddcf6; }
.wheel-hub .mv-button-detail { flex: 1 1 12rem; min-width: 0; }
.wheel-hub .mv-button-detail p { overflow-wrap: anywhere; }
.wheel-hub .mv-button-detail button { margin-top: .65rem; }
.wheel-hub .mv-icon-changed { display: block; margin-top: .2rem; color: #ace4fa; font-size: .85em; }
.wheel-hub .mv-edit-actions { display: flex; align-items: center; justify-content: end; gap: .4rem; }
.wheel-hub .mv-edit, .wheel-hub .mv-remove-button { height: 2rem; min-height: 2rem; }
.wheel-hub .mv-edit { min-width: 5rem; padding: .15rem .5rem; background: #402d5e; border-color: #856aa7; color: #f4eaff; }
.wheel-hub .mv-edit:hover:not(:disabled), .wheel-hub .mv-edit[aria-expanded="true"] { background: #563c79; }
.wheel-hub .mv-remove-button { display: grid; place-items: center; width: 2rem; padding: 0; }
.wheel-hub .mv-remove-button svg { width: 1rem; height: 1rem; }
.wheel-hub .mv-danger { color: #ffdcdf; background: #552a35; border-color: #a66b78; }
.wheel-hub .mv-danger:hover:not(:disabled) { background: #713744; }
.wheel-hub .mv-icon { display: block; margin-inline: auto; filter: invert(1); }
.wheel-hub .mv-profile-form { display: flex; align-items: end; flex-wrap: wrap; gap: .75rem; }
.wheel-hub .mv-editor .mv-fields { margin: .2rem 0; }
.wheel-hub ul { margin: 0; padding-left: 1.2rem; }
.wheel-hub kbd, .wheel-hub code { font: 13px ui-monospace, monospace; color: #ccdae7; }
@media (max-width: 42rem) { .wheel-hub th, .wheel-hub td { padding-inline: .45rem; } }
`

export function mountWheelPanel(root, {
  getDevices, settings, iconUrl, simulated = false, inOptions = false, onLanguageChange, requestBindings,
  listenForButton, simulateButton,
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
  let identification
  let inspectedId
  let editorProfileId = settings.ids()[0]
  let editId
  let draft
  let buttonDraft
  let creation = { base: "", name: "" }
  let pendingAction
  let message = []
  let language = settings.language()
  onLanguageChange?.(language)

  function isCompatible(device, profile) {
    return device.compatible.includes(profile.base)
  }

  function stopIdentification() {
    if (!identification) return
    const { timer, stop } = identification
    identification = undefined
    clearTimeout(timer)
    stop?.()
  }

  function inspectButton(id, focus, received = false) {
    stopIdentification()
    inspectedId = id
    message = received ? ["identified"] : []
    render(focus)
  }

  function identifyButton(device) {
    if (identification) {
      stopIdentification()
      message = []
      render("identify")
      return
    }

    const capture = { device: device.id }
    identification = capture
    inspectedId = undefined
    message = ["identifyWaiting"]
    try {
      const stop = listenForButton(device.id, id => {
        if (identification === capture) inspectButton(id, "identify", true)
      })
      if (identification !== capture) {
        stop()
        return
      }
      capture.stop = stop
      capture.timer = setTimeout(() => {
        stopIdentification()
        message = ["identifyTimeout"]
        render("identify")
      }, 15000)
    } catch {
      stopIdentification()
      message = ["identifyUnavailable"]
    }
    render("identify")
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
      const added = profile?.added?.[row.id]
      const inscription = added ? row.inscription : displayInscription(row.inscription, language)
      const caption = element("th", inscription)
      caption.scope = "row"
      const identifier = element("td", undefined, "mv-button-id")
      identifier.append(element("code", buttonId(row.id) === undefined ? "—" : buttonFileStem(row.id)))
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
      stopIdentification()
      inspectedId = undefined
      message = []
      status.textContent = ""
      deviceId = device?.id
      deviceKey = device?.key
      selected = undefined
    }
    const refresh = button(t.refresh, () => {
      if (requestBindings) requestBindings()
      else render("refresh")
    })
    focused.refresh = refresh
    if (!device) {
      note.textContent = t.noWheel
      fields.append(refresh)
      return
    }
    const compatible = profile => isCompatible(device, profile)
    const stored = settings.selected(device.key)
    const savedProfile = settings.profile(stored)
    const active = savedProfile && compatible(savedProfile) ? stored : ""
    const profileId = selected ?? active
    const profile = settings.profile(profileId || device.defaultPack)
    const usable = profile && compatible(profile)

    const deviceSelect = select(t.controller, devices.map(item => [item.id, item.name]), deviceId, value => {
      stopIdentification()
      inspectedId = undefined
      const next = devices.find(item => item.id === value)
      deviceId = next.id
      deviceKey = next.key
      selected = undefined
      message = []
      render("device")
    })
    const automatic = settings.profile(device.defaultPack)
    const automaticLabel = automatic ? t.automatic + " · " + automatic.name : t.automaticProfile
    const assignmentSelect = select(t.profile, [["", automaticLabel], ...settings.ids().map(id => {
      const item = settings.profile(id)
      return [id, item.name, !compatible(item)]
    })], profileId, value => {
      stopIdentification()
      inspectedId = undefined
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
    note.textContent = notes.join(" ")
    const displayedDevice = { ...device, ...device.byPack?.[profile?.base] }
    const rowProfile = usable ? profile : undefined
    if (inspectedId !== undefined) displayedDevice.buttons = [...(displayedDevice.buttons ?? []), inspectedId]
    const rows = rowsForWheel(displayedDevice, rowProfile)
    const basePack = rowProfile && packs[rowProfile.base]
    if (device.compatible.length) {
      const identify = element("div", undefined, "mv-identify")
      const trigger = button(identification ? t.identifyCancel : t.identify, () => identifyButton(device))
      trigger.disabled = !listenForButton
      identify.append(trigger)
      if (!listenForButton) identify.append(element("p", t.identifyUnavailable, "mv-note"))
      focused.identify = trigger
      if (identification && simulateButton) {
        const sample = displayedDevice.bindings.flatMap(binding => binding.controls)
          .find(control => control.device === device.id && Object.hasOwn(basePack?.diagram.points ?? {}, control.id))
        identify.append(button(t.simulateButton, () =>
          simulateButton(device.id, sample && buttonFileStem(sample.id))))
        let free = 30
        while (rows.some(row => row.id === String(free))) free++
        identify.append(button(t.simulateUnassigned, () => simulateButton(device.id, buttonFileStem(String(free)))))
      }
      details.append(identify)
    } else if (identification) {
      stopIdentification()
      message = []
      status.textContent = ""
    }

    const inspected = rows.find(row => row.id === inspectedId)
    if (basePack || inspected) {
      const tools = element("div", undefined, "mv-wheel-tools")
      if (basePack) tools.append(renderWheelMap(rows, basePack, t, focused))
      if (inspected) tools.append(renderButtonDetail(inspected, rowProfile, profileId, device, t))
      details.append(tools)
    }
    if (!rows.length) return

    tableFor(rows, rowProfile, t, [t.actions], (tr, _body, row) => {
      const actions = element("td")
      actions.append(assignedActions(row, device, t))
      if (row.id === inspectedId) tr.classList.add("mv-row-selected")
      tr.append(actions)
    })
  }

  function assignedActions(row, device, t) {
    if (!row.actions.length) {
      const available = device.bindingsAvailable && buttonId(row.id) !== undefined
      return element("span", available ? t.unassigned : t.unavailable, "mv-note")
    }
    const list = element("ul")
    for (const { action, combination } of row.actions) {
      const item = element("li", action)
      if (combination.length) item.append(element("br"), element("kbd", combination.join(" + ")))
      list.append(item)
    }
    return list
  }

  function renderWheelMap(rows, { name, diagram: { shape, points } }, t, focused) {
    const map = element("figure", undefined, "mv-wheel-map")
    const caption = element("figcaption", t.wheelDiagram(name))
    const diagram = element("div", undefined, `mv-wheel-diagram mv-wheel-diagram-${shape}`)
    for (const part of ["rim", "spokes", "stripe"]) {
      const shape = element("span", undefined, "mv-wheel-" + part)
      shape.setAttribute("aria-hidden", "true")
      diagram.append(shape)
    }
    for (const row of rows) {
      if (!Object.hasOwn(points, row.id)) continue
      const [x, y, kind] = points[row.id]
      const key = "point-" + row.id
      const point = button(undefined, () => inspectButton(row.id, key), "mv-wheel-point")
      if (kind === "paddle") point.classList.add("mv-wheel-paddle")
      point.style.left = x + "%"
      point.style.top = y + "%"
      point.title = displayInscription(row.inscription, language)
      point.setAttribute("aria-label", point.title)
      point.setAttribute("aria-pressed", String(row.id === inspectedId))
      setChoiceContent(point, row.icon ? "" : row.label, row.icon)
      diagram.append(point)
      focused[key] = point
    }
    map.append(caption, diagram)
    return map
  }

  function renderButtonDetail(row, profile, profileId, device, t) {
    const detail = element("section", undefined, "mv-button-detail")
    const title = profile?.added?.[row.id] ? row.inscription : displayInscription(row.inscription, language)
    const identifier = element("p")
    if (buttonId(row.id) === undefined) identifier.textContent = t.unknownButtonId
    else identifier.append(element("code", buttonFileStem(row.id)))
    detail.append(element("h2", title), identifier, assignedActions(row, device, t))
    if (!profile) return detail

    const inProfile = Object.hasOwn(profile.buttons, row.id)
    const custom = settings.customIds().includes(profileId)
    const label = inProfile ? t.changePictogram : t.addButton
    detail.append(button(custom ? label : t.customizeButton, () => {
      clearDraft()
      pendingAction = undefined
      if (custom) {
        editorProfileId = profileId
        screen = "editor"
        render(openButtonEditor(row.id, profile))
      } else {
        creation = { base: profile.base, name: "", control: row.id }
        screen = "create"
        render("createName")
      }
    }))
    return detail
  }

  function openButtonEditor(id, profile) {
    if (!Object.hasOwn(profile.buttons, id)) {
      buttonDraft = { control: buttonFileStem(id), label: "", icon: "" }
      return "buttonForm"
    }
    editId = id
    const added = profile.added[id]
    if (added) {
      buttonDraft = { label: added.label, icon: added.icon ?? "" }
      return "buttonForm"
    }
    draft ??= { ...profile.icons }
    return "icon"
  }

  function clearDraft() {
    editId = draft = buttonDraft = undefined
  }

  function saveIcons(icons, focus = "editorProfile") {
    finishEdit(settings.updateIcons(editorProfileId, icons), focus)
  }

  function finishEdit(persisted, focus) {
    clearDraft()
    message = [persisted ? "saved" : "savedForSession"]
    render(focus)
  }

  function textField(caption, value, update) {
    const label = element("label", caption)
    const input = element("input")
    if (inOptions) input.setAttribute("bng-nav-item", "")
    input.type = "text"
    input.required = true
    input.value = value
    input.addEventListener("input", () => {
      input.setCustomValidity("")
      update(input.value)
    })
    label.append(input)
    return { label, input }
  }

  function renderCreation(t, focused) {
    const form = element("form", undefined, "mv-profile-form")
    const quick = creation.control !== undefined
    const base = quick ? undefined : select(t.template, [["", t.chooseTemplate, true], ...settings.baseIds().map(id =>
      [id, settings.profile(id).name])], creation.base, value => { creation.base = value })
    const { label, input } = textField(t.profileName, creation.name, value => { creation.name = value })
    focused.createName = input
    input.maxLength = 48
    const submit = element("button", t.create, "mv-primary")
    submit.type = "submit"
    if (inOptions) submit.setAttribute("bng-nav-item", "")
    if (quick) form.append(element("p", t.basedOn(settings.profile(creation.base).name)))
    else form.append(base.field)
    form.append(label, submit, button(t.cancel, () => {
      creation = { base: "", name: "" }
      screen = quick ? "assign" : "editor"
      render(screen)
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
      const control = creation.control
      creation = { base: "", name: "" }
      screen = "editor"
      clearDraft()
      message = [created.persisted ? "created" : "createdForSession"]
      if (quick) selected = created.id
      render(quick ? openButtonEditor(control, settings.profile(created.id)) : "editorProfile")
    })
    fields.append(form)
  }

  function iconChoices(excluded) {
    return Object.entries(iconCatalog)
      .filter(([id]) => id !== excluded)
      .map(([id, text]) => [id, displayInscription(text, language), false, id])
      .sort((left, right) => left[1].localeCompare(right[1], language))
  }

  function renderButtonForm(t, focused, profile) {
    const adding = editId === undefined
    const form = element("form", undefined, "mv-profile-form")
    const { label, input } = textField(t.buttonLabel, buttonDraft.label, value => { buttonDraft.label = value })
    input.maxLength = 48
    let controlInput
    if (adding) {
      const control = textField(t.buttonId, buttonDraft.control, value => { buttonDraft.control = value })
      controlInput = control.input
      controlInput.placeholder = "button12"
      const detected = new Set()
      for (const device of getDevices(language)) {
        if (!isCompatible(device, profile)) continue
        const displayed = device.byPack?.[profile.base] ?? device
        for (const id of displayed.buttons ?? []) {
          if (!Object.hasOwn(profile.buttons, id)) detected.add(id)
        }
      }
      if (detected.size) {
        const codes = [...detected].sort((a, b) => a.localeCompare(b, language, { numeric: true }))
        const picker = select(t.detectedButtons,
          [["", t.chooseButton, true], ...codes.map(id => [id, buttonFileStem(id)])], buttonId(buttonDraft.control), id => {
            buttonDraft.control = controlInput.value = buttonFileStem(id)
            controlInput.setCustomValidity("")
            input.focus()
          })
        form.append(picker.field)
      }
      form.append(control.label)
    }
    const picker = select(t.icon, [["", t.noIcon], ...iconChoices()], buttonDraft.icon, value => { buttonDraft.icon = value })
    const save = element("button", adding ? t.addButton : t.save, "mv-primary")
    save.type = "submit"
    if (inOptions) save.setAttribute("bng-nav-item", "")
    form.append(label, picker.field, save, button(t.cancel, () => {
      const focus = adding ? "addButton" : "edit-" + editId
      clearDraft()
      render(focus)
    }))
    form.addEventListener("submit", event => {
      event.preventDefault()
      const id = editId ?? buttonId(buttonDraft.control)
      if (adding && (id === undefined || Object.hasOwn(profile.buttons, id))) {
        controlInput.setCustomValidity(id === undefined ? t.invalidButtonId : t.duplicateButton)
        controlInput.reportValidity()
        return
      }
      if (!buttonDraft.label.trim()) {
        input.setCustomValidity(t.invalidButtonLabel)
        input.reportValidity()
        return
      }
      const persisted = settings.saveButton(editorProfileId, id, buttonDraft.label, buttonDraft.icon, !adding)
      if (persisted !== undefined) finishEdit(persisted, "edit-" + id)
    })
    focused.buttonForm = buttonDraft.control && buttonId(buttonDraft.control) !== undefined ? input : controlInput ?? input
    return form
  }

  function appendRowEditor(body, form) {
    const editor = element("tr", undefined, "mv-editor")
    const cell = element("td")
    cell.colSpan = 5
    cell.append(form)
    editor.append(cell)
    body.append(editor)
  }

  function renderEditor(t, focused) {
    const profile = settings.profile(editorProfileId)
    const isCustom = settings.customIds().includes(editorProfileId)
    const base = settings.profile(profile.base)
    const profileSelect = select(t.profile, settings.ids().map(id =>
      [id, settings.profile(id).name]), editorProfileId, value => {
      editorProfileId = value
      pendingAction = undefined
      clearDraft()
      message = []
      render("editorProfile")
    })
    fields.append(profileSelect.field)
    focused.editorProfile = profileSelect.control
    if (isCustom && !pendingAction && editId === undefined && !buttonDraft) {
      const add = button(t.addButton, () => {
        buttonDraft = { control: "", label: "", icon: "" }
        message = []
        render("buttonForm")
      }, "mv-primary")
      const reset = button(t.resetIcons, () => {
        pendingAction = "reset"
        render("cancelAction")
      })
      reset.disabled = Object.keys(profile.icons).length === 0
      const remove = button(t.removeProfile, () => {
        pendingAction = "remove"
        render("cancelAction")
      }, "mv-danger")
      fields.append(add, reset, remove)
      Object.assign(focused, { addButton: add, reset, remove })
    }
    if (buttonDraft && editId === undefined) fields.append(renderButtonForm(t, focused, profile))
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
    note.textContent = isCustom ? t.basedOn(base.name) : t.readOnlyProfile

    const rows = rowsForWheel({ bindings: [] }, { ...profile, icons: draft ?? profile.icons })
    if (!isCustom) {
      tableFor(rows, profile, t)
      return
    }
    tableFor(rows, profile, t, [t.editColumn, "mv-edit-column"], (tr, body, row, inscription) => {
      const editing = row.id === editId
      const added = profile.added[row.id]
      const baseIcon = base.buttons[row.id]?.icon
      const changed = !added && row.icon !== baseIcon
      const edit = button(t.edit, () => {
        render(openButtonEditor(row.id, profile))
      }, "mv-edit")
      edit.setAttribute("aria-label", (added ? t.editButton : t.editIcon) + " " + inscription)
      edit.setAttribute("aria-expanded", String(editing))
      edit.disabled = Boolean(pendingAction || buttonDraft || (added && editId !== undefined))
      focused["edit-" + row.id] = edit
      const editCell = element("td", undefined, "mv-edit-column")
      const actions = element("div", undefined, "mv-edit-actions")
      actions.append(edit)
      editCell.append(actions)
      tr.append(editCell)
      if (added && editId === undefined && !pendingAction && !buttonDraft) {
        const remove = button(undefined, () => {
          finishEdit(settings.removeButton(editorProfileId, row.id), "addButton")
        }, "mv-danger mv-remove-button")
        remove.title = t.removeButton
        remove.setAttribute("aria-label", `${t.removeButton} · ${inscription}`)
        const svgNamespace = "http://www.w3.org/2000/svg"
        const icon = doc.createElementNS(svgNamespace, "svg")
        icon.setAttribute("viewBox", "0 0 24 24")
        icon.setAttribute("aria-hidden", "true")
        const path = doc.createElementNS(svgNamespace, "path")
        path.setAttribute("d", "M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5")
        path.setAttribute("fill", "none")
        path.setAttribute("stroke", "currentColor")
        path.setAttribute("stroke-width", "1.75")
        path.setAttribute("stroke-linecap", "round")
        path.setAttribute("stroke-linejoin", "round")
        icon.append(path)
        remove.append(icon)
        actions.append(remove)
      }
      if (changed) {
        tr.querySelector(".mv-artwork").append(element("span", t.changedIcon, "mv-icon-changed"))
        if (editId === undefined && !pendingAction && !buttonDraft) {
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
      if (added) {
        appendRowEditor(body, renderButtonForm(t, focused, profile))
        return
      }
      const picker = select(t.iconFor + " " + inscription,
        [["", t.packIcon, false, baseIcon], ...iconChoices(baseIcon)], draft[row.id] ?? "", value => {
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
      appendRowEditor(body, form)
    })
  }

  function render(focus) {
    releaseTextInput()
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
        stopIdentification()
        if (creation.control !== undefined) creation = { base: "", name: "" }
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
    status.textContent = message[0] === "identified" ? t.identified(buttonFileStem(inspectedId)) : message.map(key => t[key]).join(" ")
    if (screen === "assign") renderAssignment(t, focused)
    else if (screen === "editor") renderEditor(t, focused)
    else renderCreation(t, focused)
    for (const [key, node] of Object.entries(focused)) node.dataset.wheelFocus = key
    focused[focus]?.focus()
  }

  function releaseTextInput() {
    const active = doc.activeElement
    if (content.contains(active) && active.matches(".mv-profile-form input")) active.blur()
  }

  render()
  return {
    refresh: render,
    refreshAssignments() {
      if (screen === "assign") {
        const active = doc.activeElement
        render(content.contains(active) ? active.dataset?.wheelFocus : undefined)
      }
    },
    stopIdentification() {
      stopIdentification()
      message = []
      inspectedId = undefined
    },
    dispose() { stopIdentification(); releaseTextInput(); style.remove(); content.remove() },
  }
}
