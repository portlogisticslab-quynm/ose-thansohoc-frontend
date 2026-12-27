import { useState, type FormEvent } from 'react'
import { getTuvi, type Star, type Tuvi as Result, type TuviCell, type TuviInput } from './api'
import { toIso } from './Home'
import { useProfiles } from './store'

const HOURS: [number, string][] = [
  [0, 'Tý, 0:00 đến 0:59'],
  [1, 'Sửu, 1:00 đến 2:59'],
  [3, 'Dần, 3:00 đến 4:59'],
  [5, 'Mão, 5:00 đến 6:59'],
  [7, 'Thìn, 7:00 đến 8:59'],
  [9, 'Tỵ, 9:00 đến 10:59'],
  [11, 'Ngọ, 11:00 đến 12:59'],
  [13, 'Mùi, 13:00 đến 14:59'],
  [15, 'Thân, 15:00 đến 16:59'],
  [17, 'Dậu, 17:00 đến 18:59'],
  [19, 'Tuất, 19:00 đến 20:59'],
  [21, 'Hợi, 21:00 đến 22:59'],
  [23, 'Tý, 23:00 đến 23:59 (tính sang ngày sau)'],
]
const ELEMENTS: Record<string, string> = { Kim: 'kim', Mộc: 'moc', Thủy: 'thuy', Hỏa: 'hoa', Thổ: 'tho' }
const RELATIONS: Record<string, string> = {
  menh_sinh_cuc: 'Mệnh sinh Cục',
  cuc_sinh_menh: 'Cục sinh Mệnh',
  binh_hoa: 'Mệnh Cục bình hòa',
  menh_khac_cuc: 'Mệnh khắc Cục',
  cuc_khac_menh: 'Cục khắc Mệnh',
}
// Hàng và cột của từng địa chi, Tý đến Hợi, theo lối vẽ truyền thống.
const SEATS = [[4, 3], [4, 2], [4, 1], [3, 1], [2, 1], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4], [3, 4], [4, 4]]

const THIS_YEAR = new Date().getFullYear()

export function Tuvi() {
  const profiles = useProfiles()
  const [name, setName] = useState('')
  const [day, setDay] = useState('')
  const [month, setMonth] = useState('')
  const [year, setYear] = useState('')
  const [lunar, setLunar] = useState(false)
  const [leap, setLeap] = useState(false)
  const [hour, setHour] = useState('')
  const [gender, setGender] = useState<TuviInput['gender'] | ''>('')
  const [viewYear, setViewYear] = useState(String(THIS_YEAR))
  const [agreed, setAgreed] = useState(false)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [result, setResult] = useState<{ data: Result; name: string } | null>(null)

  function pick(id: string) {
    const found = profiles.find((p) => p.id === id)
    if (!found) return
    const [y, m, d] = found.born.split('-')
    setName(found.name)
    setDay(String(Number(d)))
    setMonth(String(Number(m)))
    setYear(y)
    setLunar(false)
    setLeap(false)
  }

  async function submit(event: FormEvent) {
    event.preventDefault()
    const [d, m, y, v] = [day, month, year, viewYear].map(Number)
    const realLunar = Number.isInteger(d) && d >= 1 && d <= 30 && Number.isInteger(m) && m >= 1 && m <= 12 && Number.isInteger(y) && y >= 1900
    if (lunar ? !realLunar : !toIso(day, month, year)) return setError('Ngày sinh này không có trong lịch. Hãy kiểm tra ngày, tháng và năm.')
    if (hour === '') return setError('Hãy chọn giờ sinh. Thiếu giờ sinh thì không lập được lá số.')
    if (!gender) return setError('Hãy chọn giới tính. Lá số nam và nữ được tính khác nhau.')
    if (!Number.isInteger(v) || v < y || v > 2200) return setError('Năm xem phải từ năm sinh trở đi.')
    if (!agreed) return setError('Hãy đánh dấu đồng ý để app được tính từ thông tin này.')
    setError('')
    setBusy(true)
    try {
      const data = await getTuvi({
        gender, calendar: lunar ? 'am' : 'duong', day: d, month: m, year: y, leap: lunar && leap, hour: Number(hour), view_year: v,
      })
      setResult({ data, name: name.trim() })
      window.scrollTo(0, 0)
    } catch (problem) {
      setError((problem as Error).message)
    } finally {
      setBusy(false)
    }
  }

  if (result) return <TuviResult {...result} onBack={() => setResult(null)} />

  return (
    <main className="band narrow">
      <h1>Lá số tử vi</h1>
      <p>
        Nhập ngày giờ sinh để lập lá số 12 cung và đọc bình luận từng cung. Họ tên chỉ dùng để ghi trên lá số, không gửi đi.
      </p>
      <form className="pairform" onSubmit={submit} noValidate>
        {profiles.length > 0 && (
          <div>
            <label htmlFor="tv-pick">Lấy từ hồ sơ trên máy này</label>
            <select id="tv-pick" value="" onChange={(e) => pick(e.target.value)}>
              <option value="">Chọn hồ sơ</option>
              {profiles.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </div>
        )}
        <div>
          <label htmlFor="tv-name">Họ tên (không bắt buộc)</label>
          <input id="tv-name" value={name} maxLength={100} autoComplete="name" onChange={(e) => setName(e.target.value)} />
        </div>
        <fieldset>
          <legend>Ngày sinh</legend>
          <div className="date">
            <label htmlFor="tv-day">Ngày</label>
            <input id="tv-day" inputMode="numeric" maxLength={2} value={day} onChange={(e) => setDay(e.target.value)} />
            <label htmlFor="tv-month">Tháng</label>
            <input id="tv-month" inputMode="numeric" maxLength={2} value={month} onChange={(e) => setMonth(e.target.value)} />
            <label htmlFor="tv-year">Năm</label>
            <input id="tv-year" inputMode="numeric" maxLength={4} value={year} onChange={(e) => setYear(e.target.value)} />
          </div>
          <div className="marks">
            <label><input type="radio" name="tv-cal" checked={!lunar} onChange={() => setLunar(false)} /> Dương lịch</label>
            <label><input type="radio" name="tv-cal" checked={lunar} onChange={() => setLunar(true)} /> Âm lịch</label>
            {lunar && <label><input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} /> Tháng nhuận</label>}
          </div>
        </fieldset>
        <div>
          <label htmlFor="tv-hour">Giờ sinh</label>
          <select id="tv-hour" value={hour} onChange={(e) => setHour(e.target.value)}>
            <option value="">Chọn giờ sinh</option>
            {HOURS.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <p className="where">
            Giờ Việt Nam hiện nay (GMT+7). Nếu sinh ở miền Nam từ 1960 đến giữa 1975, đồng hồ khi đó nhanh hơn một giờ, hãy trừ đi một giờ.
          </p>
        </div>
        <fieldset>
          <legend>Giới tính</legend>
          <div className="marks">
            <label><input type="radio" name="tv-gender" checked={gender === 'nam'} onChange={() => setGender('nam')} /> Nam</label>
            <label><input type="radio" name="tv-gender" checked={gender === 'nu'} onChange={() => setGender('nu')} /> Nữ</label>
          </div>
        </fieldset>
        <div>
          <label htmlFor="tv-view">Năm muốn xem</label>
          <input id="tv-view" inputMode="numeric" maxLength={4} value={viewYear} onChange={(e) => setViewYear(e.target.value)} />
        </div>
        <label className="check" htmlFor="tv-agree">
          <input id="tv-agree" type="checkbox" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />
          <span>
            Tôi đồng ý gửi ngày giờ sinh và giới tính để tính. Nếu là của người khác, tôi đã được họ cho phép.{' '}
            <a href="#/rieng-tu">Quyền riêng tư</a>
          </span>
        </label>
        {error && <p className="error" role="alert">{error}</p>}
        <button className="primary" disabled={busy}>{busy ? 'Đang lập lá số…' : 'Lập lá số'}</button>
      </form>
    </main>
  )
}

const StarName = ({ star }: { star: Star }) => (
  <span className={`e-${ELEMENTS[star.element]}`}>{star.name}{star.level && ` (${star.level})`}</span>
)

function Cell({ cell, place, state, onPick }: { cell: TuviCell; place: number; state: string; onPick: () => void }) {
  const [row, column] = SEATS[place]
  const soft = [...cell.minor, ...cell.flow]
  return (
    <button
      type="button"
      className={`cung ${state}`}
      style={{ gridRow: row, gridColumn: column }}
      aria-pressed={state === 'chosen'}
      onClick={onPick}
    >
      <span className="line">
        <span>{cell.stem} {cell.branch}</span>
        <span>{cell.from_age}</span>
      </span>
      <b className="ten">{cell.palace}{cell.is_than && <em> (Thân)</em>}</b>
      <span className="chinh">
        {cell.main.map((s) => <StarName key={s.name} star={s} />)}
      </span>
      <span className="phu">
        <span>{soft.filter((s) => !s.hard).map((s) => <StarName key={s.name} star={s} />)}</span>
        <span>{soft.filter((s) => s.hard).map((s) => <StarName key={s.name} star={s} />)}</span>
      </span>
      {(cell.tuan || cell.triet) && <span className="an">{[cell.tuan && 'Tuần', cell.triet && 'Triệt'].filter(Boolean).join(' ')}</span>}
      <span className="line foot">
        <span>{cell.decade_palace && `ĐV ${cell.decade_palace}`}</span>
        <span className="ring">{cell.ring}</span>
        <span>{cell.year_palace && `LN ${cell.year_palace}`}</span>
      </span>
    </button>
  )
}

function TuviResult({ data: { chart, reading }, name, onBack }: { data: Result; name: string; onBack: () => void }) {
  const [chosen, setChosen] = useState(chart.menh_place)
  const { cells, lunar, pillars, view } = chart
  const palace = (place: number) => cells[(place + 12) % 12].palace
  const state = (place: number) =>
    place === chosen ? 'chosen' : (place - chosen + 12) % 12 === 6 ? 'facing' : (place - chosen + 12) % 4 === 0 ? 'allied' : ''
  const read = (place: number) => document.getElementById(`cung-${place}`)?.scrollIntoView()
  const [y, m, d] = chart.solar.split('-').map(Number)
  const facts: [string, string][] = [
    ['Dương lịch', `${d}/${m}/${y}`],
    ['Âm lịch', `${lunar.day}/${lunar.month}${lunar.leap ? ' nhuận' : ''}, ${pillars.year}`],
    ['Tháng, ngày', `${pillars.month}, ${pillars.day}`],
    ['Giờ', pillars.hour],
    ['Âm dương', chart.polarity],
    ['Bản mệnh', chart.nap_am],
    ['Cục', `${chart.cuc}, ${RELATIONS[chart.relation]}`],
    ['Chủ mệnh', chart.menh_chu],
    ['Chủ thân', chart.than_chu],
    ['Năm xem', `${view.name} (${view.year}), ${view.age} tuổi`],
  ]

  return (
    <main className="report">
      <header className="band cover">
        <h1>{name ? `Lá số tử vi của ${name}` : 'Lá số tử vi'}</h1>
        {reading.draft && <p className="notice">Bản xem thử: lời bình luận đang chờ duyệt.</p>}
        <p>Bài này đọc lá số theo lối xưa để bạn tự soi lại. Nó không cho biết điều gì chắc chắn sẽ xảy ra.</p>
        <div className="row noprint">
          <button onClick={onBack}>Sửa thông tin</button>
          <button onClick={() => window.print()}>In hoặc lưu PDF</button>
        </div>
      </header>

      <section className="band laso">
        <h2>Lá số 12 cung</h2>
        <div className="tuvi">
          {cells.map((cell, i) => <Cell key={i} cell={cell} place={i} state={state(i)} onPick={() => setChosen(i)} />)}
          <dl className="giua">
            {facts.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}
          </dl>
        </div>
        <ul className="chugiai" aria-label="Màu theo ngũ hành">
          {Object.entries(ELEMENTS).map(([label, key]) => <li key={key} className={`e-${key}`}>{label}</li>)}
          <li>M miếu, V vượng, Đ đắc, B bình hòa, H hãm</li>
          <li>L. sao của năm xem, ĐV đại vận, LN lưu niên</li>
        </ul>
        <p className="aside noprint" aria-live="polite">
          <span>
            Đang chọn cung <b>{palace(chosen)}</b>. Đọc cùng hai cung tam hợp {palace(chosen + 4)} và {palace(chosen + 8)}, cung đối diện {palace(chosen + 6)}.
          </span>
          <button onClick={() => read(chosen)}>Đọc bình luận cung {palace(chosen)}</button>
        </p>
      </section>

      <section className="band part">
        <h2>1. Nhìn chung</h2>
        <div className="body">
          {reading.overview.map((b) => <article key={b.title} className="detail"><h3>{b.title}</h3><p>{b.text}</p></article>)}
          <div className="aside">{reading.levels.map((text) => <p key={text}>{text}</p>)}</div>
        </div>
      </section>

      <section className="band part">
        <h2>2. Mười hai cung</h2>
        <div className="body">
          {reading.palaces.map((p) => (
            <article key={p.place} id={`cung-${p.place}`} className="pairrow">
              <h3>{p.palace} <small>tại {cells[p.place].stem} {cells[p.place].branch}</small></h3>
              <p className="where">{p.about}</p>
              {p.blocks.map((b) => <div key={b.title} className="detail"><h4>{b.title}</h4><p>{b.text}</p></div>)}
              <p className="ask">{p.question}</p>
              <details className="steps">
                <summary>Mọi sao trong cung</summary>
                <p>{[...cells[p.place].main, ...cells[p.place].minor, ...cells[p.place].flow].map((s) => s.name).join(', ')}</p>
              </details>
            </article>
          ))}
        </div>
      </section>

      <section className="band part">
        <h2>3. Giai đoạn này và năm {view.year}</h2>
        <div className="body">
          {reading.now.map((b) => <article key={b.title} className="detail"><h3>{b.title}</h3><p>{b.text}</p></article>)}
          <h3>Các chặng mười năm</h3>
          <ol className="time">
            {reading.palaces
              .map((p) => ({ ...p, from: cells[p.place].from_age }))
              .sort((a, b) => a.from - b.from)
              .slice(0, 9)
              .map((p) => (
                <li key={p.place} className={p.place === view.decade_place ? 'now' : ''}>
                  <b className="n">{p.from}</b>
                  <div>
                    <h4>{p.from} đến {p.from + 9} tuổi: {p.palace} {p.place === view.decade_place && <em>đang ở đây</em>}</h4>
                    <p>{p.phase}</p>
                  </div>
                </li>
              ))}
          </ol>
          <p className="where">
            Tuổi ở đây là tuổi âm. Tử vi là một hệ thống diễn giải truyền thống, chưa được chứng minh là dự báo đúng. Đừng dùng lá
            số để chẩn đoán sức khỏe, đánh giá người khác hay quyết định tiền bạc, hôn nhân.
          </p>
        </div>
      </section>
    </main>
  )
}
