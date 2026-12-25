import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

const MusicContext = createContext<{ playing: boolean; toggle: () => void } | null>(null);

export function BackgroundMusic({ children }: { children: ReactNode }) {
  const player = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const audio = player.current!;
    audio.volume = 0.35;
    try {
      if (localStorage.getItem('noel-music') === 'off') return;
    } catch {
      // Playback still works when browser storage is disabled.
    }

    function stopListening() {
      document.removeEventListener('click', start, true);
      document.removeEventListener('keydown', start, true);
    }
    function start(event?: Event) {
      if (event?.target instanceof Element && event.target.closest('[data-music]')) {
        stopListening();
        return;
      }
      if (audio.paused) audio.play().then(stopListening).catch(() => {});
    }
    document.addEventListener('click', start, true);
    document.addEventListener('keydown', start, true);
    start();
    return stopListening;
  }, []);

  function toggle() {
    const audio = player.current!;
    const enable = audio.paused;
    if (enable) {
      audio.play().catch(() => setPlaying(false));
    } else {
      audio.pause();
    }
    try {
      localStorage.setItem('noel-music', enable ? 'on' : 'off');
    } catch {
      // Keep this choice for the current visit only.

    }
  }

  return (
    <MusicContext.Provider value={{ playing, toggle }}>
      <audio ref={player} src="/christmas.mp3" loop preload="auto"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      {children}
    </MusicContext.Provider>
  );
}

export function MusicToggle() {
  const music = useContext(MusicContext);
  if (!music) return null;
  const label = music.playing ? 'Tắt nhạc' : 'Bật nhạc';
  return (
    <button type="button" data-music aria-label={label} title={label} onClick={music.toggle}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#F4D08A]/60 bg-[#110D15]/80 text-[#F4D08A] hover:bg-[#392634] focus-visible:outline-2 focus-visible:outline-[#FFF6E5]">
      <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M3 9h4l5-4v14l-5-4H3z" />
        {music.playing ? <path d="M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14" /> : <path d="m16 9 6 6m0-6-6 6" />}
      </svg>
    </button>
  );
}
