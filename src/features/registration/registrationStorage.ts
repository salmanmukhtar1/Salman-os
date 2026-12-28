import { nanoid } from '@reduxjs/toolkit'

export const REGISTRATION_STORAGE_KEY = 'salman-os:student_reg_form:v1'

export interface RegistrationRecord {
  id: string
  fullName: string
  email: string
  phone: string
  createdAt: string
}

export type RegistrationValues = Pick<RegistrationRecord, 'fullName' | 'email' | 'phone'>

function isRecord(value: unknown): value is RegistrationRecord {
  if (typeof value !== 'object' || value === null) return false
  const record = value as Record<string, unknown>
  return (
    ['id', 'fullName', 'email', 'phone', 'createdAt'].every(
      (key) => typeof record[key] === 'string',
    ) && !Number.isNaN(Date.parse(record.createdAt as string))
  )
}

export interface LoadedRegistrations {
  records: RegistrationRecord[]
  /** True when something was stored but could not be fully read. */
  damaged: boolean
}

export function loadRegistrations(): LoadedRegistrations {
  try {
    const raw = localStorage.getItem(REGISTRATION_STORAGE_KEY)
    if (raw === null) return { records: [], damaged: false }
    const saved: unknown = JSON.parse(raw)
    if (!Array.isArray(saved)) return { records: [], damaged: true }
    const seen = new Set<string>()
    const records = saved.filter(
      (entry): entry is RegistrationRecord =>
        isRecord(entry) && !seen.has(entry.id) && Boolean(seen.add(entry.id)),
    )
    return { records, damaged: records.length !== saved.length }
  } catch {
    return { records: [], damaged: true }
  }
}

export type SaveResult =
  | { status: 'saved'; record: RegistrationRecord; records: RegistrationRecord[] }
  | { status: 'duplicate' }
  | { status: 'failed' }

/** Reads storage again first, so another tab's records are neither lost nor repeated. */
export function saveRegistration(values: RegistrationValues): SaveResult {
  const { records } = loadRegistrations()
  const email = values.email.toLowerCase()
  if (records.some((record) => record.email.toLowerCase() === email)) {
    return { status: 'duplicate' }
  }
  const record = { id: nanoid(), ...values, createdAt: new Date().toISOString() }
  const next = [...records, record]
  try {
    localStorage.setItem(REGISTRATION_STORAGE_KEY, JSON.stringify(next))
  } catch {
    return { status: 'failed' }
  }
  return { status: 'saved', record, records: next }
}

/** Returns false when the browser refuses, so success is never claimed wrongly. */
export function clearRegistrations() {
  try {
    localStorage.removeItem(REGISTRATION_STORAGE_KEY)
    return true
  } catch {
    return false
  }
}
