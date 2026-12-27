// Hồ sơ chỉ nằm trong trình duyệt của người dùng.
import { useSyncExternalStore } from 'react'
import type { Mark } from './api'

export type JournalNote = { at: string; text: string }
export type Profile = {
  id: string
  name: string
  usedName: string
  born: string
  year: number
  marks: Record<string, Mark>
  value: string
  focus: string
  journal: JournalNote[]
}

const KEY = 'tina.profiles.v1'
const listeners = new Set<() => void>()
let profiles: Profile[] = read()

function read(): Profile[] {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

function commit(next: Profile[]) {
  profiles = next
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Trình duyệt chặn lưu trữ: hồ sơ vẫn dùng được đến khi đóng trang.
  }
  listeners.forEach((run) => run())
}

window.addEventListener('storage', (event) => {
  if (event.key !== KEY && event.key !== null) return
  profiles = read()
  listeners.forEach((run) => run())
})

export const useProfiles = () =>
  useSyncExternalStore(
    (run) => {
      listeners.add(run)
      return () => listeners.delete(run)
    },
    () => profiles,
  )

export function addProfile(input: Pick<Profile, 'name' | 'usedName' | 'born' | 'year'>): string {
  const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
  commit([{ ...input, id, marks: {}, value: '', focus: '', journal: [] }, ...profiles])
  return id
}

export const updateProfile = (id: string, change: Partial<Profile>) =>
  commit(profiles.map((p) => (p.id === id ? { ...p, ...change } : p)))

export const removeProfile = (id: string) => commit(profiles.filter((p) => p.id !== id))

export const removeAll = () => commit([])
