import { useState, type FormEvent } from 'react'
import { getPair, type Pair as Result } from './api'
import { toIso } from './Home'
import { Pebbles } from './Pebbles'
import { NAMES, Reads, Steps } from './Report'
import { useProfiles } from './store'

type Draft = { name: string; day: string; month: string; year: string }
const EMPTY: Draft = { name: '', day: '', month: '', year: '' }
const WHO = ['Người thứ nhất', 'Người thứ hai']
const ABOUT: Record<string, string> = {
  hearts_desire: 'Điều mỗi người mong ở bên trong. Decoz coi đây là vị trí quan trọng với tình cảm lâu dài.',
  expression: 'Cách mỗi người dùng năng lực của mình khi làm việc cùng nhau.',
  personality: 'Ấn tượng ban đầu, thường được nhận ra sớm nhất.',
}

export function Pair() {
  const profiles = useProfiles()
  const [people, setPeople] = useState([EMPTY, EMPTY])
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ data: Result; names: string[] } | null>(null)
  const year = new Date().getFullYear()

  const edit = (i: number, change: Partial<Draft>) =>
    setPeople(people.map((p, j) => (j === i ? { ...p, ...change } : p)))

  function pick(i: number, id: string) {
    const found = profiles.find((p) => p.id === id)
    if (!found) return
    const [y, m, d] = found.born.split('-')
    edit(i, { name: found.name, day: String(Number(d)), month: String(Number(m)), year: y })
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const ready = []
    for (const [i, p] of people.entries()) {
      const born = toIso(p.day, p.month, p.year)
      if (!p.name.trim()) return setError(`${WHO[i]}: hãy nhập họ tên khai sinh.`)
      if (!born) return setError(`${WHO[i]}: ngày sinh này không có trong lịch.`)
      ready.push({ full_name: p.name.trim(), birth_date: born })
    }
    if (!agreed) return setError('Hãy đánh dấu đồng ý để app được tính từ thông tin này.')
    setError('')
    setBusy(true)
    try {
      const data = await getPair(ready, year)
      setResult({ data, names: ready.map((p) => p.full_name) })
      window.scrollTo(0, 0)
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (result) return <PairResult {...result} year={year} onBack={() => setResult(null)} />

  return (
    <main className="band narrow">
      <h1>Xem hợp đôi</h1>
      <p>
        So hai người ở bốn vị trí: Đường đời, Khát vọng nội tâm, Biểu đạt và Nhân cách. Dùng được cho người yêu, vợ
        chồng, bạn bè hoặc cộng sự. App không chấm điểm và không phán hợp hay không hợp.
      </p>
      <form className="pairform" onSubmit={submit} noValidate>
        {people.map((p, i) => (
          <fieldset key={i} className="aside">
            <legend>{WHO[i]}</legend>
            {profiles.length > 0 && (
              <>
                <label htmlFor={`pick${i}`}>Lấy từ hồ sơ trên máy này</label>
                <select id={`pick${i}`} value="" onChange={(e) => pick(i, e.target.value)}>
                  <option value="">Chọn hồ sơ</option>
                  {profiles.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </>
            )}
            <label htmlFor={`name${i}`}>Họ tên khai sinh, có dấu</label>
            <input id={`name${i}`} value={p.name} maxLength={100} autoComplete="off" onChange={(e) => edit(i, { name: e.target.value })} />
            <div className="date">
              <label htmlFor={`day${i}`}>Ngày sinh</label>
              <input id={`day${i}`} inputMode="numeric" maxLength={2} value={p.day} onChange={(e) => edit(i, { day: e.target.value })} />
              <label htmlFor={`month${i}`}>Tháng sinh</label>
              <input id={`month${i}`} inputMode="numeric" maxLength={2} value={p.month} onChange={(e) => edit(i, { month: e.target.value })} />
              <label htmlFor={`year${i}`}>Năm sinh</label>
              <input id={`year${i}`} inputMode="numeric" maxLength={4} value={p.year} onChange={(e) => edit(i, { year: e.target.value })} />
            </div>
          </fieldset>
        ))}
        <label className="check" htmlFor="agree2">
          <input id="agree2" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>Tôi đồng ý gửi thông tin này để tính, và người kia đã cho phép tôi. <a href="#/rieng-tu">Quyền riêng tư</a></span>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Đang tính…' : 'So hai người'}</button>
      </form>
    </main>
  )
}

function PairResult({ data: { people, rows, content }, names, year, onBack }: { data: Result; names: string[]; year: number; onBack: () => void }) {
  const [path, ...others] = rows
  const pathEntry = content[`pair_path.${path.pair}`]
  // Hai người cùng số thì chỉ hiện một lần.
  const sameHeart: [string, number][] =
    people[0].hearts_desire === people[1].hearts_desire ? [['Cả hai người', 0]] : names.map((name, i) => [name, i])
  const hasDraft = Object.values(content).some((c) => c.draft)
  const inLove = (key: string, value: number, title: string) =>
    content[`${key}.${value}`]?.details?.find((d) => d.title === title)?.text

  return (
    <main className="report">
      <header className="band cover">
        <h1>{names[0]} và {names[1]}</h1>
        {hasDraft && <p className="notice">Bản xem thử: lời diễn giải đang chờ duyệt.</p>}
        <p>Bài này gợi chuyện để hai người nói với nhau. Nó không cho biết hai người có hợp hay không.</p>
        <table className="compare">
          <thead><tr><th scope="col">Vị trí</th><th scope="col">{names[0]}</th><th scope="col">{names[1]}</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.key}><th scope="row">{NAMES[r.key][0]}</th><td>{r.labels[0]}</td><td>{r.labels[1]}</td></tr>
            ))}
          </tbody>
        </table>
        <div className="row noprint">
          <button onClick={onBack}>So cặp khác</button>
          <button onClick={() => window.print()}>In hoặc lưu PDF</button>
        </div>
      </header>

      <section className="band part">
        <h2>1. Hai Đường đời gặp nhau</h2>
        <div className="body">
          <article className="index">
            <div className="num"><Pebbles n={Number(path.labels[0].split('/').pop())} /><b>{path.labels[0]}</b><Pebbles n={Number(path.labels[1].split('/').pop())} /><b>{path.labels[1]}</b></div>
            <div>
              <h3>Khi {path.labels.join(' ở cạnh ')}</h3>
              <Reads entry={pathEntry} />
              {pathEntry && <p>Việc nhỏ để thử cùng nhau: {pathEntry.action}</p>}
              <Steps steps={path.steps} />
            </div>
          </article>
          {names.map((name, i) => {
            const text = inLove('life_path', people[i].life_path, 'Trong tình cảm và gia đình')
            return text && <article key={i} className="detail"><h3>{name} trong tình cảm và gia đình</h3><p>{text}</p></article>
          })}
          <h3>Điều hai người cùng tạo ra</h3>
          <article className="item"><b className="n">{path.sum}</b><div><Reads entry={content[`pair_sum.${path.sum}`]} /></div></article>
          <h3>Khoảng cách và chiếc cầu</h3>
          <article className="item"><b className="n">{path.gap}</b><div><Reads entry={content[path.entry]} /></div></article>
        </div>
      </section>

      <section className="band part">
        <h2>2. Ba vị trí còn lại</h2>
        <div className="body">
          {others.map((r) => (
            <article key={r.key} className="pairrow">
              <h3>{NAMES[r.key][0]}: {r.labels.join(' và ')}</h3>
              <p className="where">{ABOUT[r.key]}</p>
              {r.key === 'hearts_desire' && sameHeart.map(([name, i]) => {
                const text = inLove('hearts_desire', people[i].hearts_desire, 'Trong tình cảm')
                return text && <div key={i} className="detail"><h4>{name}</h4><p>{text}</p></div>
              })}
              <Reads entry={content[r.entry]} />
              <Steps steps={r.steps} />
            </article>
          ))}
        </div>
      </section>

      <section className="band part">
        <h2>3. Nhịp của hai người năm {year}</h2>
        <div className="body">
          <p>Hai người có thể đang ở hai nhịp khác nhau. Biết điều đó giúp bớt trách nhau.</p>
          {names.map((name, i) => {
            const n = people[i].personal_year
            return (
              <article key={i} className="item">
                <b className="n">{n}</b>
                <div>
                  <h3>{name}</h3>
                  <p>{content[`personal_year.${n}`]?.main}</p>
                  <p>{inLove('personal_year', n, 'Quan hệ')}</p>
                </div>
              </article>
            )
          })}
          <p className="where">
            Thần số học chưa được chứng minh là dự báo đúng một mối quan hệ. Đừng dùng bài này để quyết định cưới, chia
            tay hay đánh giá người khác. Nếu mối quan hệ làm bạn thấy sợ hoặc bị tổn thương, hãy tìm người bạn tin hoặc chuyên gia.
          </p>
        </div>
      </section>
    </main>
  )
}
