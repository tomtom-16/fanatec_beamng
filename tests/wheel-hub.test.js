import assert from "node:assert/strict"
import { test } from "node:test"
import { listenForWheelButton, observeBeamngBindings, readBeamngWheels, wheelSelectionKey } from "../src/beamng-wheel-data.js"
import { packs } from "../src/button-mapping.js"
import { attachViewerHook } from "../src/viewer-hook.js"
import { rowsForWheel } from "../src/wheel-bindings.js"
import { openProfileSettings, p1Pack, storageKey } from "../src/wheel-profiles.js"

const emptyState = () => ({ custom: {}, selected: {} })
const fanatec = { vidpid: "00200eb7", name: "Fanatec", imagePack: "fanatec_generic" }

test("l’identification accepte les boutons libres et directions du volant choisi et nettoie son écoute", () => {
  const handlers = new Map()
  const events = {
    on: (name, handler) => handlers.set(name, handler),
    off: (name, handler) => {
      assert.equal(handlers.get(name), handler)
      handlers.delete(name)
    },
  }
  const commands = []
  const presses = []
  const stop = listenForWheelButton(events, command => commands.push(command), "wheel1", id => presses.push(id))
  const receive = handlers.get("RawInputChanged")
  const press = { devName: "wheel1", control: "button30", controlType: "button", value: 1 }
  receive({ ...press, devName: "wheel0" })
  receive({ ...press, devName: "keyboard0" })
  receive({ ...press, control: "xaxis", controlType: "axis" })
  receive({ ...press, controlType: "axis" })
  receive({ ...press, value: 0 })
  receive({ ...press, value: NaN })
  receive(press)
  receive({ ...press, control: "upov", controlType: "pov" })
  assert.deepEqual(presses, ["30", "upov"])
  stop()
  assert.equal(handlers.size, 0)
  assert.match(commands[0], /setForwardRawEvents\(true\)/)
  assert.match(commands[1], /setForwardRawEvents\(false\)/)
  assert.throws(() => listenForWheelButton(events, () => { throw new Error("Pont indisponible") }, "wheel1", () => {}))
  assert.equal(handlers.size, 0)
})

test("les schémas utilisent les identifiants de leur pack et survivent à la création d’un profil", () => {
  const settings = openProfileSettings(emptyState(), () => undefined)
  for (const [base, { diagram, buttons, aliases }] of Object.entries(packs)) {
    // Sur l’ESX, LB et RB désignent les palettes en mode Xbox.
    const expected = Object.keys(buttons).filter(id => base !== "moza-esx" || !["lb", "rb"].includes(id))
    assert.deepEqual(Object.keys(diagram.points).sort(), expected.sort(), base)
    if (aliases) {
      assert.equal(diagram.points[aliases["shift-down"]][2], "paddle")
      assert.equal(diagram.points[aliases["shift-up"]][2], "paddle")
    }
    const { id } = settings.create(base, "Circuit")
    assert.deepEqual(settings.profile(id).diagram, diagram)
  }
})

test("les boutons ajoutés sont propres au profil et rejoignent leurs affectations existantes", () => {
  const data = new Map()
  const getStorage = () => ({ getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) })
  const settings = openProfileSettings(emptyState(), getStorage)
  const { id } = settings.create(p1Pack, "Circuit")
  assert.equal(settings.saveButton(id, "button1", "Doublon"), undefined)
  assert.equal(settings.saveButton(id, "xaxis", "Axe"), undefined)
  assert.equal(settings.saveButton(id, "12", "  "), undefined)
  assert.equal(settings.saveButton(id, " BUTTON012 ", " Phares ", "pack-cam"), true)
  assert.equal(settings.saveButton(id, "12", "Doublon"), undefined)
  assert.equal(settings.saveButton(id, "99", "Radio"), true)

  const reloaded = openProfileSettings(emptyState(), getStorage)
  assert.equal(reloaded.profile(p1Pack).buttons[12], undefined)
  const device = { id: "wheel0", buttons: ["12"], bindings: [{ action: "Phares", controls: [{ device: "wheel0", id: "12" }] }] }
  const rows = rowsForWheel(device, reloaded.profile(id))
  assert.deepEqual(rows.filter(row => row.id === "12"), [{
    id: "12", inscription: "Phares", label: "Phares", icon: "pack-cam", actions: [{ action: "Phares", combination: [] }],
  }])
  assert.deepEqual(rows.find(row => row.id === "99").actions, [])
  assert.equal(reloaded.saveButton(id, "12", "Feux", "", true), true)
  assert.equal(reloaded.button(id, "12", p1Pack).icon, undefined)
  assert.equal(reloaded.removeButton(id, "12"), true)
  const final = openProfileSettings(emptyState(), getStorage).profile(id)
  assert.equal(final.buttons[12], undefined)
  assert.equal(final.buttons[99].label, "Radio")
})

test("le rendu des boutons ajoutés suit le profil actif et vérifie le volant, le pack et les axes", () => {
  const settings = openProfileSettings(emptyState(), () => undefined)
  const { id } = settings.create(p1Pack, "Circuit")
  const controllers = { wheel0: fanatec, wheel1: { ...fanatec, name: "Autre" }, wheel2: { ...fanatec, vidpid: "12345678" }, keyboard0: fanatec }
  const viewer = Object.freeze({ devName: "wheel0", imagePack: fanatec.imagePack, control: "12", labelIcon: "native" })
  const store = { controllers, makeViewerObj: value => value }
  settings.saveButton(id, "button12", "Phares", "pack-cam")
  let ready = false
  const stop = attachViewerHook(store, {
    profileButton(device, control) { return settings.button(settings.selected(wheelSelectionKey(controllers, device)), control, p1Pack) },
    createPictograms: () => ({ classFor: (_id, icon) => ready ? icon : undefined, dispose() {} }),
  })
  assert.equal(store.makeViewerObj(viewer), viewer)
  for (const device of ["wheel0", "wheel2"]) settings.select(wheelSelectionKey(controllers, device), id)
  assert.deepEqual(store.makeViewerObj(viewer), {
    devName: "wheel0", imagePack: fanatec.imagePack, control: "Phares", ownLabel: "Phares",
  })
  ready = true
  assert.deepEqual(store.makeViewerObj(viewer).controlSegments, [{ value: "Phares", class: "pack-cam" }])
  for (const overrides of [{ devName: "wheel1" }, { devName: "wheel2" }, { devName: "keyboard0" }, { imagePack: "other" }, { isAxis: true }]) {
    const other = { ...viewer, ...overrides }
    assert.equal(store.makeViewerObj(other), other)
  }
  settings.removeButton(id, "12")
  assert.equal(store.makeViewerObj(viewer), viewer)
  stop()
})

test("le choix de profil et ses pictogrammes sont mémorisés par volant", () => {
  const data = new Map()
  const getStorage = () => ({ getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) })
  const settings = openProfileSettings(emptyState(), getStorage)
  const fanatecKey = wheelSelectionKey({ wheel0: fanatec }, "wheel0")
  const mozaKey = '["wheel","0001ABCD","MOZA"]'
  const { id, persisted } = settings.create(p1Pack, "Circuit")
  assert.equal(persisted, true)
  assert.equal(settings.updateIcons(id, { 1: "pack-cam", 2: "inconnue", 99: "pack-cam" }), true)
  assert.equal(settings.language(), "fr")
  assert.equal(settings.setLanguage("en"), true)
  assert.equal(settings.setLanguage("es"), false)
  assert.equal(settings.select(fanatecKey, id), true)
  assert.equal(settings.select(mozaKey, "moza-es"), true)
  assert.equal(settings.select("session-1", p1Pack), false)
  assert.equal(settings.selected("session-1"), p1Pack)

  const reloaded = openProfileSettings(emptyState(), getStorage)
  assert.equal(reloaded.language(), "en")
  assert.equal(reloaded.selected(wheelSelectionKey({ wheel4: fanatec }, "wheel4")), id)
  assert.equal(reloaded.selected(mozaKey), "moza-es")
  assert.equal(reloaded.selected("session-1"), undefined)
  assert.deepEqual(reloaded.profile(id).icons, { 1: "pack-cam" })
  assert.equal(reloaded.select(fanatecKey, ""), true)
  assert.equal(openProfileSettings(emptyState(), getStorage).selected(fanatecKey), undefined)
  assert.ok(data.has(storageKey))
})

test("deux volants indiscernables reçoivent des clés temporaires distinctes", () => {
  const hardware = { wheel0: fanatec, wheel1: { ...fanatec }, keyboard0: fanatec }
  const first = wheelSelectionKey(hardware, "wheel0")
  assert.match(first, /^session-/)
  assert.equal(wheelSelectionKey(hardware, "wheel0"), first)
  assert.notEqual(wheelSelectionKey(hardware, "wheel1"), first)
  assert.notEqual(wheelSelectionKey({ ...hardware, wheel0: { ...fanatec } }, "wheel0"), first)
  assert.equal(wheelSelectionKey(hardware, "keyboard0"), undefined)
})

test("le retour aux icônes de base conserve le profil et ses associations après rechargement", () => {
  const data = new Map()
  const getStorage = () => ({ getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) })
  const key = wheelSelectionKey({ wheel0: fanatec }, "wheel0")
  const id = "custom-circuit"
  data.set(storageKey, JSON.stringify({
    custom: { [id]: { name: "Circuit", base: p1Pack, icons: { 0: "pack-cam", 1: "button1", 2: "pack-s1" } } },
    selected: { [key]: id },
  }))
  const settings = openProfileSettings(emptyState(), getStorage)
  assert.deepEqual(settings.profile(id).icons, { 0: "pack-cam", 2: "pack-s1" })
  settings.updateIcons(id, { 0: "button0", 2: "pack-s1" })
  assert.deepEqual(openProfileSettings(emptyState(), getStorage).profile(id).icons, { 2: "pack-s1" })
  settings.updateIcons(id, {})
  const reloaded = openProfileSettings(emptyState(), getStorage)
  assert.equal(reloaded.selected(key), id)
  assert.equal(reloaded.profile(id).name, "Circuit")
  assert.equal(reloaded.profile(id).base, p1Pack)
  assert.deepEqual(reloaded.profile(id).icons, {})
  assert.deepEqual(rowsForWheel({ bindings: [] }, reloaded.profile(id)),
    rowsForWheel({ bindings: [] }, reloaded.profile(p1Pack)))
})

test("la suppression ne retire que le profil personnalisé choisi et ses associations", () => {
  const data = new Map()
  const getStorage = () => ({ getItem: key => data.get(key), setItem: (key, value) => data.set(key, value) })
  const settings = openProfileSettings(emptyState(), getStorage)
  const { id: toRemove } = settings.create(p1Pack, "Circuit")
  const { id: toKeep } = settings.create(p1Pack, "Route")
  const first = '["wheel","00200EB7","A"]'
  const second = '["wheel","00200EB7","B"]'
  const third = '["wheel","00200EB7","C"]'
  settings.select(first, toRemove)
  settings.select(second, toRemove)
  settings.select(third, toKeep)
  settings.select("session-1", toRemove)
  settings.setLanguage("en")

  assert.equal(settings.remove(p1Pack), undefined)
  assert.equal(settings.remove(toRemove), true)
  assert.equal(settings.remove(toRemove), undefined)
  assert.equal(settings.selected("session-1"), undefined)
  const reloaded = openProfileSettings(emptyState(), getStorage)
  assert.deepEqual(reloaded.customIds(), [toKeep])
  assert.equal(reloaded.language(), "en")
  assert.equal(reloaded.selected(first), undefined)
  assert.equal(reloaded.selected(second), undefined)
  assert.equal(reloaded.selected(third), toKeep)
  assert.equal(reloaded.profile(p1Pack).base, p1Pack)
})

test("la vue reçoit les affectations actives à l’ouverture ou à l’actualisation", async () => {
  const listeners = new Map()
  const store = { controllers: { wheel0: { ...fanatec, imagePack: undefined } } }
  const data = { bindings: [{ devname: "wheel0", contents: { imagePack: "fanatec_generic", bindings: {} } }] }
  const notifications = []
  const updates = []
  const source = observeBeamngBindings({
    events: {
      on: (event, handler) => listeners.set(event, handler),
      off(event, handler) {
        assert.equal(listeners.get(event), handler)
        listeners.delete(event)
      },
    },
    lua: { extensions: { core_input_bindings: { notifyUI(reason) {
      notifications.push(reason)
      listeners.get("InputBindingsChanged")(data)
    } } } },
  }, () => updates.push(readBeamngWheels(store, source.snapshot)[0]))
  assert.equal(readBeamngWheels(store, source.snapshot)[0].bindingsAvailable, false)
  await source.request()
  assert.deepEqual(notifications, ["Wheel Hub"])
  assert.equal(updates[0].bindingsAvailable, true)
  assert.equal(updates[0].defaultPack, p1Pack)
  assert.deepEqual(updates[0].bindings, [])

  listeners.get("InputBindingsChanged")({
    bindings: [{ devname: "wheel0", contents: { bindings: [{ action: "horn", control: "button1" }] } }],
  })
  assert.equal(updates[1].bindings[0].action, "horn")
  source.dispose()
  assert.equal(listeners.size, 0)
})

test("la vue inverse les associations actives, garde les combinaisons et ignore les axes", () => {
  const combined = { action: "reset", control: "modifier1 BUTTON1" }
  const store = {
    controllers: {
      wheel0: { ...fanatec, controls: { xaxis: { control_type: "axis" } } },
      wheel1: fanatec,
      keyboard0: {},
    },
    findBindingForAction(action, device) {
      if (device) return
      if (action === "customModifier1") return { devName: "keyboard0", control: "lshift" }
      if (action === "customModifier2") return { devName: "wheel0", control: "button2" }
    },
  }
  const data = {
    actions: { reset: { title: "ui.reset" }, horn: {}, extra: {}, steer: {}, camera: {} },
    bindings: [
      { devname: "wheel0", contents: { bindings: {
        1: combined, 2: combined, 3: { action: "horn", control: "button1" },
        4: { action: "extra", control: "button99" }, 5: { action: "steer", control: "xaxis" },
        6: { action: "camera", control: "modifier3 button0" },
        7: { action: "autre_vehicule", control: "button0" },
      } } },
      { devname: "keyboard0", contents: { bindings: [{ action: "camera", control: "modifier2 c" }] } },
    ],
  }
  const [device, otherWheel] = readBeamngWheels(store, data, undefined, key => {
    assert.equal(key, "ui.reset")
    return "Réinitialiser"
  })
  const settings = openProfileSettings(emptyState(), () => undefined)
  const rows = rowsForWheel(device, settings.profile(device.defaultPack))
  assert.equal(device.bindingsAvailable, true)
  assert.equal(device.defaultPack, p1Pack)
  assert.equal(rows.length, 21)
  assert.deepEqual(rows.find(row => row.id === "1").actions, [
    { action: "Réinitialiser", combination: ["lshift", "VUE"] }, { action: "horn", combination: [] },
  ])
  assert.deepEqual(rows.find(row => row.id === "0").actions, [])
  assert.deepEqual(rows.find(row => row.id === "2").actions, [{ action: "camera", combination: ["!", "c"] }])
  assert.deepEqual(rows.find(row => row.id === "99").actions, [{ action: "extra", combination: [] }])
  assert.equal(otherWheel.bindingsAvailable, false)
  assert.deepEqual(otherWheel.bindings, [])
})

test("une panne de stockage laisse le réglage accessible pour la session", () => {
  const settings = openProfileSettings(emptyState(), () => { throw new Error("Stockage désactivé") })
  assert.equal(settings.setLanguage("en"), false)
  assert.equal(settings.language(), "en")
  const { id, persisted } = settings.create(p1Pack, "Session")
  assert.equal(persisted, false)
  assert.equal(settings.select('["wheel","00200EB7"]', id), false)
  assert.equal(settings.selected('["wheel","00200EB7"]'), id)
})

test("la création exige un modèle de base et la modification conserve le même profil", () => {
  const settings = openProfileSettings(emptyState(), () => undefined)
  assert.equal(settings.create("", "Circuit"), undefined)
  assert.equal(settings.create(p1Pack, "   "), undefined)
  assert.equal(settings.updateIcons(p1Pack, { 1: "pack-cam" }), undefined)
  const { id } = settings.create("moza-es", " Circuit ")
  assert.equal(settings.create(id, "Copie"), undefined)
  assert.deepEqual(settings.profile(id).icons, {})
  assert.equal(settings.updateIcons(id, { n: "pack-cam" }), false)
  assert.deepEqual(settings.customIds(), [id])
  assert.equal(settings.profile(id).base, "moza-es")
  assert.equal(settings.profile(id).name, "Circuit")
  assert.deepEqual(settings.profile(id).icons, { 18: "pack-cam" })
  assert.deepEqual(settings.profile("moza-es").icons, {})
})

test("les packs choisis relient les boutons aux actions et au rendu natif de la base", () => {
  const settings = openProfileSettings(emptyState(), () => undefined)
  const controllers = {
    wheel0: fanatec,
    wheel1: { ...fanatec, name: "CSL DD", imagePack: "ps_wheel_fanatec" },
    joystick0: { name: "MOZA R3", vidpid: "0005346e" },
    wheel2: { name: "MOZA R5", vidpid: "0004346e" },
    xinput0: { name: "MOZA R3", vidpid: "0005346e" },
    joystick1: { name: "Pédales MOZA", vidpid: "0003346e" },
  }
  const store = { controllers, makeViewerObj: value => value }
  const profileFor = device => settings.selected(wheelSelectionKey(controllers, device))
  const stop = attachViewerHook(store, {
    selectedPack: device => settings.base(profileFor(device)),
    profileButton: (device, id, _imagePack, pack) => settings.button(profileFor(device), id, pack),
    createPictograms: () => ({ classFor: (_id, icon) => icon, dispose() {} }),
  })
  const snapshot = { bindings: [
    { devname: "joystick0", contents: { bindings: [{ action: "Klaxon", control: "button22" }] } },
  ] }
  const devices = readBeamngWheels(store, snapshot)
  assert.deepEqual(devices.map(device => device.id), ["wheel0", "wheel1", "joystick0", "wheel2"])
  const r3 = devices.find(device => device.id === "joystick0")
  assert.deepEqual(r3.compatible, ["moza-es-lite", "moza-esx"])
  assert.equal(r3.defaultPack, undefined)
  const r3Input = { devName: r3.id, control: "22" }
  assert.equal(store.makeViewerObj(r3Input), r3Input)
  settings.select(r3.key, "moza-esx")
  const radio = rowsForWheel(r3, settings.profile(profileFor(r3.id))).find(row => row.id === "22")
  assert.equal(radio.label, "RADIO")
  assert.deepEqual(radio.actions, [{ action: "Klaxon", combination: [] }])
  assert.deepEqual(store.makeViewerObj(r3Input).controlSegments, [{ value: "RADIO", class: "pack-radio" }])
  settings.select(r3.key, "moza-es-lite")
  assert.equal(store.makeViewerObj({ ...r3Input, control: "button18" }).ownLabel, "N")
  settings.select(r3.key, "moza-es")
  assert.equal(store.makeViewerObj(r3Input), r3Input)
  const r5 = devices.find(device => device.id === "wheel2")
  settings.select(r5.key, "moza-es")
  assert.equal(store.makeViewerObj({ devName: r5.id, control: "button35" }).ownLabel, "START")

  for (const id of ["wheel0", "wheel1"]) {
    const controller = controllers[id]
    settings.select(wheelSelectionKey(controllers, id), "fanatec-csl-gt3")
    const input = { devName: id, control: "button1", imagePack: controller.imagePack, action: "Klaxon" }
    assert.equal(store.makeViewerObj(input).ownLabel, "A")
    assert.equal(store.makeViewerObj(input).action, "Klaxon")
    const rotary = { ...input, control: "button36" }
    const p1Only = { ...input, control: "button27" }
    assert.equal(store.makeViewerObj(rotary), rotary)
    assert.equal(store.makeViewerObj(p1Only), p1Only)
  }
  settings.select(wheelSelectionKey(controllers, "wheel0"), "")
  assert.equal(store.makeViewerObj({ devName: "wheel0", imagePack: fanatec.imagePack, control: "1" }).ownLabel, "VUE")
  for (const input of [{ ...r3Input, control: "upov" }, { ...r3Input, isAxis: true },
    { ...r3Input, devName: "xinput0" }, { ...r3Input, imagePack: "xbox" }]) {
    assert.equal(store.makeViewerObj(input), input)
  }
  stop()
})

test("la numérotation préserve les icônes historiques et les boutons ajoutés au même indice", () => {
  const id = "custom-moza"
  const saved = JSON.stringify({ custom: { [id]: {
    base: "moza-es", name: "Circuit", icons: { n: "pack-cam", upov: "pack-r" },
    added: { 18: { label: "Phares" } },
  } } })
  const settings = openProfileSettings(emptyState(), () => ({ getItem: () => saved, setItem() {} }))
  const profile = settings.profile(id)
  assert.deepEqual(profile.icons, { 18: "pack-cam", "physical-upov": "pack-r" })
  assert.equal(profile.buttons[18].label, "Phares")
  assert.equal(rowsForWheel({ bindings: [] }, profile).find(row => row.id === "18").icon, undefined)
  assert.equal(settings.saveButton(id, "18", "Feux", "", true), true)
  assert.equal(settings.removeButton(id, "18"), true)
  assert.equal(settings.button(id, "18", "moza-es").icon, "pack-cam")
})
