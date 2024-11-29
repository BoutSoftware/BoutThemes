"use client";

import React, { createContext, useState, ReactNode, useEffect } from 'react';

type Theme = 'light' | 'dark';
type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeContextType>({
  theme: 'light',
  toggleTheme: () => { },
});

export const ThemeProvider = ({ children, useSystemTheme = false, defaultTheme = 'light' }: { children: ReactNode; useSystemTheme?: boolean; defaultTheme?: Theme }) => {
  const [theme, setTheme] = useState<Theme>(defaultTheme);

  const toggleTheme = () => {
    const newTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(newTheme);
    localStorage.setItem('theme', newTheme);
  };

  useEffect(() => {
    const localStorageTheme = localStorage.getItem('theme') as Theme;

    if (localStorageTheme) {
      setTheme(localStorageTheme);
    }
  }, []);

  useEffect(() => {
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <ThemeScript useSystemTheme={useSystemTheme} defaultTheme={defaultTheme} />
      {children}
    </ThemeContext.Provider>
  );
};

const ThemeScript = ({ useSystemTheme = false, defaultTheme = 'light' }: { useSystemTheme?: boolean; defaultTheme?: Theme }) => {
  function script(useSystemTheme: boolean, defaultTheme: Theme) {
    // Window Variables
    const userPrefersDark = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches; // true | false
    const systemTheme = userPrefersDark ? "dark" : "light"; // "dark" | "light"
    const localStorageTheme = localStorage.getItem("theme"); // "dark" | "light" | null

    // Decide Theme
    const theme = localStorageTheme || (useSystemTheme ? systemTheme : defaultTheme);

    // Save Theme
    if (!localStorageTheme) {
      localStorage.setItem("theme", theme);
    }

    // Apply Theme to HTML
    document.documentElement.classList.remove("light", "dark");
    document.documentElement.classList.add(theme);
  }

  return (
    <script
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: `(${script.toString()})(${useSystemTheme}, '${defaultTheme}')` }}
    />
  );
};

export const useTheme = () => React.useContext(ThemeContext);