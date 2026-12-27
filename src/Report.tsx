import { useEffect, useState, type ReactNode } from 'react'
import { getChart, getInfo, getSynthesis, type Entry, type Index, type Mark, type Reading, type Synthesis } from './api'
import { Breath } from './Breath'
import { BirthGrid, Pebbles } from './Pebbles'
import { updateProfile, type Profile } from './store'

export const NAMES: Record<string, [string, string]> = {
  life_path: ['Đường đời', 'Life Path'],
  birthday: ['Ngày sinh', 'Birthday'],
  expression: ['Biểu đạt', 'Expression'],
  hearts_desire: ['Khát vọng nội tâm', "Heart's Desire"],
  personality: ['Nhân cách', 'Personality'],
  maturity: ['Trưởng thành', 'Maturity'],
}
// Các chỉ số thêm từ API 1.1; máy chủ cũ không trả về thì phần này ẩn đi.
const EXTRA: Record<string, [string, string, string]> = {
  bridge_path: ['Cầu nối Đường đời và Biểu đạt', 'Bridge', 'Khoảng cách giữa điều bạn đang học và điều bạn làm giỏi.'],
  bridge_heart: ['Cầu nối Khát vọng và Nhân cách', 'Bridge', 'Khoảng cách giữa điều bạn muốn và điều người khác thấy.'],
  rational: ['Lối tư duy', 'Rational Thought', 'Tính từ tên gọi, là từ cuối trong họ tên, và ngày sinh.'],
  balance: ['Cân bằng', 'Balance', 'Gợi ý cách giữ thăng bằng khi có chuyện khó.'],
  subconscious: ['Phản ứng khi bất ngờ', 'Subconscious Self', 'Đếm số loại số có trong tên. Tên tiếng Việt thường ngắn nên chỉ số này hay thấp.'],
}
const MARKS: [Mark, string][] = [
  ['dung', 'Đúng với tôi'],
  ['mot_phan', 'Một phần'],
  ['khong_dung', 'Không đúng'],
]
const PARTS = [
  ['du-lieu', 'Dữ liệu'],
  ['nen-tang', 'Nền tảng'],
  ['bo-sung', 'Bổ sung'],
  ['chu-ky', 'Chu kỳ'],
  ['tong-hop', 'Tổng hợp'],
  ['chiem-nghiem', 'Chiêm nghiệm'],
]

// Mục Ngày sinh dùng ngày gốc, ví dụ 15, chứ không dùng số đã rút gọn.
const contentNumber = (chart: Reading['chart'], index: Index) =>
  index.key === 'birthday' ? chart.birth_day : index.value

const indexName = (key: string) =>
  key.startsWith('pinnacle_') ? `Đỉnh cao ${key.slice(9)}` : NAMES[key][0]

export function Report({ profile }: { profile: Profile }) {
  const [reading, setReading] = useState<Reading | null>(null)
  const [used, setUsed] = useState<Reading | null>(null)
  const [error, setError] = useState('')
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    let live = true
    setReading(null)
    setUsed(null)
    setError('')
    getChart(profile.name, profile.born, profile.year)
      .then((r) => live && setReading(r))
      .catch((e: Error) => live && setError(e.message))
    if (profile.usedName)
      getChart(profile.usedName, profile.born, profile.year)
        .then((r) => live && setUsed(r))
        .catch(() => {})
    return () => {
      live = false
    }
  }, [profile.id, profile.name, profile.usedName, profile.born, profile.year, attempt])

  if (error)
    return (
      <main className="band narrow">
        <h1>Chưa mở được bài</h1>
        <p role="alert">{error}</p>
        <button className="primary" onClick={() => setAttempt(attempt + 1)}>Thử lại</button>
      </main>
    )
  if (!reading) return <main className="band narrow"><p role="status">Đang tính các chỉ số…</p></main>

  const { chart, content } = reading
  const hasDraft = Object.values(content).some((c) => c.draft)
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView()

  return (
    <main className="report">
      <header className="band cover">
        <h1>{profile.name}</h1>
        <p>Sinh ngày {profile.born.split('-').reverse().join('/')} · Xem năm {chart.personal_year.year}</p>
        {hasDraft && <p className="notice">Bản xem thử: lời diễn giải đang chờ duyệt.</p>}
        <ul className="quick">
          {chart.core.map((i) => (
            <li key={i.key}>
              <Pebbles n={i.value} />
              <b>{i.label}</b>
              <span>{NAMES[i.key][0]}</span>
            </li>
          ))}
        </ul>
      </header>
      <nav className="parts" aria-label="Các phần của bài">
        {PARTS.map(([id, label]) => <button key={id} onClick={() => jump(id)}>{label}</button>)}
        <button onClick={() => window.print()}>In hoặc lưu PDF</button>
      </nav>

      <Part id="du-lieu" title="1. Dữ liệu và quy tắc">
        <dl className="latin">
          {chart.name.original.map((w, i) => <div key={i}><dt>{w}</dt><dd>{chart.name.latin[i]}</dd></div>)}
        </dl>
        <p>
          Bài này tính theo hệ Hans Decoz. Ngày, tháng, năm và từng từ trong tên được rút gọn riêng rồi mới cộng.
          Các số 11, 22 và 33 được giữ lại. Chữ Y được xếp theo vị trí trong từ. <a href="#/phuong-phap">Xem phương pháp</a>
        </p>
        {chart.y_alternative.length > 0 && (
          <div className="aside">
            <h3>Chữ Y làm thay đổi kết quả của bạn</h3>
            <p>Nếu coi chữ Y là nguyên âm theo âm tiếng Việt, hai cách đọc sẽ khác nhau:</p>
            <ul>
              {chart.y_alternative.map((y) => (
                <li key={y.key}>{NAMES[y.key][0]}: app dùng <b>{y.used}</b>, cách kia cho <b>{y.alternative}</b></li>
              ))}
            </ul>
          </div>
        )}
      </Part>

      <Part id="nen-tang" title="2. Chỉ số nền tảng">
        {chart.core.map((index) => {
          const code = `${index.key}.${contentNumber(chart, index)}`
          return (
            <article key={index.key} className="index">
              <div className="num"><Pebbles n={index.value} /><b>{index.label}</b></div>
              <div>
                <h3>{NAMES[index.key][0]} <small lang="en">{NAMES[index.key][1]}</small></h3>
                <Reads entry={content[code]} />
                <Steps steps={index.steps} />
                <fieldset className="marks">
                  <legend>Nhận định này với bạn</legend>
                  {MARKS.map(([mark, label]) => (
                    <label key={mark}>
                      <input
                        type="radio"
                        name={code}
                        checked={profile.marks[code] === mark}
                        onChange={() => updateProfile(profile.id, { marks: { ...profile.marks, [code]: mark } })}
                      />
                      {label}
                    </label>
                  ))}
                </fieldset>
              </div>
            </article>
          )
        })}
      </Part>

      <Part id="bo-sung" title="3. Chỉ số bổ sung">
        {used && (
          <div className="aside">
            <h3>Tên thường dùng: {profile.usedName}</h3>
            <p>
              {used.chart.core.filter((i) => ['expression', 'hearts_desire', 'personality'].includes(i.key))
                .map((i) => `${NAMES[i.key][0]} ${i.label}`).join(' · ')}. Xem để so sánh, không thay cho tên khai sinh.
            </p>
          </div>
        )}
        {(chart.extra ?? []).filter((i) => content[`${i.key}.${i.value}`]).map((i) => (
          <article key={i.key} className="item">
            <b className="n">{i.label}</b>
            <div>
              <h3>{EXTRA[i.key][0]} <small lang="en">{EXTRA[i.key][1]}</small></h3>
              <p className="where">{EXTRA[i.key][2]}</p>
              <Reads entry={content[`${i.key}.${i.value}`]} />
              <Steps steps={i.steps} />
            </div>
          </article>
        ))}
        <h3>Đam mê tiềm ẩn <small lang="en">Hidden Passion</small></h3>
        {chart.hidden_passion.values.map((n) => <Item key={n} n={n} entry={content[`hidden_passion.${n}`]} />)}
        <h3>Bài học nghiệp <small lang="en">Karmic Lessons</small></h3>
        <p>Các số không có trong tên. “Nghiệp” là cách gọi của trường phái, không phải lỗi hay món nợ của bạn.</p>
        {chart.karmic_lessons.length === 0 && <p>Tên của bạn có đủ các số từ 1 đến 9.</p>}
        {chart.karmic_lessons.map((n) => <Item key={n} n={n} entry={content[`karmic_lesson.${n}`]} />)}
        {chart.karmic_debts.length > 0 && <h3>Nợ nghiệp <small lang="en">Karmic Debt</small></h3>}
        {[...new Set(chart.karmic_debts.map((d) => d.value))].map((n) => (
          <Item key={n} n={n} entry={content[`karmic_debt.${n}`]}>
            <p className="where">
              Có trong phép tính: {chart.karmic_debts.filter((d) => d.value === n).map((d) => indexName(d.index)).join(', ')}
            </p>
          </Item>
        ))}
        <h3>Biểu đồ ngày sinh theo Phillips</h3>
        <div className="phillips">
          <BirthGrid digits={chart.birth_date} label="Biểu đồ ngày sinh của bạn" />
          <p>
            Đây là hệ của David A. Phillips, đặt riêng với các chỉ số Decoz. Ba ô thẳng hàng có đủ số tạo thành một
            mũi tên; ba ô cùng trống tạo thành mũi tên trống. Quy tắc lấy từ nguồn công khai, chưa đối chiếu với sách.
          </p>
        </div>
        {chart.birth_chart.full_arrows.map((n) => (
          <Item key={n} n={[...String(n)].join('-')} entry={content[`arrow_full.${n}`]} />
        ))}
        {chart.birth_chart.empty_arrows.map((n) => (
          <Item key={n} n={[...String(n)].join('-')} entry={content[`arrow_empty.${n}`]} />
        ))}
        {!chart.birth_chart.full_arrows.length && !chart.birth_chart.empty_arrows.length && (
          <p>Ngày sinh của bạn không tạo thành mũi tên nào.</p>
        )}
      </Part>

      <Cycles reading={reading} />
      <Summary profile={profile} reading={reading} />
      <Reflect profile={profile} reading={reading} />
    </main>
  )
}

function Part({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return <section id={id} className="band part"><h2>{title}</h2><div className="body">{children}</div></section>
}

export function Reads({ entry }: { entry?: Entry }) {
  if (!entry) return <p className="pending">Phần diễn giải này đang được biên soạn.</p>
  return (
    <>
      <p>{entry.main}</p>
      <p><b>Mặt thuận:</b> {entry.strength} <b>Cần lưu ý:</b> {entry.watch}</p>
      {entry.details?.map((d) => (
        <div key={d.title} className="detail"><h4>{d.title}</h4><p>{d.text}</p></div>
      ))}
      <p className="ask">{entry.question}</p>
    </>
  )
}

export function Steps({ steps }: { steps: string[] }) {
  return (
    <details className="steps">
      <summary>Xem phép tính</summary>
      <ol>{steps.map((s) => <li key={s}>{s}</li>)}</ol>
    </details>
  )
}

function Item({ n, entry, children }: { n: number | string; entry?: Entry; children?: ReactNode }) {
  return <article className="item"><b className="n">{n}</b><div><Reads entry={entry} />{children}</div></article>
}

function Cycles({ reading: { chart, content } }: { reading: Reading }) {
  const age = chart.personal_year.year - Number(chart.birth_date.slice(0, 4))
  const year = chart.personal_year.year
  const inAge = (p: { from_age: number; to_age: number | null }) => p.from_age <= age && (p.to_age === null || age <= p.to_age)
  const inYear = (p: { from_year: number; to_year: number | null }) => p.from_year <= year && (p.to_year === null || year <= p.to_year)
  return (
    <Part id="chu-ky" title="4. Giai đoạn và chu kỳ">
      <p>Các mốc dưới đây là cách chia thời gian của trường phái, không phải dự báo sự kiện.</p>
      <article className="index">
        <div className="num"><Pebbles n={chart.personal_year.value} /><b>{chart.personal_year.label}</b></div>
        <div>
          <h3>Năm cá nhân {year} <small lang="en">Personal Year</small></h3>
          <Reads entry={content[`personal_year.${chart.personal_year.value}`]} />
          <Steps steps={chart.personal_year.steps} />
        </div>
      </article>
      <Months chart={chart} content={content} />
      {(chart.next_years ?? []).length > 0 && <h3>Hai năm tiếp theo</h3>}
      {(chart.next_years ?? []).map((y) => (
        <article key={y.year} className="index">
          <div className="num"><Pebbles n={y.value} /><b>{y.label}</b></div>
          <div>
            <h3>Năm {y.year}</h3>
            <Reads entry={content[`personal_year.${y.value}`]} />
            <Steps steps={y.steps} />
          </div>
        </article>
      ))}
      <h3>Bốn đỉnh cao <small lang="en">Pinnacles</small></h3>
      <ol className="time">
        {chart.pinnacles.map((p) => (
          <li key={p.order} className={inAge(p) ? 'now' : ''}>
            <b className="n">{p.value}</b>
            <div>
              <h4>{p.to_age === null ? `Từ tuổi ${p.from_age}` : `Tuổi ${p.from_age} đến ${p.to_age}`}{inAge(p) && <em> đang ở đây</em>}</h4>
              <Reads entry={content[`pinnacle.${p.value}`]} />
              <Steps steps={p.steps} />
            </div>
          </li>
        ))}
      </ol>
      <h3>Bốn thử thách <small lang="en">Challenges</small></h3>
      <p>Theo Decoz, thử thách thứ ba kéo dài cả đời; ranh giới giữa các thử thách không cố định.</p>
      <ol className="time">
        {chart.challenges.map((c) => (
          <li key={c.order}>
            <b className="n">{c.value}</b>
            <div>
              <h4>{c.order === 3 ? 'Thử thách chính' : `Thử thách ${c.order}`}</h4>
              <Reads entry={content[`challenge.${c.value}`]} />
              <Steps steps={c.steps} />
            </div>
          </li>
        ))}
      </ol>
      <h3>Ba giai đoạn lớn <small lang="en">Period Cycles</small></h3>
      <ol className="time">
        {chart.period_cycles.map((p) => (
          <li key={p.order} className={inYear(p) ? 'now' : ''}>
            <b className="n">{p.value}</b>
            <div>
              <h4>{p.to_year === null ? `Từ năm ${p.from_year}` : `Năm ${p.from_year} đến ${p.to_year}`}{inYear(p) && <em> đang ở đây</em>}</h4>
              <Reads entry={content[`period.${p.value}`]} />
              <Steps steps={p.steps} />
            </div>
          </li>
        ))}
      </ol>
    </Part>
  )
}

function Months({ chart, content }: Reading) {
  const months = (chart.personal_months ?? []).filter((m) => content[`personal_month.${m.value}`])
  if (!months.length) return null
  const today = new Date()
  const isNow = (month: number) => chart.personal_year.year === today.getFullYear() && month === today.getMonth() + 1
  return (
    <>
      <h3>Mười hai tháng của năm {chart.personal_year.year} <small lang="en">Personal Months</small></h3>
      <p>Mỗi tháng lấy số của năm cá nhân cộng với số của tháng. Các số lặp lại theo vòng chín.</p>
      <ol className="time">
        {months.map((m) => (
          <li key={m.month} className={isNow(m.month) ? 'now' : ''}>
            <b className="n">{m.value}</b>
            <div>
              <h4>Tháng {m.month}{isNow(m.month) && <em> tháng này</em>}</h4>
              <Reads entry={content[`personal_month.${m.value}`]} />
            </div>
          </li>
        ))}
      </ol>
    </>
  )
}

function Summary({ profile, reading: { chart } }: { profile: Profile; reading: Reading }) {
  const [aiAvailable, setAiAvailable] = useState(false)
  const [useAi, setUseAi] = useState(false)
  const [result, setResult] = useState<Synthesis | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    getInfo().then((i) => setAiAvailable(i.ai_available)).catch(() => {})
  }, [])

  async function run() {
    setBusy(true)
    setError('')
    try {
      const indices = chart.core.map((i) => {
        const value = contentNumber(chart, i)
        return { key: i.key, value, mark: profile.marks[`${i.key}.${value}`] }
      })
      setResult(await getSynthesis(indices, useAi))
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const source = (codes: string[]) =>
    codes.map((c) => `${NAMES[c.split('.')[0]][0]} ${c.split('.')[1]}`).join(', ')

  return (
    <Part id="tong-hop" title="5. Tổng hợp cá nhân">
      <div className="noprint">
        <p>Hãy đánh dấu các nhận định ở phần 2 trước. Phần tổng hợp sẽ tránh những điều bạn thấy không đúng.</p>
        {aiAvailable && (
          <label className="check" htmlFor="ai">
            <input id="ai" type="checkbox" checked={useAi} onChange={(e) => setUseAi(e.target.checked)} />
            <span>Cho AI viết phần này. App chỉ gửi các chỉ số và đánh dấu, không gửi tên và ngày sinh.</span>
          </label>
        )}
        <button className="primary" onClick={run} disabled={busy}>
          {busy ? 'Đang viết…' : result ? 'Viết lại' : 'Viết phần tổng hợp'}
        </button>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {result && (
        <div className="synthesis" aria-live="polite">
          <p className="by">
            {result.written_by === 'ai' ? 'Do AI viết từ các chỉ số của bạn. Hãy đọc như giả thuyết.' : 'Ghép từ thư viện nội dung, không dùng AI.'}
          </p>
          <h3>Điều lặp lại</h3>
          {result.themes.map((p) => <article key={p.title}><h4>{p.title}</h4><p>{p.text}</p><p className="where">Dựa trên: {source(p.based_on)}</p></article>)}
          {result.tensions.length > 0 && <h3>Điều trái chiều</h3>}
          {result.tensions.map((p) => <article key={p.title}><h4>{p.title}</h4><p>{p.text}</p><p className="where">Dựa trên: {source(p.based_on)}</p></article>)}
          <h3>Câu hỏi để xác nhận</h3>
          <ul>{result.questions.map((q) => <li key={q}>{q}</li>)}</ul>
        </div>
      )}
    </Part>
  )
}

function Reflect({ profile, reading: { chart, content } }: { profile: Profile; reading: Reading }) {
  const [note, setNote] = useState('')
  const options = chart.core
    .map((i) => content[`${i.key}.${contentNumber(chart, i)}`])
    .filter((e): e is Entry => Boolean(e))
  const chosen = options.find((e) => e.question === profile.focus)

  return (
    <Part id="chiem-nghiem" title="6. Chiêm nghiệm">
      <p>“Sứ mệnh” ở đây là hướng sống bạn tự chọn và có thể sửa, không phải điều con số quyết định.</p>
      <label htmlFor="value">Giá trị bạn muốn sống theo trong thời gian tới</label>
      <input id="value" maxLength={120} value={profile.value} onChange={(e) => updateProfile(profile.id, { value: e.target.value })} />
      {options.length > 0 && (
        <fieldset className="choices">
          <legend>Chọn một câu hỏi để mang theo 7 ngày</legend>
          {options.map((e) => (
            <label key={e.question}>
              <input type="radio" name="focus" checked={profile.focus === e.question} onChange={() => updateProfile(profile.id, { focus: e.question })} />
              {e.question}
            </label>
          ))}
        </fieldset>
      )}
      {chosen && <p className="ask">Việc nhỏ để thử: {chosen.action}</p>}
      <Breath />
      <form
        className="noprint"
        onSubmit={(e) => {
          e.preventDefault()
          if (!note.trim()) return
          updateProfile(profile.id, { journal: [{ at: new Date().toISOString(), text: note.trim() }, ...profile.journal] })
          setNote('')
        }}
      >
        <label htmlFor="note">Nhật ký chiêm nghiệm</label>
        <textarea id="note" rows={4} maxLength={2000} value={note} onChange={(e) => setNote(e.target.value)} />
        <button className="primary">Lưu vào máy này</button>
      </form>
      <ul className="journal">
        {profile.journal.map((j) => (
          <li key={j.at}>
            <time dateTime={j.at}>{new Date(j.at).toLocaleString('vi-VN', { dateStyle: 'medium', timeStyle: 'short' })}</time>
            <p>{j.text}</p>
            <button className="noprint" onClick={() => updateProfile(profile.id, { journal: profile.journal.filter((x) => x !== j) })}>Xóa ghi chép</button>
          </li>
        ))}
      </ul>
      <p className="where">
        Thần số học là hệ thống biểu tượng, chưa được chứng minh là dự báo đúng tính cách hay tương lai. Nếu bạn đang gặp
        khó khăn về tâm lý hoặc sức khỏe, hãy tìm chuyên gia.
      </p>
    </Part>
  )
}
