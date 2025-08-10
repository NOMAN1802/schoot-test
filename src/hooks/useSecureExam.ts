import { useEffect, useState } from "react";
import { toast } from "sonner";

interface SecureExamOptions {
  preventTabSwitch?: boolean;
  preventCopyPaste?: boolean;
  preventContextMenu?: boolean;
  preventPrint?: boolean;
  fullscreenMode?: boolean;
  onViolation?: (violationType: string) => void;
}

export function useSecureExam(options: SecureExamOptions = {}) {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [violations, setViolations] = useState<string[]>([]);
  
  const {
    preventTabSwitch = true,
    preventCopyPaste = true,
    preventContextMenu = true,
    preventPrint = true,
    fullscreenMode = false,
    onViolation,
  } = options;

  // Handle tab visibility changes
  useEffect(() => {
    if (preventTabSwitch) {
      const handleVisibilityChange = () => {
        if (document.visibilityState === "hidden") {
          const violation = "Tab switch detected";
          setViolations((prev) => [...prev, violation]);
          toast.warning("Warning: Tab switching detected", {
            description: "Please stay on this tab during the assessment.",
          });
          if (onViolation) onViolation(violation);
        }
      };

      document.addEventListener("visibilitychange", handleVisibilityChange);
      return () => {
        document.removeEventListener("visibilitychange", handleVisibilityChange);
      };
    }
  }, [preventTabSwitch, onViolation]);

  // Handle copy/paste prevention
  useEffect(() => {
    if (preventCopyPaste) {
      const handleCopyPaste = (e: Event) => {
        e.preventDefault();
        const violation = e.type === "copy" ? "Copy attempt detected" : "Paste attempt detected";
        setViolations((prev) => [...prev, violation]);
        toast.warning(`Warning: ${e.type} attempt detected`, {
          description: "Copying and pasting is not allowed during the assessment.",
        });
        if (onViolation) onViolation(violation);
        return false;
      };

      document.addEventListener("copy", handleCopyPaste);
      document.addEventListener("paste", handleCopyPaste);
      document.addEventListener("cut", handleCopyPaste);
      
      return () => {
        document.removeEventListener("copy", handleCopyPaste);
        document.removeEventListener("paste", handleCopyPaste);
        document.removeEventListener("cut", handleCopyPaste);
      };
    }
  }, [preventCopyPaste, onViolation]);

  // Handle context menu prevention
  useEffect(() => {
    if (preventContextMenu) {
      const handleContextMenu = (e: Event) => {
        e.preventDefault();
        const violation = "Context menu attempt detected";
        setViolations((prev) => [...prev, violation]);
        toast.warning("Warning: Right-click detected", {
          description: "Right-clicking is not allowed during the assessment.",
        });
        if (onViolation) onViolation(violation);
        return false;
      };

      document.addEventListener("contextmenu", handleContextMenu);
      return () => {
        document.removeEventListener("contextmenu", handleContextMenu);
      };
    }
  }, [preventContextMenu, onViolation]);

  // Handle print prevention
  useEffect(() => {
    if (preventPrint) {
      const handlePrint = () => {
        const violation = "Print attempt detected";
        setViolations((prev) => [...prev, violation]);
        toast.warning("Warning: Print attempt detected", {
          description: "Printing is not allowed during the assessment.",
        });
        if (onViolation) onViolation(violation);
        return false;
      };

      window.addEventListener("beforeprint", handlePrint);
      return () => {
        window.removeEventListener("beforeprint", handlePrint);
      };
    }
  }, [preventPrint, onViolation]);

  // Handle fullscreen mode
  useEffect(() => {
    if (fullscreenMode) {
      const enterFullscreen = async () => {
        try {
          await document.documentElement.requestFullscreen();
          setIsFullscreen(true);
        } catch (error) {
          toast.error("Failed to enter fullscreen mode", {
            description: "Please allow fullscreen to continue with the assessment.",
          });
        }
      };

      const handleFullscreenChange = () => {
        if (!document.fullscreenElement && isFullscreen) {
          setIsFullscreen(false);
          const violation = "Fullscreen exit detected";
          setViolations((prev) => [...prev, violation]);
          toast.warning("Warning: Exited fullscreen mode", {
            description: "Please stay in fullscreen mode during the assessment.",
          });
          if (onViolation) onViolation(violation);
        }
      };

      enterFullscreen();
      document.addEventListener("fullscreenchange", handleFullscreenChange);
      
      return () => {
        document.removeEventListener("fullscreenchange", handleFullscreenChange);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(console.error);
        }
      };
    }
  }, [fullscreenMode, isFullscreen, onViolation]);

  const exitSecureMode = async () => {
    if (document.fullscreenElement) {
      await document.exitFullscreen().catch(console.error);
      setIsFullscreen(false);
    }
  };

  return {
    isFullscreen,
    violations,
    exitSecureMode,
  };
}