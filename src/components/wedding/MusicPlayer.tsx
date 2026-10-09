"use client";
import { useEffect, useRef, useState } from "react";
import { Music2, VolumeX } from "lucide-react";
import { wedding } from "@/src/config/wedding";
export function MusicPlayer() {
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    const start = () => {
      if (sessionStorage.getItem("wedding-music") === "on")
        audio.current?.play().catch(() => setPlaying(false));
    };
    const pause = () => {
      if (document.hidden) audio.current?.pause();
    };
    window.addEventListener("invitation-open", start);
    document.addEventListener("visibilitychange", pause);
    return () => {
      window.removeEventListener("invitation-open", start);
      document.removeEventListener("visibilitychange", pause);
    };
  }, []);
  async function toggle() {
    if (!audio.current) return;
    setError("");
    if (playing) {
      audio.current.pause();
      sessionStorage.setItem("wedding-music", "off");
    } else {
      try {
        await audio.current.play();
        sessionStorage.setItem("wedding-music", "on");
      } catch {
        setError("Music is unavailable. Please try again.");
      }
    }
  }
  return (
    <div className="music-player">
      <audio
        ref={audio}
        src={wedding.music.src}
        loop
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />
      <button
        onClick={toggle}
        aria-label={
          playing ? "Pause background music" : "Play background music"
        }
        aria-pressed={playing}
      >
        {playing ? <Music2 size={17} /> : <VolumeX size={17} />}
        <span>{playing ? "SOUND ON" : "SOUND OFF"}</span>
        {playing && <i className="music-bars" />}
      </button>
      {error && <p role="status">{error}</p>}
    </div>
  );
}
