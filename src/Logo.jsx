import { school } from './content'

// شعار القسم: لو فيه school.logo في content.js بيظهر هو، غير كده يظهر الشعار الافتراضي
export function Logo({ size = 38 }) {
  if (school.logo) return <img className="logoimg" src={school.logo} style={{ height: size, width: 'auto' }} alt={'شعار ' + school.name} />
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={'شعار ' + school.division}>
      <circle cx="32" cy="32" r="31" fill="#fff" />
      <circle cx="32" cy="32" r="28.5" fill="var(--pri)" />
      <circle cx="32" cy="32" r="24.5" fill="none" stroke="var(--sand)" strokeWidth="1.6" strokeDasharray="2.5 2.2" />
      <path d="M32 22c-5-3-10-3.5-14-2.6v21c4-.9 9-.4 14 2.6 5-3 10-3.5 14-2.6v-21c-4-.9-9-.4-14 2.6z" fill="#fff" />
      <path d="M32 22v21" stroke="var(--pri)" strokeWidth="1.6" />
      <path d="M21.5 26h7M21.5 30h7M21.5 34h6M35.5 26h7M35.5 30h7M35.5 34h6" stroke="var(--pri)" strokeWidth="1.3" strokeLinecap="round" opacity=".55" />
      <path d="M24 47.5h16" stroke="var(--sand)" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="32" cy="14.5" r="2.6" fill="var(--sand)" />
    </svg>
  )
}
