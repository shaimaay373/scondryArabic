import { useEffect } from 'react'
import { X } from 'lucide-react'

export function Modal({ title, onClose, children, footer, wide }) {
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose()
    addEventListener('keydown', k); document.body.style.overflow = 'hidden'
    return () => { removeEventListener('keydown', k); document.body.style.overflow = '' }
  }, [onClose])
  return (
    <div className="mback" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className={'modal' + (wide ? ' wide' : '')} role="dialog" aria-modal="true" aria-label={title}>
        <div className="mhead"><h3>{title}</h3><button className="icon-btn" onClick={onClose} aria-label="إغلاق"><X size={18} /></button></div>
        <div className="mbody">{children}</div>
        {footer && <div className="mfoot">{footer}</div>}
      </div>
    </div>
  )
}

export function Confirm({ text, yes = 'تأكيد', onYes, onClose }) {
  return (
    <Modal title="تأكيد" onClose={onClose} footer={<>
      <button className="btn ghost" onClick={onClose}>إلغاء</button>
      <button className="btn danger" onClick={() => { onYes(); onClose() }}>{yes}</button>
    </>}><p className="m0">{text}</p></Modal>
  )
}

export const Field = ({ label, hint, error, children }) => (
  <label className="field"><span>{label}</span>{children}{error ? <small className="err">{error}</small> : hint && <small>{hint}</small>}</label>
)
