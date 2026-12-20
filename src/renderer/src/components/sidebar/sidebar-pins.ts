import { useSyncExternalStore } from 'react'
import { toast } from 'sonner'
import { translate } from '@/i18n/i18n'

function createPins(key: string) {
  const listeners = new Set<() => void>()
  let snapshot: ReadonlySet<string> | undefined
  function read(): Set<string> {
    const ids: unknown = JSON.parse(localStorage.getItem(key) ?? '[]')
    if (!Array.isArray(ids)) {
      throw new Error('Invalid sidebar pins')
    }
    return new Set(ids.filter((id) => typeof id === 'string'))
  }
  function load(): Set<string> {
    try {
      return read()
    } catch {
      return new Set()
    }
  }
  function publish(next: Set<string>) {
    snapshot = next
    for (const listener of listeners) {
      listener()
    }
  }
  function refresh(event?: StorageEvent) {
    if (event?.key && event.key !== key) {
      return
    }
    publish(load())
  }
  function subscribe(listener: () => void) {
    if (!listeners.size) {
      window.addEventListener('storage', refresh)
      refresh()
    }
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
      if (!listeners.size) {
        window.removeEventListener('storage', refresh)
      }
    }
  }
  function set(id: string, pinned: boolean) {
    try {
      const next = read()
      if (next.has(id) === pinned) {
        return
      }
      if (pinned) {
        next.add(id)
      } else {
        next.delete(id)
      }
      localStorage.setItem(key, JSON.stringify([...next]))
      publish(next)
    } catch {
      toast.error(translate('sidebarPins.failed', 'Could not save sidebar pins.'))
    }
  }
  const getSnapshot = () => (snapshot ??= load())
  function usePins() {
    return useSyncExternalStore(subscribe, getSnapshot, getSnapshot)
  }
  return { usePins, set, subscribe, getSnapshot }
}

export const projectPins = createPins('orca.sidebar.pinnedProjects.v1')
export const chatPins = createPins('orca.sidebar.pinnedChats.v1')
