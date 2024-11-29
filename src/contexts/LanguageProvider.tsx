"use client";

import { createContext, useContext, useEffect, useState } from "react";
import React from "react";

type Languages = "en-US" | "es-MX" | "fr-FR" | "de-DE" | "ja-JP" | "ko-KR" | "zh-CN" | "zh-TW";

type LanguageResources<Structure> = {
    [key in Languages]?: Structure
}

interface LanguageContextType<Structure = unknown> {
    language: Languages;
    changeLanguage: (language: Languages) => void;
    currentResource: Structure;
}

export const LanguageContext = createContext<LanguageContextType>({
    language: "en-US",
    changeLanguage: () => { },
    currentResource: {} as unknown
});

export function LanguageProvider<Structure>(
    { children, defaultLanguage, languageResources }:
        { children: React.ReactNode, defaultLanguage: Languages, languageResources: LanguageResources<Structure> }
) {
    const [language, setLanguage] = useState<Languages>(defaultLanguage);
    const [currentResource, setCurrentResource] = useState<Structure>(languageResources[defaultLanguage]!);

    // Update the current resource when the language changes
    useEffect(() => {
        if (!languageResources[language]) {
            console.error(`Language ${language} is not supported`);
            return;
        }

        // Merge the default language resource with the current language resource
        // const defaultResource = languageResources[defaultLanguage]!;
        // const updatedResource = { ...defaultResource };

        // for (const key in defaultResource) {
        //     if (!Object.prototype.hasOwnProperty.call(languageResources[language], key)) {
        //         updatedResource[key] = defaultResource[key];
        //     } else {
        //         updatedResource[key] = languageResources[language][key];
        //     }
        // }

        // setCurrentResource(updatedResource);

        setCurrentResource(languageResources[language]!);
    }, [defaultLanguage, language, languageResources]);

    // Set the language from the stored language or the browser language
    useEffect(() => {
        const storedLanguage = localStorage.getItem("language");
        const browserLanguage = navigator.language as Languages;

        const languageToSet = storedLanguage || languageResources[browserLanguage] ? browserLanguage : defaultLanguage;

        if (!languageResources[languageToSet]) {
            // If language is not supported, find the closest supported language (e.g. "en-GB" -> "en-US")
            // const closestLanguage = Object.keys(languageResources).find((lang) => lang.startsWith(languageToSet.split("-")[0]));
            // if (closestLanguage) {
            //     console.warn(`Language ${languageToSet} is not supported, using ${closestLanguage} instead`);
            //     setLanguage(closestLanguage as Languages);
            //     localStorage.setItem("language", closestLanguage);
            //     return;
            // }

            console.error(`Language ${languageToSet} is not supported`);
            return;
        }

        if (!storedLanguage) localStorage.setItem("language", languageToSet);
        setLanguage(languageToSet);
    }, [defaultLanguage, languageResources]);

    const changeLanguage = (language: Languages) => {
        if (languageResources[language]) {
            setLanguage(language);
            localStorage.setItem("language", language);
            return;
        }

        console.error(`Language ${language} is not supported`);
    }

    return (
        <LanguageContext.Provider value={{ language, changeLanguage, currentResource: currentResource as Structure }}>
            {children}
        </LanguageContext.Provider>
    );
}

// const useLanguage = <Structure>() => useContext(languageContext) as LanguageContext<Structure>;
export function useLanguage<Structure>(): LanguageContextType<Structure> {
    return useContext(LanguageContext) as LanguageContextType<Structure>;
}

export function createLanguageResources<Structure>(
    resources: LanguageResources<Structure>
): LanguageResources<Structure> {
    return resources;
}


// ----------------------------------------


class LanguageTheme<Structure> {
    private defaultLanguage: Languages;
    private languageResources: LanguageResources<Structure>;

    constructor(defaultLanguage: Languages, languageResources: LanguageResources<Structure>) {
        this.defaultLanguage = defaultLanguage;
        this.languageResources = languageResources;
    }

    public languageContext = createContext<LanguageContextType<Structure>>({
        changeLanguage: () => { },
        currentResource: {} as Structure,
        language: "en-US"
    });

    public LanguageProvider = ({ children, defaultLanguage, languageResources }: { children: React.ReactNode, defaultLanguage: Languages, languageResources: LanguageResources<Structure> }) => {
        const [language, setLanguage] = useState<Languages>(defaultLanguage);
        const [currentResource, setCurrentResource] = useState<Structure>(languageResources[defaultLanguage]!);

        // Update the current resource when the language changes
        useEffect(() => {
            setCurrentResource(languageResources[language]!);
        }, [language, languageResources]);

        // Set the language from the stored language or the browser language
        useEffect(() => {
            const storedLanguage = localStorage.getItem("language");
            const browserLanguage = navigator.language as Languages;

            const languageToSet = storedLanguage || languageResources[browserLanguage] ? browserLanguage : defaultLanguage;

            if (!languageResources[languageToSet]) {
                console.error(`Language ${languageToSet} is not supported`);
                return;
            }

            if (!storedLanguage) localStorage.setItem("language", languageToSet);

            setLanguage(languageToSet);
        }, [defaultLanguage, languageResources]);

        const changeLanguage = (language: Languages) => {
            if (languageResources[language]) {
                setLanguage(language);
                localStorage.setItem("language", language);
                return;
            }

            console.error(`Language ${language} is not supported`);
        }

        return (
            <this.languageContext.Provider value={{ language, changeLanguage, currentResource: currentResource as Structure }}>
                {children}
            </this.languageContext.Provider>
        );
    }

    public getLanguageResources = () => this.languageResources;
    public setLanguageResources = (resources: LanguageResources<Structure>) => this.languageResources = resources;
    public addLanguageResource = (language: Languages, resource: Structure) => this.languageResources[language] = resource;
}