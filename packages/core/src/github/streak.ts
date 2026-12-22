import type { StreakStats } from './types.js'

export interface ContributionDay {
  date: string
  count: number
}

function parseIsoUtc(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number)
  return new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1))
}

function toIsoUtc(date: Date): string {
  return date.toISOString().slice(0, 10)
}

function addDaysUtc(dateStr: string, delta: number): string {
  const d = parseIsoUtc(dateStr)
  d.setUTCDate(d.getUTCDate() + delta)
  return toIsoUtc(d)
}

export function computeStreakFromCalendar(
  days: ContributionDay[],
  todayIsoUtc = new Date().toISOString().slice(0, 10),
): StreakStats {
  const sorted = [...days]
    .filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d.date))
    .sort((a, b) => a.date.localeCompare(b.date))

  if (sorted.length === 0) {
    return {
      totalContributions: 0,
      firstContribution: '',
      currentStreak: 0,
      currentStart: '',
      currentEnd: '',
      longestStreak: 0,
      longestStart: '',
      longestEnd: '',
    }
  }

  let totalContributions = 0
  let firstContribution = ''
  let longestStreak = 0
  let longestStart = ''
  let longestEnd = ''

  let runLen = 0
  let runStart = ''
  let prevDate = ''

  const countByDate = new Map<string, number>()

  for (const day of sorted) {
    const count = Math.max(0, Math.floor(day.count))
    totalContributions += count
    countByDate.set(day.date, count)

    if (count > 0) {
      if (!firstContribution) firstContribution = day.date
      if (runLen > 0 && prevDate && addDaysUtc(prevDate, 1) === day.date) {
        runLen += 1
      } else {
        runLen = 1
        runStart = day.date
      }
      prevDate = day.date

      if (runLen >= longestStreak) {
        longestStreak = runLen
        longestStart = runStart
        longestEnd = day.date
      }
    } else {
      runLen = 0
      runStart = ''
      prevDate = ''
    }
  }

  // UTC grace window: if today has 0 commits yet, keep an active streak ending yesterday.
  let cursor = todayIsoUtc
  if ((countByDate.get(cursor) ?? 0) === 0) {
    const yesterday = addDaysUtc(todayIsoUtc, -1)
    if ((countByDate.get(yesterday) ?? 0) > 0) {
      cursor = yesterday
    }
  }

  let currentStreak = 0
  let currentEnd = ''
  let currentStart = ''
  while ((countByDate.get(cursor) ?? 0) > 0) {
    if (!currentEnd) currentEnd = cursor
    currentStart = cursor
    currentStreak += 1
    cursor = addDaysUtc(cursor, -1)
  }

  return {
    totalContributions,
    firstContribution,
    currentStreak,
    currentStart,
    currentEnd,
    longestStreak,
    longestStart,
    longestEnd,
  }
}
