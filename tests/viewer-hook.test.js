import assert from "node:assert/strict"
import { registerHooks } from "node:module"
import { test } from "node:test"
import { attachViewerHook } from "../src/viewer-hook.js"

function makeStore() {
  const viewer = Object.freeze({ control: "7", devName: "wheel9", imagePack: "fanatec_generic" })
  return {
    viewer,
    controllers: { wheel9: { vidpid: "00200EB7" } },
    makeViewerObj(options, extra) {
      assert.equal(this.viewer, viewer)
      assert.deepEqual(options, { action: "horn" })
      assert.equal(extra, "extra")
      return this.viewer
    },
  }
}

function read(store) {
  return store.makeViewerObj({ action: "horn" }, "extra")
}

test("le point d’entrée charge une seule fois, décharge et recharge", async () => {
  const key = Symbol.for("test.fanatec.controls")
  const store = makeStore()
  const original = store.makeViewerObj
  const bridgeKey = Symbol.for("test.fanatec.bridge")
  const listeners = new Set()
  globalThis[key] = () => store
  globalThis[bridgeKey] = () => ({
    events: {
      on: (_event, handler) => listeners.add(handler),
      off: (_event, handler) => listeners.delete(handler),
    },
  })
  const resolver = registerHooks({
    resolve(specifier, context, nextResolve) {
      if (specifier === "@/services/controls") {
        return nextResolve(`data:text/javascript,export default globalThis[Symbol.for("test.fanatec.controls")]`, context)
      }
      if (specifier === "@/services") {
        return nextResolve("data:text/javascript,export const $translate = { instant: value => value }", context)
      }
      if (specifier === "vue") {
        return nextResolve("data:text/javascript,export const shallowReactive = value => value", context)
      }
      if (specifier === "@/bridge") {
        return nextResolve(`data:text/javascript,export const useBridge = globalThis[Symbol.for("test.fanatec.bridge")]`, context)
      }
      if (specifier === "@/assets/fonts/bngIcons/bngIcons.js") {
        return nextResolve("data:text/javascript,export const icons = {}", context)
      }
      return nextResolve(specifier, context)
    },
  })
  try {
    const { onLoad, onUnload } = await import("../src/index.js")
    onLoad()
    const patched = store.makeViewerObj
    onLoad()
    assert.equal(store.makeViewerObj, patched)
    assert.equal(listeners.size, 1)
    assert.equal(read(store).control, "1")
    onUnload()
    onUnload()
    assert.equal(store.makeViewerObj, original)
    assert.equal(listeners.size, 0)
    assert.equal(read(store), store.viewer)
    onLoad()
    assert.equal(read(store).control, "1")
    onUnload()
    assert.equal(store.makeViewerObj, original)
  } finally {
    resolver.deregister()
    delete globalThis[key]
    delete globalThis[bridgeKey]
  }
})

test("la chaîne d’interceptions préserve une fonction tierce installée ensuite", () => {
  const store = makeStore()
  const detach = attachViewerHook(store)
  const patched = store.makeViewerObj
  assert.equal(attachViewerHook(store), undefined)
  const external = function (...args) {
    return patched.apply(this, args)
  }
  store.makeViewerObj = external
  assert.equal(attachViewerHook(store), undefined)
  assert.equal(read(store).control, "1")
  detach()
  assert.equal(store.makeViewerObj, external)
  assert.equal(read(store), store.viewer)
  attachViewerHook(store)()
  assert.equal(store.makeViewerObj, external)
})

test("le filtrage relit les périphériques après chaque mise à jour du store", () => {
  const store = makeStore()
  const controllers = store.controllers
  store.controllers = {}
  const detach = attachViewerHook(store)
  assert.equal(read(store), store.viewer)
  store.controllers = controllers
  assert.equal(read(store).control, "1")
  detach()
})

test("le cycle du hook crée et retire le rendu des pictogrammes exactement une fois", () => {
  const store = makeStore()
  let mounted = 0
  let disposed = 0
  const options = {
    createPictograms() {
      mounted++
      return { classFor: () => "icon", dispose: () => disposed++ }
    },
  }

  const detach = attachViewerHook(store, options)
  assert.equal(attachViewerHook(store, options), undefined)
  assert.deepEqual(read(store).controlSegments, [{ value: "1", class: "icon" }])
  detach()
  detach()
  assert.equal(mounted, 1)
  assert.equal(disposed, 1)
  assert.equal(read(store), store.viewer)
})

test("le pictogramme du profil actif est résolu pour chaque affichage", () => {
  const store = makeStore()
  let override
  const stop = attachViewerHook(store, {
    iconOverride(device, id, pack) {
      assert.deepEqual([device, id, pack], ["wheel9", "7", "fanatec_generic"])
      return override
    },
    createPictograms: () => ({ classFor: (id, icon) => icon ?? id, dispose() {} }),
  })
  assert.equal(read(store).controlSegments[0].class, "7")
  override = "pack-cam"
  assert.deepEqual(read(store).controlSegments, [{ value: "1", class: "pack-cam" }])
  stop()
})
