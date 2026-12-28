import type { StudentKind } from '../types'

export function initials(name: string) {
  return name.split(' ').slice(0, 2).map((word) => word[0]).join('').toUpperCase()
}

export function formatMoney(value: number) {
  return `Br ${new Intl.NumberFormat('en-ET', { maximumFractionDigits: 0 }).format(value)}`
}

export const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export function paymentKey(year: number, monthIndex: number) {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`
}



// Ethiopian calendar helpers. Intl's Ethiopic calendar handles leap years and
// the 13th month (Pagume) without hand-maintained Gregorian offsets.
export const ethiopianMonths = ['Meskerem','Tikimt','Hidar','Tahsas','Tir','Yekatit','Megabit','Miazia','Ginbot','Sene','Hamle','Nehasse','Pagume']
export function ethiopianDateParts(date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-u-ca-ethiopic-nu-latn', { year:'numeric', month:'numeric', day:'numeric', timeZone:'Africa/Addis_Ababa' }).formatToParts(date)
  const get = (type: string) => Number(parts.find((part) => part.type === type)?.value || 0)
  return { year: get('year'), month: get('month') - 1, day: get('day') }
}
export function formatEthiopianDate(date = new Date()) {
  const {year, month, day} = ethiopianDateParts(date)
  return `${ethiopianMonths[month] || 'Pagume'} ${day}, ${year} E.C.`
}
