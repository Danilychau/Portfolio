import { cases } from "@/data/cases";

export function generateStaticParams() {
  return cases.map(({ slug }) => ({ slug }));
}

/**
 * Пока только каркас: блоки кейса сверстаем отдельно.
 * params здесь не читаются — с Cache Components доступ к ним вне <Suspense>
 * блокирует мгновенную навигацию. Поиск кейса по slug и 404 добавим вместе с контентом.
 */
export default function CasePage() {
  return null;
}
