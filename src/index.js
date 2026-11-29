import useControls from "@/services/controls"
import { shallowReactive } from "vue"
import { mountPictograms } from "./pictograms.js"
import { attachViewerHook } from "./viewer-hook.js"

let detach

export function onLoad() {
    detach ??= attachViewerHook(useControls(), {
        createPictograms: () => mountPictograms(shallowReactive(new Set())),
    })
}

export function onUnload() {
  detach?.()
  detach = undefined
}
