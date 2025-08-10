import { useState, useEffect, useCallback } from "react";
import { useLocalStorage } from "./useLocalStorage";

interface UseTimerProps {
  initialTime: number; // in seconds
  onTimeout?: () => void;
  autoStart?: boolean;
  persistKey?: string;
}

export function useTimer({ initialTime, onTimeout, autoStart = false, persistKey }: UseTimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(initialTime);
  const [isActive, setIsActive] = useState(autoStart);
  const [isPaused, setIsPaused] = useState(false);
  const { getItem, setItem, removeItem } = useLocalStorage();

  // Load saved time if persistence key is provided
  useEffect(() => {
    if (persistKey) {
      const savedData = getItem(persistKey);
      if (savedData) {
        try {
          const { endTime, isPaused: wasPaused } = JSON.parse(savedData);
          if (!wasPaused) {
            const now = Date.now();
            const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
            setTimeRemaining(remaining);
            setIsActive(remaining > 0);
          } else {
            const { remainingTime } = JSON.parse(savedData);
            setTimeRemaining(remainingTime);
            setIsPaused(true);
            setIsActive(true);
          }
        } catch (error) {
          console.error("Error parsing timer data:", error);
          removeItem(persistKey);
        }
      }
    }
  }, [getItem, removeItem, persistKey]);

  // Timer logic
  useEffect(() => {
    let interval: number | undefined;

    if (isActive && !isPaused && timeRemaining > 0) {
      interval = window.setInterval(() => {
        setTimeRemaining((prevTime) => {
          const newTime = prevTime - 1;
          
          // Save time if persistence key is provided
          if (persistKey) {
            const endTime = Date.now() + newTime * 1000;
            setItem(persistKey, JSON.stringify({ endTime, isPaused: false }));
          }
          
          if (newTime <= 0 && onTimeout) {
            onTimeout();
          }
          
          return newTime;
        });
      }, 1000);
    } else if (timeRemaining === 0) {
      if (persistKey) {
        removeItem(persistKey);
      }
      if (onTimeout) {
        onTimeout();
      }
    } else if (isPaused && persistKey) {
      setItem(persistKey, JSON.stringify({ 
        remainingTime: timeRemaining, 
        isPaused: true 
      }));
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, isPaused, timeRemaining, onTimeout, setItem, removeItem, persistKey]);

  const start = useCallback(() => {
    setIsActive(true);
    setIsPaused(false);
  }, []);

  const pause = useCallback(() => {
    setIsPaused(true);
  }, []);

  const resume = useCallback(() => {
    setIsPaused(false);
  }, []);

  const reset = useCallback(() => {
    setTimeRemaining(initialTime);
    setIsActive(false);
    setIsPaused(false);
    if (persistKey) {
      removeItem(persistKey);
    }
  }, [initialTime, persistKey, removeItem]);

  // Format time to display (MM:SS)
  const formatTime = useCallback(() => {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }, [timeRemaining]);

  return {
    timeRemaining,
    isActive,
    isPaused,
    start,
    pause,
    resume,
    reset,
    formatTime,
  };
}