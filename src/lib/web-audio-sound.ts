import { interactionSounds, type InteractionSoundName } from "@/data/sound";
import { isWebKit } from "@/lib/webkit";

/**
 * Звуки через Web Audio для Safari: там <audio> начинает играть через 0,2–0,4 с
 * после play(), а готовый буфер — сразу. В остальных браузерах не включается.
 */
const buffers = new Map<InteractionSoundName, AudioBuffer>();
const playing = new Map<InteractionSoundName, AudioBufferSourceNode>();
let context: AudioContext | null = null;
/** Звук, который не начался за это время, уже не связан с кликом. */
const STALE_SOUND_MS = 300;

/**
 * Заранее создаёт общий контекст, скачивает и декодирует звуки. До первого нажатия
 * контекст молчит (suspended). Если создать его в самом нажатии, первый звук выходит
 * на ~50 мс позже.
 */
export function loadWebAudioSounds() {
  if (context || !isWebKit()) return;
  const audioContext = new AudioContext({ latencyHint: "interactive" });
  context = audioContext;
  for (const name of Object.keys(interactionSounds) as InteractionSoundName[]) {
    fetch(interactionSounds[name])
      .then((response) => response.arrayBuffer())
      .then((data) => audioContext.decodeAudioData(data))
      .then((buffer) => buffers.set(name, buffer))
      // Не загрузился — этот звук сыграет <audio>.
      .catch(() => {});
  }
}

/**
 * Включает вывод звука: в начале (suspended) и после звонка или сна (interrupted в iOS).
 * Safari разрешает это только внутри действия человека.
 */
export function unlockWebAudio() {
  if (context && context.state !== "running") context.resume().catch(() => {});
}

/** Играет звук с начала, не дожидаясь resume(). false — сыграть не вышло, нужен <audio>. */
export function playWebAudio(name: InteractionSoundName): boolean {
  const buffer = buffers.get(name);
  if (!buffer || !context) return false;
  const audioContext = context;
  unlockWebAudio();
  playing.get(name)?.stop();
  const source = audioContext.createBufferSource();
  source.buffer = buffer;
  source.connect(audioContext.destination);
  source.start();
  playing.set(name, source);
  // Вывод так и не включился (идёт звонок) — не копим клики, чтобы они не прозвучали потом разом.
  if (audioContext.state !== "running") {
    setTimeout(() => {
      if (audioContext.state !== "running") source.stop();
    }, STALE_SOUND_MS);
  }
  return true;
}
