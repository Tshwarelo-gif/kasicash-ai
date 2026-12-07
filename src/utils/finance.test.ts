import { describe, it, expect } from 'vitest'
import { calculateProfit } from './finance'

describe('calculateProfit', () => {
  it('calculates profit correctly', () => {
    expect(calculateProfit(45800, 18400)).toBe(27400)
  })

  it('returns zero when income equals expenses', () => {
    expect(calculateProfit(20000, 20000)).toBe(0)
  })

  it('returns a negative result when expenses exceed income', () => {
    expect(calculateProfit(10000, 15000)).toBe(-5000)
  })
})