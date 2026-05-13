import React, { createContext, useContext, useEffect, useState } from 'react'
import AsyncStorage from '@react-native-async-storage/async-storage'

type Language = 'ru' | 'kz'

type LanguageContextType = {
  language: Language
  /** true once the AsyncStorage read has completed */
  isLoaded: boolean
  /** true if a language was explicitly stored — false on first launch */
  isSet: boolean
  setLanguage: (lang: Language) => void
}

const LanguageContext = createContext<LanguageContextType>({
  language: 'ru',
  isLoaded: false,
  isSet: false,
  setLanguage: () => {},
})

const LANG_KEY = 'icare_language'

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLangState] = useState<Language>('ru')
  const [isLoaded, setIsLoaded] = useState(false)
  const [isSet, setIsSet] = useState(false)

  useEffect(() => {
    AsyncStorage.getItem(LANG_KEY)
      .then((v) => {
        if (v === 'ru' || v === 'kz') {
          setLangState(v)
          setIsSet(true)
        }
      })
      .catch(() => {
        // Storage unavailable — fall back to default 'ru', treat as unset
      })
      .finally(() => {
        setIsLoaded(true)
      })
  }, [])

  function setLanguage(lang: Language) {
    setLangState(lang)
    setIsSet(true)
    AsyncStorage.setItem(LANG_KEY, lang).catch(() => {})
  }

  return (
    <LanguageContext.Provider value={{ language, isLoaded, isSet, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  return useContext(LanguageContext)
}
