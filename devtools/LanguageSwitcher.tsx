import { getLocale, locales, setLocale } from '@/paraglide/runtime.js'

export function LanguageSwitcher() {
  const current = getLocale()

  return (
    <div className="ml-auto flex gap-1">
      {locales.map((locale) => (
        <button
          key={locale}
          type="button"
          onClick={() => setLocale(locale)}
          className={`rounded px-2 py-1 text-xs uppercase transition-colors ${
            current === locale
              ? 'bg-primary text-primary-foreground'
              : 'bg-muted hover:bg-muted/80'
          }`}
        >
          {locale}
        </button>
      ))}
    </div>
  )
}
