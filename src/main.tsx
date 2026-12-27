import '@fontsource/be-vietnam-pro/vietnamese-400.css'
import '@fontsource/be-vietnam-pro/latin-400.css'
import '@fontsource/be-vietnam-pro/vietnamese-700.css'
import '@fontsource/be-vietnam-pro/latin-700.css'
import './style.css'
import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Home } from './Home'
import { Method, Privacy, Profiles } from './Pages'
import { Pair } from './Pair'
import { Report } from './Report'
import { useProfiles } from './store'
import { Tuvi } from './Tuvi'

function App() {
  const [hash, setHash] = useState(location.hash)
  const profiles = useProfiles()
  useEffect(() => {
    const change = () => {
      setHash(location.hash)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', change)
    return () => window.removeEventListener('hashchange', change)
  }, [])

  const [, page, id] = hash.split('/')
  const profile = profiles.find((p) => p.id === id)
  return (
    <>
      <header className="top noprint">
        <a href="#/" className="brand">Tina</a>
        <nav aria-label="Trang chính">
          <a href="#/hop-doi">Xem hợp đôi</a>
          <a href="#/tu-vi">Lá số tử vi</a>
          <a href="#/ho-so">Hồ sơ</a>
          <a href="#/phuong-phap">Phương pháp</a>
          <a href="#/rieng-tu">Quyền riêng tư</a>
        </nav>
      </header>
      {page === 'bai' && profile ? <Report key={profile.id} profile={profile} />
        : page === 'bai' || page === 'ho-so' ? <Profiles />
        : page === 'hop-doi' ? <Pair />
        : page === 'tu-vi' ? <Tuvi />
        : page === 'phuong-phap' ? <Method />
        : page === 'rieng-tu' ? <Privacy />
        : <Home />}
      <footer className="band noprint">Tina là công cụ tự chiêm nghiệm, không phải lời tiên đoán.</footer>
    </>
  )
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>)
