"use client";

import { useState, useEffect } from "react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

export default function PWAInstallPrompt() {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const handleBeforeInstallPrompt = (event: Event) => {
      event.preventDefault();
      setInstallPrompt(event as BeforeInstallPromptEvent);
      setIsVisible(true);
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstall = async () => {
    if (!installPrompt) return;

    installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;

    if (outcome === "accepted") {
      console.log("App installed");
    }

    setInstallPrompt(null);
    setIsVisible(false);
  };

  if (!isVisible || !installPrompt) return null;

  return (
    <div className="fixed bottom-4 right-4 max-w-sm bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg shadow-lg p-4 z-50 animate-pulse">
      <h3 className="text-white font-semibold mb-2">📱 Install XP Tracker</h3>
      <p className="text-purple-100 text-sm mb-4">
        Install our app to use offline and get quick access!
      </p>
      <div className="flex gap-2">
        <button
          onClick={handleInstall}
          className="flex-1 bg-white text-purple-600 font-semibold py-2 rounded-lg hover:bg-purple-50 transition-colors"
        >
          Install
        </button>
        <button
          onClick={() => {
            setIsVisible(false);
            setInstallPrompt(null);
          }}
          className="flex-1 bg-purple-700 hover:bg-purple-800 text-white font-semibold py-2 rounded-lg transition-colors"
        >
          Later
        </button>
      </div>
    </div>
  );
}
