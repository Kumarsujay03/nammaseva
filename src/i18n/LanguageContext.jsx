import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { translations } from "./translations";

const STORAGE_KEY = "namma-seva-language";
const LanguageContext = createContext(null);

function readStoredLanguage() {
  try {
    return localStorage.getItem(STORAGE_KEY) === "kn" ? "kn" : "en";
  } catch {
    return "en";
  }
}

// t("key") or t("key", { count: 3 }) fills {count} in the text.
function translate(language, key, values) {
  const text = translations[language][key] ?? translations.en[key] ?? key;
  if (!values) return text;
  return text.replace(/\{(\w+)\}/g, (match, name) => (values[name] == null ? match : String(values[name])));
}

export function LanguageProvider({ children }) {
  const [language, setLanguageState] = useState(readStoredLanguage);

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = useCallback((nextLanguage) => {
    try {
      localStorage.setItem(STORAGE_KEY, nextLanguage);
    } catch {
      // Private browsing can block storage; the choice still applies to this visit.
    }
    setLanguageState(nextLanguage);
  }, []);

  const t = useCallback((key, values) => translate(language, key, values), [language]);

  const value = useMemo(() => ({ language, setLanguage, t }), [language, setLanguage, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within LanguageProvider");
  return context;
}
