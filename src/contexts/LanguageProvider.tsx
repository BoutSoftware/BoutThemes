"use client";

import { deepMerge, Language, LanguageResourcesWithDefault } from "@/language";
import { createContext, useContext, useEffect, useState } from "react";
import React from "react";

// CONTEXT
interface LanguageContextType {
    language: Language | undefined;
    changeLanguage: (language: Language) => void;
}
export const LanguageContext = createContext<LanguageContextType>({
    language: undefined,
    changeLanguage: () => { },
});

function saveLanguageToStorage(language: Language) {
    localStorage.setItem("language", language);
    document.cookie = `language=${language}; path=/; max-age=${60 * 60 * 24 * 365}`; // 1 year expiration
}

function getDefaultLanguage({ defaultLanguage, appLanguages }: { defaultLanguage: Language; appLanguages: Language[] }): Language {
    let language = defaultLanguage;

    const storedLanguage = localStorage.getItem("language") as Language | null;
    if (storedLanguage && appLanguages.includes(storedLanguage)) {
        language = storedLanguage;
    }

    const cookiesLanguage = document.cookie.split("; ").find(row => row.startsWith("language="))?.split("=")[1] as Language | undefined;
    if (cookiesLanguage && appLanguages.includes(cookiesLanguage)) {
        language = cookiesLanguage;
    }

    const browserLanguage = navigator.language.split("-")[0] as Language;
    if (browserLanguage && appLanguages.includes(browserLanguage)) {
        language = browserLanguage;
    }


    if (language !== cookiesLanguage || language !== storedLanguage) {
        saveLanguageToStorage(language);
    }

    return language;
}

// LANGUAGE PROVIDER
/**
 * Provides a React context for managing and switching application languages.
 * 
 * This provider component manages the current language state, persists the selected language
 * in localStorage and cookies, and merges language resources for the selected language with the default language.
 * It also exposes a function to change the language and updates the context accordingly.
 *
 * @template Structure - The shape of the language resource object.
 * @template DefaultLanguage - The type representing the default language.
 *
 * @param props.children - The React children nodes to be rendered within the provider.
 * @param props.defaultLanguage - The default language to use if none is selected or stored.
 * @param props.languageResources - An optional object containing language resources keyed by language.
 * @param props.appLanguages - An array of supported languages for the application.
 *
 * @returns A React context provider that supplies the current language, a function to change the language,
 *          and the current language resource to its descendants.
 */
export function LanguageProvider<DefaultLanguage extends Language>(
    { children, defaultLanguage, appLanguages }:
        { children: React.ReactNode, defaultLanguage: DefaultLanguage, appLanguages: Language[] }
) {
    const [language, setLanguage] = useState<Language>(getDefaultLanguage({ defaultLanguage, appLanguages }));

    const handleChangeLanguage = React.useCallback((language: Language) => {
        if (!appLanguages.includes(language)) {
            console.error(`Language ${language} is not supported (supported languages: ${appLanguages.join(', ')})`);
        }

        setLanguage(language);
        saveLanguageToStorage(language);
        return;
    }, [appLanguages, defaultLanguage]);

    return (
        <LanguageContext.Provider value={{ language, changeLanguage: handleChangeLanguage }}>
            {children}
        </LanguageContext.Provider>
    );
}


/**
 * Higher-order function to create a language provider and related hooks for managing application languages.
 * 
 * @param params.defaultLanguage - The default language to use if none is selected or stored. 
 * @returns An object containing the LanguageProvider component, the useLanguage hook, the useTranslation hook, and a function to create language resources.
 * 
 * @example
 * export const { LanguageProvider, useLanguage, useTranslation } = boutLanguage({
 *   defaultLanguage: 'en',
 *   appLanguages: ['en', 'es', 'fr'],
 * });
 * 
 * @throws Will throw an error if the default language is not included in the appLanguages array.
 */
export function boutLanguage<DefaultLanguage extends Language, AppLanguages extends Language[]>(
    { defaultLanguage, appLanguages }: { defaultLanguage: DefaultLanguage, appLanguages: AppLanguages }
) {
    if (!appLanguages.includes(defaultLanguage)) {
        throw new Error(`Default language ${defaultLanguage} must be included in appLanguages (${appLanguages.join(', ')})`);
    }

    const LangProvider = ({ children }: { children: React.ReactNode }) => (
        <LanguageProvider defaultLanguage={defaultLanguage} appLanguages={appLanguages} >
            {children}
        </LanguageProvider>
    );

    /**
     * Custom hook to access the current language and its resources.
     * This hook retrieves the current language from the LanguageContext and merges the language resources for that language with the default language's resources to ensure a complete structure.
     * 
     * @param LanguageResources - An object containing language resources for each supported language, with the default language's resources being complete and the others being optional and potentially partial.
     * @returns The merged language resources for the current language, ensuring that all properties from the default language are included even if they are missing in the current language's resources.
     */
    function useTranslation<Structure>(LanguageResources: LanguageResourcesWithDefault<Structure, DefaultLanguage>) {
        const { language } = useLanguage();

        if (!language) return LanguageResources[defaultLanguage];

        // Ensure the language's resources are complete by merging with the default language's resources
        const mergedResources = deepMerge(
            LanguageResources[language as keyof typeof LanguageResources],
            LanguageResources[defaultLanguage],
        );

        return mergedResources as Structure;
    }

    function cLangResources<Structure>(languageResources: LanguageResourcesWithDefault<Structure, DefaultLanguage>) {
        return languageResources
    }

    /**
     * Custom React hook to access the current language context.
     *
     * @template Structure - The expected structure of the language context value.
     * @returns The current value of the LanguageContext, typed as `LanguageContextType<Structure>`.
     *
     * @example
     * const { language, setLanguage } = useLanguage<MyLanguageStructure>();
     */
    function useLanguage() {
        return useContext(LanguageContext);
    }

    return {
        defaultLanguage,
        appLanguages,
        LanguageProvider: LangProvider,
        useLanguage,
        useTranslation,
        createLanguageResources: cLangResources,
    }
}