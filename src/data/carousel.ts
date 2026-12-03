/** Подписи кнопок карусели для скринридеров — общие для всех кейсов. */
export const carouselLabels = {
  prev: "Назад",
  next: "Вперёд",
  page: (index: number, count: number) => `Страница ${index + 1} из ${count}`,
} as const;
