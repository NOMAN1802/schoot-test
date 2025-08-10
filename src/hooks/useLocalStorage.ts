import { useCallback } from "react";

export function useLocalStorage() {
  const setItem = useCallback((key: string, value: unknown): void => {
    try {
      window.localStorage.setItem(key, typeof value === "string" ? value : JSON.stringify(value));
    } catch (error) {
      console.error("Error saving to localStorage:", error);
    }
  }, []);

  const getItem = useCallback((key: string): string | null => {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      console.error("Error getting from localStorage:", error);
      return null;
    }
  }, []);

  const removeItem = useCallback((key: string): void => {
    try {
      window.localStorage.removeItem(key);
    } catch (error) {
      console.error("Error removing from localStorage:", error);
    }
  }, []);

  return { setItem, getItem, removeItem };
}