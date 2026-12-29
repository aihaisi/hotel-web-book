/** 本地时区日期工具：避免 new Date('YYYY-MM-DD') 按 UTC 解析导致的跨天偏差 */

export function toISODate(d: Date): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function parseISODate(value: string): Date | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(y, m - 1, d)
  if (date.getFullYear() !== y || date.getMonth() !== m - 1 || date.getDate() !== d) return null
  return date
}

export function addDaysISO(iso: string, days: number): string {
  const base = parseISODate(iso) ?? new Date()
  const next = new Date(base.getFullYear(), base.getMonth(), base.getDate() + days)
  return toISODate(next)
}

export function todayISO(): string {
  return toISODate(new Date())
}

export function nightsBetween(checkIn: string, checkOut: string): number {
  const a = parseISODate(checkIn)
  const b = parseISODate(checkOut)
  if (!a || !b) return 0
  const diff = Math.round((b.getTime() - a.getTime()) / 86_400_000)
  return diff > 0 ? diff : 0
}

export function formatDateCN(iso: string): string {
  const d = parseISODate(iso)
  if (!d) return iso || '待定'
  const week = ['日', '一', '二', '三', '四', '五', '六'][d.getDay()]
  return `${d.getMonth() + 1}月${d.getDate()}日 周${week}`
}

export function formatMoney(value: number): string {
  return value.toLocaleString('zh-CN')
}
