import useControls from "@/services/controls"
import { attachViewerHook } from "./viewer-hook.js"

let detach

export function onLoad() {
  detach ??= attachViewerHook(useControls())
}

export function onUnload() {
  detach?.()
  detach = undefined
}
