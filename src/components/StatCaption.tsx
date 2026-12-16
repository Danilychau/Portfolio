import { CaptionText } from "@/components/CaptionText";
import { RichText } from "@/components/RichText";
import type { RichText as RichTextValue } from "@/data/types";

/** Предлоги и союзы, которые не отрываются от следующего слова. */
const BINDING_WORD = /^(?:а|без|в|во|для|до|за|и|из|или|к|ко|на|не|но|о|об|от|по|под|при|с|со|у)$/i;

/** Делит подпись на слова и связки: предлог + слово («и в …» тоже) и два последних слова. */
function splitBound(text: string): string[] {
  // Чётные элементы — слова, нечётные — пробелы между ними
  const tokens = text.split(/(\s+)/);
  const chunks: string[] = [];
  let chunk = "";

  for (let index = 0; index < tokens.length; index += 2) {
    const word = tokens[index];
    chunk += word;
    const isBound = BINDING_WORD.test(word) || index === tokens.length - 3;
    if (isBound && index < tokens.length - 1) {
      chunk += tokens[index + 1];
      continue;
    }
    chunks.push(chunk);
    if (index < tokens.length - 1) chunks.push(tokens[index + 1]);
    chunk = "";
  }

  return chunks;
}

/**
 * Подпись карточки-цифры — общая для всех кейсов. С md (768px) ширина и переносы
 * строк — по макету, из className. До 767px подпись занимает всю внутреннюю ширину
 * карточки и переносится сама: переносы из данных становятся пробелами, предлог не
 * отрывается от следующего слова, а последнее слово не остаётся в строке одно
 * (text-pretty этого не гарантирует). Слова связаны через nowrap, а не неразрывным
 * пробелом: он изменил бы переносы и на десктопе.
 * Поля слева и справа (по 20px) задаёт родитель.
 */
export function StatCaption({ value, className }: { value: RichTextValue | string; className: string }) {
  const parts = typeof value === "string" ? [value] : value;

  return (
    <CaptionText className={`max-md:w-full max-md:max-w-none max-md:text-pretty max-md:whitespace-normal ${className}`}>
      {parts.map((part, index) =>
        typeof part === "string" ? <BoundText key={index} text={part} /> : <RichText key={index} value={[part]} />,
      )}
    </CaptionText>
  );
}

function BoundText({ text }: { text: string }) {
  return splitBound(text).map((chunk, index) =>
    /\S\s+\S/.test(chunk) ? (
      <span key={index} className="max-md:whitespace-nowrap">
        {chunk}
      </span>
    ) : (
      chunk
    ),
  );
}
