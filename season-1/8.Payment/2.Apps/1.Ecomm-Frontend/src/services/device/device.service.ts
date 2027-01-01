import type { DeviceInfo } from './device.types'
import { readStorage, writeStorage } from '../storage/storage.service'

const DEVICE_KEY = 'jaldi_pay_device_id'

/**
 * TODO: replace the stub with the real call.
 * Only services call http or socket. Pages never do.
 */
export function getDeviceInfo(): DeviceInfo | null {
  return null
}

/** One device id per browser, generated once and stored. */
export function getOrCreateDeviceId(): string {
  const existing = readStorage(DEVICE_KEY)
  if (existing) return existing
  const random = globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36)
  const id = `web_${random}`
  writeStorage(DEVICE_KEY, id)
  return id
}
