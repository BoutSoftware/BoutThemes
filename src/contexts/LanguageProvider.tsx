import React, { createContext, useState, ReactNode } from 'react';

type Language = 'en' | 'es';
type LanguageContextType = {
    language: Language;
    switchLanguage: (lang: Language) => void;
};

export const LanguageContext = createContext<LanguageContextType>({
    language: 'en',
    switchLanguage: () => { },
});

export const LanguageProvider = ({ children }: { children: ReactNode }) => {
    const [language, setLanguage] = useState<Language>('en');

    const switchLanguage = (lang: Language) => {
        setLanguage(lang);
    };

    return (
        <LanguageContext.Provider value={{ language, switchLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
};