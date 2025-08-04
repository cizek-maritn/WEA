import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import cs from "./locales/cs/translation.json";
import en from "./locales/en/translation.json";

const resources = {
  cs: {
    translation: cs,
  },
  en: {
    translation: en,
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: "cs",
  fallbackLng: "cs",
  interpolation: { escapeValue: false },
});

export default i18n;
