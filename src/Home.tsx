import { useState, type FormEvent } from 'react'
import { getChart, type Reading } from './api'
import { BirthGrid } from './Pebbles'
import { addProfile, useProfiles } from './store'

const THIS_YEAR = new Date().getFullYear()
const pad = (n: number) => String(n).padStart(2, '0')

export function toIso(d: string, m: string, y: string): string | null {
  const [day, month, year] = [Number(d), Number(m), Number(y)]
  const date = new Date(Date.UTC(year, month - 1, day))
  const real =
    year >= 1900 &&
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  return real ? `${year}-${pad(month)}-${pad(day)}` : null
}

export function Home() {
  const profiles = useProfiles()
  const [name, setName] = useState('')
  const [usedName, setUsedName] = useState('')
  const [day, setDay] = useState('')
  const [month, setMonth] = useState('')
  const [year, setYear] = useState('')
  const [viewYear, setViewYear] = useState(String(THIS_YEAR))
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [preview, setPreview] = useState<{ reading: Reading; born: string } | null>(null)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const born = toIso(day, month, year)
    if (!name.trim()) return setError('Hãy nhập họ tên khai sinh.')
    if (!born) return setError('Ngày sinh này không có trong lịch. Hãy kiểm tra ngày, tháng và năm.')
    if (!agreed) return setError('Hãy đánh dấu đồng ý để app được tính từ thông tin này.')
    setError('')
    setBusy(true)
    try {
      if (usedName.trim()) await getChart(usedName, born, Number(viewYear))
      setPreview({ reading: await getChart(name, born, Number(viewYear)), born })
      window.scrollTo(0, 0)
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (preview) {
    const { original, latin } = preview.reading.chart.name
    return (
      <main className="band narrow">
        <h1>Kiểm tra lại họ tên</h1>
        <p>App bỏ dấu và đổi Đ thành D để tính. Đây là quy ước của app, không phải của tác giả Decoz.</p>
        <dl className="latin">
          {original.map((word, i) => (
            <div key={i}>
              <dt>{word}</dt>
              <dd>{latin[i]}</dd>
            </div>
          ))}
        </dl>
        <p>
          Ngày sinh dương lịch: <b>{preview.born.split('-').reverse().join('/')}</b>
        </p>
        <div className="row">
          <button
            className="primary"
            onClick={() => {
              const id = addProfile({
                name: name.trim(),
                usedName: usedName.trim(),
                born: preview.born,
                year: Number(viewYear),
              })
              location.hash = `#/bai/${id}`
            }}
          >
            Đúng rồi, xem bài
          </button>
          <button onClick={() => setPreview(null)}>Sửa lại</button>
        </div>
      </main>
    )
  }

  return (
    <main>
      <section className="band hero">
        <div>
          <h1>Đọc những con số trong tên và ngày sinh của bạn</h1>
          <p className="lead">
            Tina tính theo hệ Hans Decoz, cho bạn xem từng phép tính, rồi đặt câu hỏi để bạn tự soi lại.
          </p>
          <form onSubmit={submit} noValidate>
            <label htmlFor="name">Họ tên khai sinh, có dấu</label>
            <input id="name" value={name} maxLength={100} autoComplete="name" onChange={(e) => setName(e.target.value)} />
            <fieldset>
              <legend>Ngày sinh dương lịch</legend>
              <div className="date">
                <label htmlFor="day">Ngày</label>
                <input id="day" inputMode="numeric" maxLength={2} value={day} onChange={(e) => setDay(e.target.value)} />
                <label htmlFor="month">Tháng</label>
                <input id="month" inputMode="numeric" maxLength={2} value={month} onChange={(e) => setMonth(e.target.value)} />
                <label htmlFor="year">Năm</label>
                <input id="year" inputMode="numeric" maxLength={4} value={year} onChange={(e) => setYear(e.target.value)} />
              </div>
            </fieldset>
            <details>
              <summary>Tên thường dùng và năm muốn xem</summary>
              <label htmlFor="used">Tên thường dùng (không bắt buộc)</label>
              <input id="used" value={usedName} maxLength={100} onChange={(e) => setUsedName(e.target.value)} />
              <label htmlFor="view">Năm muốn xem</label>
              <input id="view" inputMode="numeric" maxLength={4} value={viewYear} onChange={(e) => setViewYear(e.target.value)} />
            </details>
            <label className="check" htmlFor="agree">
              <input id="agree" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
              <span>
                Tôi đồng ý gửi thông tin này để tính. Nếu là của người khác, tôi đã được họ cho phép.{' '}
                <a href="#/rieng-tu">Quyền riêng tư</a>
              </span>
            </label>
            {error && <p className="error" role="alert">{error}</p>}
            <button className="primary" disabled={busy}>{busy ? 'Đang tính…' : 'Tính chỉ số'}</button>
          </form>
        </div>
        <figure>
          <BirthGrid digits={day + month + year} label="Biểu đồ ngày sinh: những con số có trong ngày sinh được tô đậm" />
          <figcaption>Gõ ngày sinh để thấy những con số của bạn hiện lên.</figcaption>
        </figure>
      </section>
      {profiles.length > 0 && (
        <section className="band">
          <h2>Hồ sơ trên máy này</h2>
          <ul className="links">
            {profiles.slice(0, 5).map((p) => (
              <li key={p.id}><a href={`#/bai/${p.id}`}>{p.name}</a></li>
            ))}
          </ul>
        </section>
      )}
    </main>
  )
}
