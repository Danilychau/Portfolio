/**
 * Настройка «звуки интерфейса»: хранится в localStorage ("false" = выключено,
 * по умолчанию включено). Вкладки синхронизируются событием storage,
 * компоненты внутри вкладки — своим событием SOUND_CHANGE_EVENT.
 * На ширине до sm кнопки звука нет, поэтому настройка не читается: звуки всегда включены.
 */
export const SOUND_STORAGE_KEY = "interaction-sound-enabled";
export const SOUND_CHANGE_EVENT = "sound-preference-change";
/** То же условие, что у max-sm:hidden на кнопке звука (src/app/page.tsx). */
const ALWAYS_ON_QUERY = "(width < 40rem)";

// Запасное значение, если localStorage недоступен (приватный режим, запрет cookies).
let memoryValue = true;

export function readSoundEnabled(): boolean {
  if (window.matchMedia(ALWAYS_ON_QUERY).matches) return true;
  try {
    const stored = localStorage.getItem(SOUND_STORAGE_KEY);
    return stored === null ? memoryValue : stored !== "false";
  } catch {
    return memoryValue;
  }
}

export function writeSoundEnabled(enabled: boolean) {
  memoryValue = enabled;
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
  } catch {
    // Без хранилища настройка живёт до перезагрузки.
  }
  window.dispatchEvent(new Event(SOUND_CHANGE_EVENT));
}

export function subscribeSoundEnabled(onChange: () => void) {
  const onStorage = (event: StorageEvent) => {
    if (event.key === SOUND_STORAGE_KEY || event.key === null) onChange();
  };
  const alwaysOn = window.matchMedia(ALWAYS_ON_QUERY);
  alwaysOn.addEventListener("change", onChange);
  window.addEventListener("storage", onStorage);
  window.addEventListener(SOUND_CHANGE_EVENT, onChange);
  return () => {
    alwaysOn.removeEventListener("change", onChange);
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(SOUND_CHANGE_EVENT, onChange);
  };
}
