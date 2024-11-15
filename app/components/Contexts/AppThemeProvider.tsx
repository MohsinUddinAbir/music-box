"use client";

import React, { useState, useEffect, useRef, useLayoutEffect, useMemo, createContext, useContext, useCallback } from "react";

React.useLayoutEffect = React.useEffect;

function useStorageTheme(key: string) {
  // const [theme, setTheme] = useState<'light' | 'dark'>(() => {
  //   if (typeof window !== 'undefined') {
  //     const isDark =
  //       !!window.matchMedia &&
  //       window.matchMedia('(prefers-color-scheme: dark)').matches
  //     const userPreference = isDark ? 'dark' : 'light'

  //     const storedTheme = localStorage.getItem(key)
  //     if (storedTheme) {
  //       return storedTheme == 'dark' ? 'dark' : 'light'
  //     } else {
  //       return userPreference
  //     }
  //   }
  //   return 'light' // default theme when rendering on the server
  // })

  const [theme, setTheme] = useState<"light" | "dark">("dark"); // default theme

  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem(key, theme.toString());
    }
  }, [theme, key]);

  return { theme, setTheme };
}

type ContextTypes = {
  theme: "light" | "dark";
  toggleTheme: () => void;
};

export const AppThemeContext = createContext<ContextTypes>({} as ContextTypes);

export function useThemeContext() {
  return useContext(AppThemeContext);
}

const AppThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const { theme, setTheme } = useStorageTheme("theme");

  useLayoutEffect(() => {
    if (typeof window !== "undefined") {
      if (theme == "dark") {
        document.documentElement.classList.add("dark");
      } else {
        document.documentElement.classList.remove("dark");
      }
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    if (theme === "light") setTheme("dark");
    else setTheme("light");
  }, [theme, setTheme]);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
    }),
    [theme, toggleTheme]
  );

  return <AppThemeContext.Provider value={value}>{children}</AppThemeContext.Provider>;
};

export default AppThemeProvider;
