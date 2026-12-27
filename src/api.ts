// Lớp gọi API duy nhất của giao diện.
// Địa chỉ chính đi qua Worker ose-failover; địa chỉ dự phòng gọi thẳng Render.
const HOSTS = [import.meta.env.VITE_API_BASE ?? '', import.meta.env.VITE_API_FALLBACK].filter(
  (host, i): host is string => i === 0 || Boolean(host),
)
let active = 0

export type Index = {
  key: string
  value: number
  label: string
  karmic_debt: number | null
  steps: string[]
}
export type Stage = { order: number; value: number; steps: string[] }
export type Pinnacle = Stage & { from_age: number; to_age: number | null; karmic_debt: number | null }
export type Month = { month: number; value: number; steps: string[] }
export type Period = Stage & { from_year: number; to_year: number | null }
export type Chart = {
  ruleset: string
  name: { original: string[]; latin: string[] }
  birth_date: string
  birth_day: number
  core: Index[]
  extra?: Index[]
  personal_months?: Month[]
  next_years?: (Index & { year: number })[]
  karmic_lessons: number[]
  hidden_passion: { values: number[]; count: number }
  karmic_debts: { value: number; index: string }[]
  pinnacles: Pinnacle[]
  challenges: Stage[]
  period_cycles: Period[]
  birth_chart: { counts: Record<string, number>; full_arrows: number[]; empty_arrows: number[] }
  personal_year: Index & { year: number }
  y_alternative: { key: string; used: string; alternative: string }[]
}
export type Entry = {
  name: string
  value: number
  main: string
  strength: string
  watch: string
  question: string
  action: string
  details?: { title: string; text: string }[]
  draft: boolean
  source: string
}
export type Reading = { chart: Chart; content: Record<string, Entry> }
export type Mark = 'dung' | 'mot_phan' | 'khong_dung'
export type Point = { title: string; text: string; based_on: string[] }
export type Synthesis = {
  written_by: 'ai' | 'template'
  themes: Point[]
  tensions: Point[]
  questions: string[]
}

const GATEWAY_ERRORS = [502, 504, 520, 521, 522, 523, 524, 530]

async function call<T>(path: string, body?: unknown): Promise<T> {
  // Mọi lệnh gọi chỉ tính toán, không lưu gì, nên gửi lại sang máy dự phòng là an toàn.
  let response: Response | null = null
  for (let i = active; i < HOSTS.length; i++) {
    response = await fetch(HOSTS[i] + path, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(90_000),
    }).catch(() => null)
    if (response && !GATEWAY_ERRORS.includes(response.status)) {
      active = i
      break
    }
  }
  if (!response) throw new Error('Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.')
  const data = await response.json().catch(() => null)
  if (!response.ok) throw new Error(data?.message ?? 'Máy chủ đang bận. Hãy thử lại sau ít phút.')
  if (!data) throw new Error('Máy chủ trả lời không đúng định dạng.')
  return data as T
}

export const getChart = (full_name: string, birth_date: string, view_year: number) =>
  call<Reading>('/api/v1/charts', { full_name, birth_date, view_year })

export type Pair = {
  people: { life_path: number; hearts_desire: number; personal_year: number }[]
  rows: { key: string; labels: string[]; pair: number; sum: number; gap: number; entry: string; steps: string[] }[]
  content: Record<string, Entry>
}
export const getPair = (people: { full_name: string; birth_date: string }[], view_year: number) =>
  call<Pair>('/api/v1/pairs', { people, view_year })

export const getSynthesis = (
  indices: { key: string; value: number; mark?: Mark }[],
  use_ai: boolean,
) => call<Synthesis>('/api/v1/synthesis', { indices, use_ai })

export const getInfo = () => call<{ ai_available: boolean }>('/api/v1/rulesets')
