
import { Languages } from 'lucide-react'
import { LANGUAGES, useLanguage } from '../../context/LanguageContext.jsx'

export default function LanguageSwitcher({ compact = false }) {
  const { language, setLanguage, t } = useLanguage()

  return (
    <label className="inline-flex min-w-0 items-center gap-2 rounded-xl border border-blue-100 bg-white px-3 py-2 text-sm shadow-sm">
      <Languages className="h-4 w-4 shrink-0 text-brand-600" />
      {!compact && (
        <span className="hidden text-xs font-semibold text-slate-500 sm:inline">
          {t('language')}
        </span>
      )}
      <select
        value={language}
        onChange={(event) => setLanguage(event.target.value)}
        aria-label={t('language')}
        className="min-w-0 max-w-[115px] cursor-pointer bg-transparent text-sm font-semibold text-ink outline-none"
      >
        {LANGUAGES.map((item) => (
          <option key={item.code} value={item.code}>
            {item.nativeName}
          </option>
        ))}
      </select>
    </label>
  )
}
