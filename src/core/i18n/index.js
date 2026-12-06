import i18n from "i18next";
import { initialReactI18next } from "react-i18next";
import ar from "./locales/ar.json";
import en from "./locales/en.json";

const savedLang = localStorage.getItem("app_lang") || "ar";


i18n.use(initialReactI18next).init({
    resources: {
        ar: { translation: ar },
        en: { translation: en }
    },
    lng: savedLang,
    fallbackLng: "ar",
    interpolation: {
        escapeValue: false
    }
});

i18n.on('languageChanged', (lng) => {
    localStorage.setItem("app_lang", lng);
})

export default i18n;