import { useEffect, useState } from 'react'

const TOTAL = 180
const CYCLE = 10

// Bài thở 3 phút: hít vào 4 giây, thở ra 6 giây.
export function Breath() {
  const [endsAt, setEndsAt] = useState<number | null>(null)
  const [left, setLeft] = useState(TOTAL)

  useEffect(() => {
    if (endsAt === null) return
    const timer = setInterval(() => {
      const rest = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000))
      setLeft(rest)
      if (rest === 0) setEndsAt(null)
    }, 250)
    return () => clearInterval(timer)
  }, [endsAt])

  const running = endsAt !== null
  const inhale = (TOTAL - left) % CYCLE < 4
  return (
    <div className="breath noprint">
      <div className={`stone ${running ? (inhale ? 'in' : 'out') : ''}`} aria-hidden="true" />
      <div>
        <h3>Thở chậm 3 phút</h3>
        <p>
          {running
            ? `${inhale ? 'Hít vào' : 'Thở ra'} · còn ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`
            : left === 0
              ? 'Xong rồi. Bạn để ý thấy điều gì?'
              : 'Hít vào 4 giây, thở ra 6 giây. Dừng lại nếu thấy khó chịu.'}
        </p>
        <button
          onClick={() => {
            setLeft(TOTAL)
            setEndsAt(running ? null : Date.now() + TOTAL * 1000)
          }}
        >
          {running ? 'Dừng' : 'Bắt đầu'}
        </button>
      </div>
    </div>
  )
}
