import useControls from "@/services/controls"
import { shallowReactive } from "vue"
import { readBeamngWheels, wheelSelectionKey } from "./beamng-wheel-data.js"
import { mountPictograms, pictogramUrl } from "./pictograms.js"
import { attachViewerHook } from "./viewer-hook.js"
import { mountBeamngPanel } from "./wheel-panel.js"
import { openProfileSettings, p1Pack } from "./wheel-profiles.js"

let detach

export function onLoad() {
  if (detach) return
  const store = useControls()
  if (!store) return
  const settings = openProfileSettings(shallowReactive({ selected: {}, custom: {} }))
  const observedPacks = new WeakMap()
  const stopHook = attachViewerHook(store, {
    createPictograms: () => mountPictograms(shallowReactive(new Set())),
    iconOverride(device, id, pack) {
      observedPacks.set(store.controllers[device], pack)
      const profileId = settings.selected(wheelSelectionKey(store.controllers, device))
      const profile = settings.profile(profileId)
      if (profile?.base === p1Pack) return profile.icons[id]
    },
  })
  const stopPanel = mountBeamngPanel({
    getDevices: () => readBeamngWheels(store, observedPacks), settings, iconUrl: pictogramUrl,
  })
  detach = () => {
    stopPanel?.()
    stopHook?.()
  }
}

export function onUnload() {
  detach?.()
  detach = undefined
}
