// Повертає сумарну потужність вибраних приладів у ватах.
export function getTotalLoad(devices, selectedIds) {
  return devices
    .filter((device) => selectedIds.includes(device.id))
    .reduce((total, device) => total + device.averageWatts, 0)
}
