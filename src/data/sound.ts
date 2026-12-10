/** Звуки интерфейса: файлы лежат в /public/sounds/. Если файла нет, звук просто молчит. */
export const interactionSounds = {
  tap: "/sounds/tap.wav",
  toggleOn: "/sounds/toggle_on.wav",
  toggleOff: "/sounds/toggle_off.wav",
} as const;

export type InteractionSoundName = keyof typeof interactionSounds;

/** Подписи кнопки звука: aria-label и title. */
export const soundToggleLabels = {
  turnOff: "Выключить звуки интерфейса",
  turnOn: "Включить звуки интерфейса",
} as const;
