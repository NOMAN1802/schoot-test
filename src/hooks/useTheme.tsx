import { createContext, useContext, useEffect, useState } from "react";
import { useLocalStorage } from "./useLocalStorage";
import { ThemeMode } from "@/types/common.types";

type ThemeProviderProps = {
  children: React.ReactNode;
};

type ThemeContextType = {
  theme: string;
  setTheme: (theme: ThemeMode) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: ThemeProviderProps) {
  const { getItem, setItem } = useLocalStorage();
  const [theme, setTheme] = useState<string>("light");

  useEffect(() => {
    const storedTheme = getItem("theme") as ThemeMode | null;
    
    if (storedTheme) {
      if (storedTheme === "system") {
        const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
        setTheme(systemTheme);
        document.documentElement.classList.toggle("dark", systemTheme === "dark");
      } else {
        setTheme(storedTheme);
        document.documentElement.classList.toggle("dark", storedTheme === "dark");
      }
    } else {
      setTheme("light");
    }
  }, [getItem]);

  const handleThemeChange = (newTheme: ThemeMode) => {
    setItem("theme", newTheme);
    
    if (newTheme === "system") {
      const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
      document.documentElement.classList.toggle("dark", systemTheme === "dark");
      setTheme(systemTheme);
    } else {
      document.documentElement.classList.toggle("dark", newTheme === "dark");
      setTheme(newTheme);
    }
  };

  return (
    <ThemeContext.Provider value={{ theme, setTheme: handleThemeChange }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  
  if (context === undefined) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  
  return context;
}