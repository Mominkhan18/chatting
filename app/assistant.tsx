"use client";

import { useEffect, useState } from "react";
import { AssistantRuntimeProvider } from "@assistant-ui/react";
import { useChatRuntime } from "@assistant-ui/react-ai-sdk";
import { Thread } from "@/components/assistant-ui/thread";

export const Assistant = () => {
  const runtime = useChatRuntime();
//sbdshhhhp
  const [theme, setTheme] = useState<"light" | "dark" | "custom">("dark");
  const [customBg, setCustomBg] = useState<string | null>(null);
  const [fontColor, setFontColor] = useState<string>("#ffffff"); // default white

  // Intro / start flow
  const [started, setStarted] = useState(false);
  const [showIntro, setShowIntro] = useState(false);

  // Apply theme class to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove("dark", "light");

    if (theme === "dark") {
      root.classList.add("dark");
      setCustomBg(null);
      // ❌ Removed resetting fontColor here
    } else if (theme === "light") {
      root.classList.add("light");
      setCustomBg(null);
      // ❌ Removed resetting fontColor here
    }
  }, [theme]);

  const handleIntroEnd = () => setShowIntro(false);

  const handleStart = () => {
    setStarted(true);
    setShowIntro(true);
    setTimeout(() => {
      const video = document.getElementById("intro-video") as HTMLVideoElement | null;
      if (video) {
        video.muted = false;
        video.play();
      }
    }, 100);
  };

  // Upload custom background
  const handleCustomTheme = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const imgUrl = event.target?.result as string;
      setCustomBg(imgUrl);
      setTheme("custom");
      e.target.value = "";
    };
    reader.readAsDataURL(file);
  };

  // Remove "Attach file" button
  useEffect(() => {
    const removeAttachBtn = () => {
      document.querySelectorAll("button").forEach((btn) => {
        const hiddenText = btn.querySelector(".sr-only")?.textContent;
        if (hiddenText?.includes("Attach file")) {
          btn.remove();
        }
      });
    };
    removeAttachBtn();
    const observer = new MutationObserver(removeAttachBtn);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, []);

  return (
    <AssistantRuntimeProvider runtime={runtime}>
      <div
        className="flex flex-col h-dvh w-full text-foreground"
        style={{
          backgroundImage: customBg ? `url(${customBg})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundAttachment: "fixed",
          color: fontColor || undefined,
        }}
      >
        {/* START BUTTON */}
        {!started && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
            <button
              onClick={handleStart}
              className="px-10 py-5 text-2xl font-bold text-white bg-gradient-to-r from-purple-600 to-pink-500 rounded-full shadow-lg animate-pulse hover:scale-110 transition-transform duration-300"
              style={{
                boxShadow:
                  "0 0 20px rgba(236,72,153,0.8), 0 0 40px rgba(147,51,234,0.7)",
              }}
            >
              ▶ Start
            </button>
          </div>
        )}

        {/* INTRO VIDEO */}
        {showIntro && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
            <video
              id="intro-video"
              playsInline
              className="w-full h-full object-cover"
              onEnded={handleIntroEnd}
            >
              <source src="/intro.mp4" type="video/mp4" />
              Your browser does not support the video tag.
            </video>
            <button
              onClick={handleIntroEnd}
              className="absolute top-5 right-5 bg-white text-black px-4 py-2 rounded shadow-md hover:bg-gray-200"
            >
              Skip
            </button>
          </div>
        )}

        {/* HEADER */}
        <header className="flex h-16 items-center justify-between border-b px-4 relative">
          {/* Title */}
          <div
            className="absolute left-1/2 -translate-x-1/2 font-extrabold text-xl md:text-2xl text-transparent bg-clip-text bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 animate-pulse"
            style={{
              textShadow:
                "0 0 15px rgba(59,130,246,0.8), 0 0 25px rgba(147,51,234,0.8)",
            }}
          >
            NEXA Ai
          </div>

          {/* Theme Toggle + Custom + Font Picker */}
          <div className="ml-auto flex gap-2 items-center">
            <button
              onClick={() => setTheme("dark")}
              className="px-4 py-2 rounded bg-muted hover:bg-muted-foreground/20"
            >
              🌙 Dark
            </button>
            <button
              onClick={() => setTheme("light")}
              className="px-4 py-2 rounded bg-muted hover:bg-muted-foreground/20"
            >
              ☀️ Light
            </button>

            {/* Custom theme upload */}
            <label className="px-4 py-2 rounded bg-gradient-to-r from-pink-500 to-purple-600 text-white cursor-pointer hover:opacity-80">
              🎨 Custom
              <input
                type="file"
                accept="image/*"
                onChange={handleCustomTheme}
                className="hidden"
              />
            </label>

            {/* ✅ Font Color Picker (no blinking now) */}
            <input
              type="color"
              value={fontColor}
              onChange={(e) => setFontColor(e.target.value)}
              className="w-10 h-10 cursor-pointer rounded-full border-none"
              title="Pick font color"
            />
          </div>
        </header>

        {/* CHAT AREA */}
        <div className="flex-1 overflow-hidden">
          <Thread fontColor={fontColor} />
        </div>
      </div>
    </AssistantRuntimeProvider>
  );
};
