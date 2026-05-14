export const SUPPORTED_LANGUAGES = [
  'en',
  'uk',
  'pl',
  'de',
  'fr',
  'es',
  'it',
  'pt',
  'nl',
  'sv',
  'no',
  'da',
  'fi',
  'cs',
  'sk',
  'hu',
  'ro',
  'bg',
  'el',
  'tr',
  'hr',
  'sr',
  'sl',
  'et',
  'lv',
  'lt',
  'zh',
  'ja',
  'ko',
] as const

export type SupportedLanguage = (typeof SUPPORTED_LANGUAGES)[number]

export const LANGUAGE_OPTIONS: Array<{
  code: SupportedLanguage
  label: string
}> = [
  { code: 'en', label: 'English' },
  { code: 'uk', label: 'Українська' },
  { code: 'pl', label: 'Polski' },
  { code: 'de', label: 'Deutsch' },
  { code: 'fr', label: 'Français' },
  { code: 'es', label: 'Español' },
  { code: 'it', label: 'Italiano' },
  { code: 'pt', label: 'Português' },
  { code: 'nl', label: 'Nederlands' },
  { code: 'sv', label: 'Svenska' },
  { code: 'no', label: 'Norsk' },
  { code: 'da', label: 'Dansk' },
  { code: 'fi', label: 'Suomi' },
  { code: 'cs', label: 'Čeština' },
  { code: 'sk', label: 'Slovenčina' },
  { code: 'hu', label: 'Magyar' },
  { code: 'ro', label: 'Română' },
  { code: 'bg', label: 'Български' },
  { code: 'el', label: 'Ελληνικά' },
  { code: 'tr', label: 'Türkçe' },
  { code: 'hr', label: 'Hrvatski' },
  { code: 'sr', label: 'Srpski' },
  { code: 'sl', label: 'Slovenščina' },
  { code: 'et', label: 'Eesti' },
  { code: 'lv', label: 'Latviešu' },
  { code: 'lt', label: 'Lietuvių' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
  { code: 'ko', label: '한국어' },
] as const

const LANGUAGE_FLAGS: Record<SupportedLanguage, string> = {
  en: '🇬🇧',
  uk: '🇺🇦',
  pl: '🇵🇱',
  de: '🇩🇪',
  fr: '🇫🇷',
  es: '🇪🇸',
  it: '🇮🇹',
  pt: '🇵🇹',
  nl: '🇳🇱',
  sv: '🇸🇪',
  no: '🇳🇴',
  da: '🇩🇰',
  fi: '🇫🇮',
  cs: '🇨🇿',
  sk: '🇸🇰',
  hu: '🇭🇺',
  ro: '🇷🇴',
  bg: '🇧🇬',
  el: '🇬🇷',
  tr: '🇹🇷',
  hr: '🇭🇷',
  sr: '🇷🇸',
  sl: '🇸🇮',
  et: '🇪🇪',
  lv: '🇱🇻',
  lt: '🇱🇹',
  zh: '🇨🇳',
  ja: '🇯🇵',
  ko: '🇰🇷',
}

const LANGUAGE_ALIASES: Record<string, SupportedLanguage> = {
  ru: 'uk',
  nb: 'no',
  nn: 'no',
  ptbr: 'pt',
  zhcn: 'zh',
  zhtw: 'zh',
  zhhk: 'zh',
}

export const resolveSupportedLanguage = (value: string | null | undefined): SupportedLanguage | null => {
  if (!value) {
    return null
  }

  const normalized = value.toLowerCase().replace(/[^a-z]/g, '')
  const directMatch = SUPPORTED_LANGUAGES.find((language) => language === normalized)

  if (directMatch) {
    return directMatch
  }

  const aliasedMatch = LANGUAGE_ALIASES[normalized]
  if (aliasedMatch) {
    return aliasedMatch
  }

  const short = value.toLowerCase().split('-')[0]
  const shortMatch = SUPPORTED_LANGUAGES.find((language) => language === short)

  if (shortMatch) {
    return shortMatch
  }

  return LANGUAGE_ALIASES[short] ?? null
}

export const resolveBrowserLanguage = (): SupportedLanguage => {
  if (typeof navigator === 'undefined') {
    return 'en'
  }

  const preferredLanguages = [...(navigator.languages ?? []), navigator.language].filter(Boolean)

  for (const language of preferredLanguages) {
    const resolved = resolveSupportedLanguage(language)

    if (resolved) {
      return resolved
    }
  }

  return 'en'
}

export const getLanguageLabel = (language: string | null | undefined) =>
  LANGUAGE_OPTIONS.find((option) => option.code === (resolveSupportedLanguage(language) ?? 'en'))?.label ?? 'English'

export const getLanguageFlag = (language: string | null | undefined) =>
  LANGUAGE_FLAGS[resolveSupportedLanguage(language) ?? 'en']
