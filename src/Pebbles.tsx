// Con số xếp bằng sỏi, theo cách người học Pythagoras từng hình dung số.
const LAYOUT: Record<number, [number, number][]> = {
  0: [],
  1: [[2, 2]],
  2: [[1, 2], [3, 2]],
  3: [[2, 1], [1, 3], [3, 3]],
  4: [[1, 1], [3, 1], [1, 3], [3, 3]],
  5: [[1, 1], [3, 1], [2, 2], [1, 3], [3, 3]],
  6: [[2, 1], [1.5, 2], [2.5, 2], [1, 3], [2, 3], [3, 3]],
  7: [[1.5, 1], [2.5, 1], [1, 2], [2, 2], [3, 2], [1.5, 3], [2.5, 3]],
  8: [[1, 1], [2, 1], [3, 1], [1, 2], [3, 2], [1, 3], [2, 3], [3, 3]],
  9: [[1, 1], [2, 1], [3, 1], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [3, 3]],
}

export function Pebbles({ n }: { n: number }) {
  const root = n > 9 ? String(n).split('').reduce((sum, d) => sum + Number(d), 0) : n
  return (
    <svg className="pebbles" viewBox="0.3 0.3 3.4 3.4" aria-hidden="true">
      {(LAYOUT[root] ?? []).map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="0.38" />
      ))}
    </svg>
  )
}

// Thứ tự ô theo lưới Phillips: hàng trên 3 6 9, giữa 2 5 8, dưới 1 4 7.
const CELLS = [3, 6, 9, 2, 5, 8, 1, 4, 7]

export function BirthGrid({ digits, label }: { digits: string; label: string }) {
  return (
    <div className="birthgrid" role="img" aria-label={label}>
      {CELLS.map((n) => {
        const count = digits.split(String(n)).length - 1
        return (
          <div key={n} className={count ? 'on' : ''}>
            <Pebbles n={n} />
            <b>{count ? String(n).repeat(count) : n}</b>
          </div>
        )
      })}
    </div>
  )
}
