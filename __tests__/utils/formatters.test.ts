import { formatCurrency, formatDate } from '@/lib/utils/formatters'

describe('formatCurrency', () => {
  it('formats amounts in crores correctly', () => {
    expect(formatCurrency(10000000)).toBe('₹1.0Cr')
    expect(formatCurrency(25000000)).toBe('₹2.5Cr')
    expect(formatCurrency(100000000)).toBe('₹10.0Cr')
  })

  it('formats amounts in lakhs correctly', () => {
    expect(formatCurrency(100000)).toBe('₹1.0L')
    expect(formatCurrency(500000)).toBe('₹5.0L')
    expect(formatCurrency(9900000)).toBe('₹99.0L')
  })

  it('formats smaller amounts with commas', () => {
    expect(formatCurrency(50000)).toBe('₹50,000')
    expect(formatCurrency(99999)).toBe('₹99,999')
  })
})

describe('formatDate', () => {
  it('formats Date objects correctly', () => {
    const date = new Date('2024-01-15T10:30:00Z')
    const formatted = formatDate(date)
    expect(formatted).toMatch(/15 Jan 2024/)
  })

  it('formats date strings correctly', () => {
    const formatted = formatDate('2024-01-15T10:30:00Z')
    expect(formatted).toMatch(/15 Jan 2024/)
  })

  it('includes time in the format', () => {
    const formatted = formatDate('2024-01-15T10:30:00Z')
    expect(formatted).toMatch(/\d{2}:\d{2}/)
  })
})