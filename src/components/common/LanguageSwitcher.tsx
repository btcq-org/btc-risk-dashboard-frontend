import { Select, SelectItem } from '@heroui/react'
import { useI18nStore } from '../../stores/i18nStore'
import { useTranslation } from 'react-i18next'
import Flag from 'react-world-flags'

const languages = [
  { code: 'en', name: 'English', countryCode: 'US' },
  { code: 'es', name: 'Español', countryCode: 'ES' },
  { code: 'fr', name: 'Français', countryCode: 'FR' }
]

export const LanguageSwitcher = () => {
  const { language, setLanguage } = useI18nStore()
  const { t } = useTranslation()

  const handleLanguageChange = (newLanguage: string) => {
    setLanguage(newLanguage as 'en' | 'es' | 'fr')
  }

  const currentLanguage = languages.find(lang => lang.code === language) || languages[0]

  return (
    <Select
      selectedKeys={new Set([language])}
      onSelectionChange={(keys) => {
        const key = keys instanceof Set ? keys.values().next().value : Array.from(keys)[0]
        if (key) {
          handleLanguageChange(key as string)
        }
      }}
      disallowEmptySelection
      size="sm"
      variant="bordered"
      classNames={{
        base: "w-[124px]",
        trigger:
          "min-h-9 h-9 rounded-full border border-rule bg-transparent shadow-none transition-colors duration-300 ease-out data-[hover=true]:bg-sunk data-[open=true]:bg-sunk data-[focus=true]:border-fg-faint",
        value: "text-fg",
        selectorIcon: "text-fg-muted",
        popoverContent: "z-[2000] rounded-xl border border-rule bg-panel p-1 shadow-[0_12px_32px_-12px_rgba(0,0,0,0.6)]",
        listbox: "p-0",
      }}
      aria-label={t('settings.selectLanguage')}
      renderValue={() => (
        <div className="flex items-center gap-2">
          <Flag code={currentLanguage.countryCode} className="h-3 w-4 rounded-[2px] object-cover" />
          <span className="font-mono text-xs text-fg">
            {currentLanguage.name}
          </span>
        </div>
      )}
    >
      {languages.map((lang) => (
        <SelectItem 
          key={lang.code} 
          textValue={lang.name}
          classNames={{
            base: "rounded-lg text-fg data-[hover=true]:bg-sunk data-[hover=true]:text-fg data-[selectable=true]:focus:bg-sunk data-[selected=true]:bg-sunk",
            title: "font-mono text-xs"
          }}
        >
          <div className="flex items-center gap-2">
            <Flag code={lang.countryCode} className="h-3 w-4 rounded-[2px] object-cover" />
            <span className="font-mono text-xs">{lang.name}</span>
          </div>
        </SelectItem>
      ))}
    </Select>
  )
}

