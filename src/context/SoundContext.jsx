import React, { createContext, useContext, useEffect, useState } from 'react';
import { playUiSound } from '../utils/sound';

const SoundContext = createContext(null);

export function SoundProvider({ children, initialEnabled = true }) {
  const [soundEnabled, setSoundEnabled] = useState(() => {
    const saved = localStorage.getItem('ledgerly_sound_enabled');
    return saved !== null ? saved === 'true' : initialEnabled;
  });

  useEffect(() => {
    localStorage.setItem('ledgerly_sound_enabled', String(soundEnabled));
  }, [soundEnabled]);

  const play = (kind = 'click') => {
    playUiSound(kind, soundEnabled);
  };

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) playUiSound('success', true);
      return next;
    });
  };

  return (
    <SoundContext.Provider
      value={{ soundEnabled, setSoundEnabled, toggleSound, play }}
    >
      {children}
    </SoundContext.Provider>
  );
}

export function useSound() {
  return useContext(SoundContext);
}
