export function rowsForWheel(device, profile) {
  const rows = new Map(Object.entries(profile?.buttons ?? {}).map(([id, button]) =>
    [id, { id, ...button, icon: profile.added?.[id] ? button.icon : profile.icons[id] ?? button.icon, actions: [] }]))

  for (const id of device.buttons ?? []) {
    if (!rows.has(id)) rows.set(id, { id, inscription: /^\d+$/.test(id) ? "Bouton " + id : id, actions: [] })
  }

  const seenByButton = new Map()
  for (const { action, controls } of device.bindings) {
    const combination = controls.map(control =>
      (control.device === device.id && rows.get(control.id)?.label) || control.label || control.id)
    const key = JSON.stringify([action, controls.map(({ device, id }) => [device, id])])
    for (const control of controls) {
      if (control.device !== device.id || !rows.has(control.id)) continue
      if (!seenByButton.has(control.id)) seenByButton.set(control.id, new Set())
      const seen = seenByButton.get(control.id)
      if (seen.has(key)) continue
      seen.add(key)
      rows.get(control.id).actions.push({ action, combination: combination.length > 1 ? combination : [] })
    }
  }
  return [...rows.values()]
}
