import useControls from "@/services/controls"
import { $translate } from "@/services"
import { useBridge } from "@/bridge"
import { icons } from "@/assets/fonts/bngIcons/bngIcons.js"
import { shallowReactive } from "vue"
import { observeBeamngBindings, readBeamngWheels, wheelSelectionKey } from "./beamng-wheel-data.js"
import { mountControlsMenu } from "./beamng-wheel-ui.js"
import { mountPictograms, pictogramUrl } from "./pictograms.js"
import { attachViewerHook } from "./viewer-hook.js"
import { openProfileSettings } from "./wheel-profiles.js"

let detach

export function onLoad() {
  if (detach) return
  const store = useControls()
  if (!store) return
  const settings = openProfileSettings(shallowReactive({ selected: {}, custom: {} }))
  const observedPacks = new WeakMap()
  const stopHook = attachViewerHook(store, {
    createPictograms: () => mountPictograms(shallowReactive(new Set())),
    selectedPack(device, imagePack) {
      if (imagePack) observedPacks.set(store.controllers[device], imagePack)
      return settings.base(settings.selected(wheelSelectionKey(store.controllers, device)))
    },
    profileButton(device, id, _imagePack, pack) {
      return settings.button(settings.selected(wheelSelectionKey(store.controllers, device)), id, pack)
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
