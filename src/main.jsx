import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import Hub from './hub/Hub'
import Admin from './admin/Admin'
import './styles.css'

// #admin = لوحة التحكم، غير كده = البوابة
function App() {
  const [hash, setHash] = useState(location.hash)
  useEffect(() => { const f = () => { setHash(location.hash); scrollTo(0, 0) }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f) }, [])
  return hash === '#admin' ? <Admin /> : <Hub />
}

createRoot(document.getElementById('root')).render(<App />)
