import { interactionSounds, type InteractionSoundName } from "@/data/sound";
import { isWebKit } from "@/lib/webkit";

/**
 * Звуки через Web Audio для Safari: там <audio> начинает играть через 0,2–0,4 с
 * после play(), а готовый буфер — сразу. В остальных браузерах не включается.
 */
const buffers = new Map<InteractionSoundName, AudioBuffer>();
const playing = new Map<InteractionSoundName, AudioBufferSourceNode>();
let context: AudioContext | null = null;
let loading = false;

/** Заранее скачивает и декодирует звуки. Контекст вывода для этого не нужен. */
export function loadWebAudioSounds() {
  if (loading || !isWebKit()) return;
  loading = true;
  const decoder = new OfflineAudioContext(1, 1, 44100);
  for (const name of Object.keys(interactionSounds) as InteractionSoundName[]) {
    fetch(interactionSounds[name])
      .then((response) => response.arrayBuffer())
      .then((data) => decoder.decodeAudioData(data))
      .then((buffer) => buffers.set(name, buffer))
      // Не загрузился — этот звук сыграет <audio>.
      .catch(() => {});
  }
}

/** Включает вывод звука. Safari разрешает это только внутри действия человека. */
export function unlockWebAudio() {
  if (!isWebKit()) return;
  context ??= new AudioContext({ latencyHint: "interactive" });
  if (context.state !== "running") context.resume().catch(() => {});
}

/** Играет звук с начала. false — сыграть не вышло, нужен <audio>. */
export function playWebAudio(name: InteractionSoundName): boolean {
  const buffer = buffers.get(name);
  if (!buffer || !isWebKit()) return false;
  unlockWebAudio();
  if (!context) return false;
  playing.get(name)?.stop();
  const source = context.createBufferSource();
  source.buffer = buffer;
  source.connect(context.destination);
  source.start();
  playing.set(name, source);
  return true;
}
