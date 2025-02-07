import { REGION } from "./region";
import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: REGION.defaultLanguage.languageCode,
    detection: {
      order: ["localStorage"],
      caches: ["localStorage"],
    },
    resources: {
      en: {
        translation: {
          getStarted: "Let’s Get Started",
          pleaseLoginToContinue: "Please Login to Continue",
          otpVerification: "OTP Verification",
        },
      },
      ne: {
        translation: {
          getStarted: "आउनुस् सुरू गरौं ",
          pleaseLoginToContinue: "कृपया जारी राख्न लगइन गर्नुहोस्",
          otpVerification: "ओटीपी प्रमाणीकरण ",
        },
      },
      bn: {
        translation: {
          getStarted: "চলুন শুরু করি",
          otpVerification: "ওটিপি যাচাইকরণ",
          pleaseLoginToContinue: "দয়া করে লগইন করুন চালিয়ে যেতে",
        },
      },
    },
  });

export { i18n };
