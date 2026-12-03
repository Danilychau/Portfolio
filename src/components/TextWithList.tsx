/**
 * Абзац и через 12px маркированный список, всё 14/20 Medium, пункты без
 * отступов между собой. Общий для «Проблемы» и «Задачи» МТС Музыки
 * «Вместе с Premium» (Figma 7542:8245, 7542:8235).
 * spaced — список через 16px, пункты через 8px: Кант (Figma 7572:3500).
 */
export function TextWithList({
  text,
  items,
  spaced = false,
}: {
  text: string;
  items: readonly string[];
  spaced?: boolean;
}) {
  return (
    <div className={`flex flex-col text-body-medium ${spaced ? "gap-problem-text" : "gap-text-list"}`}>
      <p>{text}</p>
      <ul className={`list-disc ${spaced ? "flex flex-col gap-task-item-compact" : ""}`}>
        {items.map((item) => (
          <li key={item} className="ms-task-marker">
            {item}
          </li>
        ))}
      </ul>
    </div>
  );
}
