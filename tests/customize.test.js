import assert from "node:assert/strict"
import { test } from "node:test"
import { buttons } from "../src/button-mapping.js"
import { customize } from "../src/customize.js"

const controllers = {
  wheel0: { vidpid: "00200eb7" },
  wheel1: { vidpid: "00380EB7" },
  keyboard0: { vidpid: "00200EB7" },
  xinput0: { vidpid: "00200EB7" },
}

const target = (control, other = {}) => Object.freeze({
  control,
  devName: "wheel0",
  imagePack: "fanatec_generic",
  isAxis: false,
  ...other,
})

const expected = {
  0: "−", 1: "VUE", 2: "!", 3: "+", 4: "PAL+", 5: "PAL−", 6: "↓",
  7: "1", 8: "4", 9: "3", 10: "↑", 11: "2", 21: "VIT", 24: "CLIC", 26: "RAZ", 27: "CLÉ",
  rpov: "J→", lpov: "J←", dpov: "J↓", upov: "J↑",
}

test("les 20 inscriptions correspondent aux identifiants numériques, préfixés et POV", () => {
  assert.deepEqual(Object.fromEntries(Object.entries(buttons).map(([id, row]) => [id, row.label])), expected)
  for (const [id, label] of Object.entries(expected)) {
    const controls = /^\d+$/.test(id) ? [id, Number(id), `button${id}`, `BUTTON${id}`] : [id, id.toUpperCase()]
    for (const control of controls) {
      const result = customize(target(control), controllers)
      assert.equal(result.control, label, String(control))
      assert.equal(result.ownLabel, label, String(control))
    }
  }
})

test("le libellé suit le bouton physique et conserve les données graphiques et l’action", () => {
  const original = target("10", {
    imagePack: "fanatec_p1_v2",
    action: "horn",
    actionName: "horn",
    player: 0,
    icon: "steeringWheelCommon",
    labelIcon: "steeringWheelCommon",
    ownIcon: "example",
    special: true,
    controlSegments: Object.freeze([{ value: "10" }]),
  })
  const result = customize(original, controllers)
  const { controlSegments, ...rest } = original
  assert.deepEqual(result, { ...rest, control: "↑", ownLabel: "↑" })
  assert.equal(original.control, "10")
  assert.equal(original.controlSegments, controlSegments)
  assert.equal(original.ownLabel, undefined)
})

test("axes, autres appareils, autres packs et boutons inconnus gardent l’objet d’origine", () => {
  for (const input of [
    target("1", { isAxis: true }), target("xaxis"), target("button99"), target("constructor"),
    target(null), target(undefined), target("1", { devName: "wheel1" }),
    target("1", { devName: "wheel3" }), target("1", { devName: "keyboard0" }),
    target("1", { devName: "xinput0" }), target("1", { imagePack: "ps_wheel_fanatec" }),
    target("1", { imagePack: "ps" }), target("1", { imagePack: undefined }),
  ]) assert.equal(customize(input, controllers), input)

  const input = target("1")
  assert.equal(customize(input, undefined), input)
  assert.equal(customize(input, { wheel0: { vidpid: 42 } }), input)
})

test("les variantes et combinaisons conservent les branches intactes et les valeurs absentes", () => {
  const keyboard = target("1", { devName: "keyboard0" })
  const button = target("button9")
  const combination = Object.freeze({ multiControls: Object.freeze([keyboard, button, null, undefined]) })
  const variants = Object.freeze([combination, keyboard, undefined])
  const input = Object.freeze({ variants })
  const result = customize(input, controllers)
  assert.notEqual(result, input)
  assert.equal(result.variants[0].multiControls[0], keyboard)
  assert.equal(result.variants[0].multiControls[1].control, "3")
  assert.equal(result.variants[0].multiControls[2], null)
  assert.equal(result.variants[0].multiControls[3], undefined)
  assert.equal(result.variants[1], keyboard)
  assert.equal(result.variants[2], undefined)
  assert.equal(input.variants, variants)
  assert.equal(combination.multiControls[1], button)
  const unchanged = { multiControls: [keyboard, null] }
  assert.equal(customize(unchanged, controllers), unchanged)
})

test("les valeurs absentes et primitives sont transmises", () => {
  for (const value of [null, undefined, true, "", 42]) assert.equal(customize(value, controllers), value)
})

test("un SVG prêt s’affiche seul et un SVG manquant garde le rendu texte", () => {
  const eye = target("button1", { labelIcon: "steeringWheelCommon" })
  const paddle = target("button4", { labelIcon: "steeringWheelCommon" })
  const joystick = target("rpov")
  const classFor = id => id === "4" ? undefined : `fanatec-p1-v2-pictogram fanatec-p1-v2-pictogram-${id}`
  const result = customize({ multiControls: [eye, paddle, joystick] }, controllers, undefined, classFor)
  assert.deepEqual(result.multiControls[0].controlSegments, [{ value: "VUE", class: classFor("1") }])
  assert.equal(result.multiControls[0].labelIcon, undefined)
  assert.equal(result.multiControls[0].ownLabel, "VUE")
  assert.equal(result.multiControls[1].ownLabel, "PAL+")
  assert.equal(result.multiControls[1].labelIcon, paddle.labelIcon)
  assert.equal(result.multiControls[1].controlSegments, undefined)
  assert.deepEqual(result.multiControls[2].controlSegments, [{ value: "J→", class: classFor("rpov") }])
  assert.equal(result.multiControls[2].labelIcon, undefined)
  assert.equal(eye.labelIcon, "steeringWheelCommon")
  assert.equal(eye.controlSegments, undefined)
})
