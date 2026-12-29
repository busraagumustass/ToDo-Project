import { act, renderHook } from '@testing-library/react'
import { afterEach, expect, it, vi } from 'vitest'
import { useToday } from './useToday'

afterEach(() => vi.useRealTimers())

it('gece yarısından sonra güncellenir', () => {
  vi.useFakeTimers({ now: new Date(2026, 11, 31, 23, 59, 50) })
  const { result } = renderHook(() => useToday())
  expect(result.current).toBe('2026-12-31')
  act(() => vi.advanceTimersByTime(30_000))
  expect(result.current).toBe('2027-01-01')
})
