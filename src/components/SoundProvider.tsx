"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useSyncExternalStore, type ReactNode } from "react";

import { interactionSounds, type InteractionSoundName } from "@/data/sound";
import {
  isSoundDisabledDevice,
  readSoundEnabled,
  subscribeSoundDisabledDevice,
  subscribeSoundEnabled,
  writeSoundEnabled,
} from "@/lib/interaction-sound";
import { loadWebAudioSounds, playWebAudio, unlockWebAudio } from "@/lib/web-audio-sound";

type InteractionSound = {
  isSoundEnabled: boolean;
  /** Лёгкий клик; молчит, если звук выключен или экран мобильный. */
  playTap: () => void;
  /** Переключает звук и всегда проигрывает toggle_on / toggle_off (кроме мобильных). */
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
  // На сервере считаем экран мобильным: audio появятся только на клиенте и только на десктопе.
  const isMobile = useSyncExternalStore(subscribeSoundDisabledDevice, isSoundDisabledDevice, () => true);
  const audio = useRef<Partial<Record<InteractionSoundName, HTMLAudioElement>>>({});

  const play = useCallback((name: InteractionSoundName) => {
    if (isSoundDisabledDevice()) return;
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
    if (isSoundDisabledDevice()) return;
    const next = !readSoundEnabled();
    writeSoundEnabled(next);
    play(next ? "toggleOn" : "toggleOff");
  }, [play]);

  // Safari: звуки готовы заранее, вывод включается ещё на нажатии, до click.
  useEffect(() => {
    if (isMobile) return;
    loadWebAudioSounds();
    document.addEventListener("pointerdown", unlockWebAudio);
    return () => document.removeEventListener("pointerdown", unlockWebAudio);
  }, [isMobile]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const target = event.target.closest(TAP_TARGET);
      if (!target || target.closest('[data-sound="off"]')) return;
      playTap();
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [playTap]);

  const value = useMemo(() => ({ isSoundEnabled, playTap, toggleSound }), [isSoundEnabled, playTap, toggleSound]);

  return (
    <SoundContext value={value}>
      {children}
      {!isMobile &&
        soundNames.map((name) => (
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
