/**
 * Движок WebKit: Safari на macOS и все браузеры на iOS. GestureEvent есть только в нём.
 * Нужен там, где Safari поддерживает API, но ведёт себя не как Chrome, — проверкой
 * самой возможности это не ловится. Вызывать только на клиенте.
 */
export function isWebKit(): boolean {
  return "GestureEvent" in window;
}
