"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

const PWAContext = createContext(null);

export default function PWAProvider({ children }) {
  const [installPrompt, setInstallPrompt] = useState(null);
  const [isInstalled, setIsInstalled] = useState(false);

  useEffect(() => {
    setIsInstalled(
      window.matchMedia("(display-mode: standalone)").matches ||
        window.navigator.standalone === true
    );

    function handleInstallPrompt(event) {
      event.preventDefault();

      console.log("PWA install prompt received");

      setInstallPrompt(event);
    }

    function handleInstalled() {
      setIsInstalled(true);
      setInstallPrompt(null);

      console.log("PWA installed successfully");
    }

    window.addEventListener(
      "beforeinstallprompt",
      handleInstallPrompt
    );

    window.addEventListener(
      "appinstalled",
      handleInstalled
    );

    return () => {
      window.removeEventListener(
        "beforeinstallprompt",
        handleInstallPrompt
      );

      window.removeEventListener(
        "appinstalled",
        handleInstalled
      );
    };
  }, []);

  async function installApp() {
    if (!installPrompt) return;

    try {
      await installPrompt.prompt();

      const { outcome } = await installPrompt.userChoice;

      console.log("Installation outcome:", outcome);
    } catch (error) {
      console.error("Installation failed:", error);
    } finally {
      setInstallPrompt(null);
    }
  }

  return (
    <PWAContext.Provider
      value={{
        canInstall: !!installPrompt && !isInstalled,
        isInstalled,
        installApp,
      }}
    >
      {children}
    </PWAContext.Provider>
  );
}

export function usePWA() {
  const context = useContext(PWAContext);

  if (!context) {
    throw new Error("usePWA must be used within PWAProvider");
  }

  return context;
}