import { REGION } from "@/config/region";
import React, { createContext, useContext, useState } from "react";

const LanguageContext = createContext(null);

function LanguageProvider({ children }) {
  const [language, setLanguage] = useState(REGION.defaultLanguage);

  return (
    <LanguageContext.Provider value={{ language, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

function useSelectedLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error(
      "useSelectedLanguage must be used within <LanguageProvider/>"
    );
  }
  return context;
}

export { LanguageProvider, useSelectedLanguage };
