"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";

import { interactionSounds, type InteractionSoundName } from "@/data/sound";
import {
  readSoundEnabled,
  subscribeSoundEnabled,
  writeSoundEnabled,
} from "@/lib/interaction-sound";
import { loadWebAudioSounds, playWebAudio, unlockWebAudio } from "@/lib/web-audio-sound";

type InteractionSound = {
  isSoundEnabled: boolean;
  /** Лёгкий клик; молчит, если звук выключен. */
  playTap: () => void;
  /** Переключает звук и всегда проигрывает toggle_on / toggle_off. */
  toggleSound: () => void;
};

const noop = () => {};
const SoundContext = createContext<InteractionSound>({ isSoundEnabled: false, playTap: noop, toggleSound: noop });

const soundNames = Object.keys(interactionSounds) as InteractionSoundName[];

/**
 * Клики, которые дают tap без своего кода: ссылки (текстовые, карточки кейсов,
 * меню кейса, «Назад»), кнопки и всё с data-sound="tap".
 * data-sound="off" — элемент озвучивает себя сам (кнопка звука) или молчит.
 */
const TAP_TARGET = 'a[href], button, [role="button"], [data-sound="tap"]';

export function SoundProvider({ children }: { children: ReactNode }) {
  const isSoundEnabled = useSyncExternalStore(subscribeSoundEnabled, readSoundEnabled, () => true);
  const audio = useRef<Partial<Record<InteractionSoundName, HTMLAudioElement>>>({});

  const play = useCallback((name: InteractionSoundName) => {
    if (playWebAudio(name)) return;
    const element = audio.current[name];
    if (!element) return;
    // С начала: быстрые повторные клики перезапускают звук, а не ждут конца.
    element.currentTime = 0;
    element.play().catch(() => {});
  }, []);

  const playTap = useCallback(() => {
    if (readSoundEnabled()) play("tap");
  }, [play]);

  const toggleSound = useCallback(() => {
    const next = !readSoundEnabled();
    writeSoundEnabled(next);
    play(next ? "toggleOn" : "toggleOff");
  }, [play]);

  // Safari: звуки готовы заранее, вывод включается ещё на нажатии, до click.
  // Для пальца pointerdown не считается действием человека, поэтому в iOS вывод включает
  // touchend — от первого тапа в любом месте страницы, не только по ссылке.
  useEffect(() => {
    loadWebAudioSounds();
    document.addEventListener("pointerdown", unlockWebAudio);
    document.addEventListener("touchend", unlockWebAudio);
    return () => {
      document.removeEventListener("pointerdown", unlockWebAudio);
      document.removeEventListener("touchend", unlockWebAudio);
    };
  }, []);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest(TAP_TARGET);
      if (!target || target.closest('[data-sound="off"]')) return;
      playTap();
    };
    // capture на window: звук стартует раньше, чем Link начнёт переход. Именно click, а не
    // pointerdown: при скролле пальцем click не приходит, и звука нет.
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [playTap]);

  const value = useMemo(() => ({ isSoundEnabled, playTap, toggleSound }), [isSoundEnabled, playTap, toggleSound]);

  return (
    <SoundContext value={value}>
      {children}
      {soundNames.map((name) => (
        <audio
          key={name}
          ref={(element) => {
            if (element) audio.current[name] = element;
            else delete audio.current[name];
          }}
          src={interactionSounds[name]}
          preload="auto"
          aria-hidden="true"
        />
      ))}
    </SoundContext>
  );
}

/** Единая точка входа для звуков: компоненты зовут playTap(), а не трогают audio. */
export function useInteractionSound(): InteractionSound {
  return useContext(SoundContext);
}
