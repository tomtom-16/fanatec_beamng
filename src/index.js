import useControls from "@/services/controls"
import { $translate } from "@/services"
import { useBridge } from "@/bridge"
import { icons } from "@/assets/fonts/bngIcons/bngIcons.js"
import { shallowReactive } from "vue"
import { observeBeamngBindings, readBeamngWheels, wheelSelectionKey } from "./beamng-wheel-data.js"
import { mountControlsMenu } from "./beamng-wheel-ui.js"
import { mountPictograms, pictogramUrl } from "./pictograms.js"
import { attachViewerHook } from "./viewer-hook.js"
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
  const bridge = useBridge()
  let menu
  const bindings = observeBeamngBindings(bridge, () => menu?.refreshAssignments())
  menu = mountControlsMenu({
    getDevices: () => readBeamngWheels(store, bindings.snapshot, observedPacks, $translate.instant),
    requestBindings: bindings.request, settings, iconUrl: pictogramUrl, icons, bridge,
  })
  detach = () => {
    bindings.dispose()
    menu?.dispose()
    stopHook?.()
  }
}

export function onUnload() {
  detach?.()
  detach = undefined
}
