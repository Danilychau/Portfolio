/**
 * Абзац и через 12px маркированный список, всё 14/20 Medium, пункты без
 * отступов между собой. Общий для «Проблемы» и «Задачи» МТС Музыки
 * «Вместе с Premium» (Figma 7542:8245, 7542:8235).
 */
export function TextWithList({ text, items }: { text: string; items: readonly string[] }) {
  return (
    <div className="flex flex-col gap-text-list text-body-medium">
      <p>{text}</p>
      <ul className="list-disc">
        {items.map((item) => (
          <li key={item} className="ms-task-marker">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
