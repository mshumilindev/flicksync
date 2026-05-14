import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'

import {
  resolveBrowserLanguage,
} from '@/shared/i18n/locales'
import { enCommon } from '@/shared/i18n/resources/en/common'
import { ukCommon } from '@/shared/i18n/resources/uk/common'
import { plCommon } from '@/shared/i18n/resources/pl/common'
import { deCommon } from '@/shared/i18n/resources/de/common'
import { frCommon } from '@/shared/i18n/resources/fr/common'
import { esCommon } from '@/shared/i18n/resources/es/common'
import { itCommon } from '@/shared/i18n/resources/it/common'
import { ptCommon } from '@/shared/i18n/resources/pt/common'
import { nlCommon } from '@/shared/i18n/resources/nl/common'
import { svCommon } from '@/shared/i18n/resources/sv/common'
import { noCommon } from '@/shared/i18n/resources/no/common'
import { daCommon } from '@/shared/i18n/resources/da/common'
import { fiCommon } from '@/shared/i18n/resources/fi/common'
import { csCommon } from '@/shared/i18n/resources/cs/common'
import { skCommon } from '@/shared/i18n/resources/sk/common'
import { huCommon } from '@/shared/i18n/resources/hu/common'
import { roCommon } from '@/shared/i18n/resources/ro/common'
import { bgCommon } from '@/shared/i18n/resources/bg/common'
import { elCommon } from '@/shared/i18n/resources/el/common'
import { trCommon } from '@/shared/i18n/resources/tr/common'
import { hrCommon } from '@/shared/i18n/resources/hr/common'
import { srCommon } from '@/shared/i18n/resources/sr/common'
import { slCommon } from '@/shared/i18n/resources/sl/common'
import { etCommon } from '@/shared/i18n/resources/et/common'
import { lvCommon } from '@/shared/i18n/resources/lv/common'
import { ltCommon } from '@/shared/i18n/resources/lt/common'
import { zhCommon } from '@/shared/i18n/resources/zh/common'
import { jaCommon } from '@/shared/i18n/resources/ja/common'
import { koCommon } from '@/shared/i18n/resources/ko/common'
import { SUPPORTED_LANGUAGES } from '@/shared/i18n/locales'

void i18n.use(initReactI18next).init({
  resources: {
    en: {
      common: enCommon,
    },
    uk: {
      common: ukCommon,
    },
    pl: {
      common: plCommon,
    },
    de: {
      common: deCommon,
    },
    fr: {
      common: frCommon,
    },
    es: {
      common: esCommon,
    },
    it: {
      common: itCommon,
    },
    pt: {
      common: ptCommon,
    },
    nl: {
      common: nlCommon,
    },
    sv: {
      common: svCommon,
    },
    no: {
      common: noCommon,
    },
    da: {
      common: daCommon,
    },
    fi: {
      common: fiCommon,
    },
    cs: {
      common: csCommon,
    },
    sk: {
      common: skCommon,
    },
    hu: {
      common: huCommon,
    },
    ro: {
      common: roCommon,
    },
    bg: {
      common: bgCommon,
    },
    el: {
      common: elCommon,
    },
    tr: {
      common: trCommon,
    },
    hr: {
      common: hrCommon,
    },
    sr: {
      common: srCommon,
    },
    sl: {
      common: slCommon,
    },
    et: {
      common: etCommon,
    },
    lv: {
      common: lvCommon,
    },
    lt: {
      common: ltCommon,
    },
    zh: {
      common: zhCommon,
    },
    ja: {
      common: jaCommon,
    },
    ko: {
      common: koCommon,
    },
  },
  lng: resolveBrowserLanguage(),
  fallbackLng: 'en',
  supportedLngs: [...SUPPORTED_LANGUAGES],
  load: 'languageOnly',
  nonExplicitSupportedLngs: true,
  defaultNS: 'common',
  ns: ['common'],
  interpolation: {
    escapeValue: false,
  },
})

if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.resolvedLanguage || i18n.language || 'en'
  void i18n.on('languageChanged', (language) => {
    document.documentElement.lang = language
  })
}

export { i18n }
