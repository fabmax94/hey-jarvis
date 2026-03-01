import { useState, useEffect, useCallback } from 'react'
import type { Reminder, ReminderInput } from '@shared/types'

type Filter = 'all' | 'pending' | 'completed'

export function useReminders() {
  const [reminders, setReminders] = useState<Reminder[]>([])
  const [filter, setFilter] = useState<Filter>('pending')
  const [loading, setLoading] = useState(true)

  const loadReminders = useCallback(async () => {
    const data = await window.api.reminders.getAll()
    setReminders(data)
    setLoading(false)
  }, [])

  useEffect(() => {
    loadReminders()

    // Listen for real-time updates from main process (e.g. clipboard shortcuts)
    const unsubCreated = window.api.reminders.onCreated((reminder) => {
      setReminders((prev) => {
        if (prev.some((r) => r.id === reminder.id)) return prev
        return [reminder, ...prev]
      })
    })

    const unsubUpdated = window.api.reminders.onUpdated((reminder) => {
      setReminders((prev) => prev.map((r) => (r.id === reminder.id ? reminder : r)))
    })

    const unsubDeleted = window.api.reminders.onDeleted((id) => {
      setReminders((prev) => prev.filter((r) => r.id !== id))
    })

    return () => {
      unsubCreated()
      unsubUpdated()
      unsubDeleted()
    }
  }, [loadReminders])

  const createReminder = useCallback(async (input: ReminderInput) => {
    const created = await window.api.reminders.create(input)
    setReminders((prev) => {
      if (prev.some((r) => r.id === created.id)) return prev
      return [created, ...prev]
    })
    return created
  }, [])

  const toggleReminder = useCallback(async (id: string) => {
    const updated = await window.api.reminders.toggle(id)
    if (updated) {
      setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)))
    }
  }, [])

  const deleteReminder = useCallback(async (id: string) => {
    await window.api.reminders.delete(id)
    setReminders((prev) => prev.filter((r) => r.id !== id))
  }, [])

  const filteredReminders = reminders.filter((r) => {
    if (filter === 'pending') return !r.completed
    if (filter === 'completed') return r.completed
    return true
  })

  const counts = {
    all: reminders.length,
    pending: reminders.filter((r) => !r.completed).length,
    completed: reminders.filter((r) => r.completed).length
  }

  return {
    reminders: filteredReminders,
    filter,
    setFilter,
    loading,
    counts,
    createReminder,
    toggleReminder,
    deleteReminder
  }
}
