import { Carousel } from "@/components/Carousel";
import type { CaseScreenCarousel } from "@/data/types";

/** Сколько экранов видно сразу — их грузим без отложенной загрузки. */
const EAGER_SLIDES = 3;

/**
 * Карусель телефонов блока «Проблема» — idpay, МТС Музыка, Кант: экраны
 * 175×362 (до sm уменьшены под ширину экрана) и, если есть, подпись «До»
 * через 16px под каруселью.
 */
export function ScreenCarousel({ label, slides, caption }: CaseScreenCarousel) {
  return (
    <figure data-reveal className="flex flex-col gap-strip-gap">
      <Carousel
        label={label}
        items={slides.map(({ image, caption: note }, index) => (
          <div key={image.src} className="flex flex-col items-center">
            <picture
              // Экраны phoneScreenSharp — целой ширины, иначе браузер сглаживает их и текст мылится.
              // before — подложка на время загрузки: чуть меньше корпуса, под готовой картинкой её не видно
              className={`relative isolate block aspect-case-screen before:absolute before:inset-1 before:-z-10 before:rounded-3xl before:bg-surface ${image.sizes ? "w-[round(down,100%,1px)]" : "w-full"}`}
            >
              {/* sizes — двойная ширина экрана: для srcSet с описателями ширины (350w … 1985w)
                  берётся файл с запасом. У phoneScreenSharp sizes свои — файл ровно под пиксели экрана */}
              {image.webpSrcSet && <source type="image/webp" srcSet={image.webpSrcSet} sizes={image.sizes ?? "350px"} />}
              {/* Мимо next/image: точный экспорт из макета, без оптимизатора */}
              <img
                src={image.src}
                srcSet={image.srcSet}
                sizes={image.sizes ?? "350px"}
                width={image.width}
                height={image.height}
                alt={image.alt}
                loading={index < EAGER_SLIDES ? "eager" : "lazy"}
                decoding="async"
                draggable={false}
                className={image.sizes ? "block h-auto w-full" : "block size-full"}
              />
            </picture>
            {note && (
              // Ширина и отступ подписи у слайдов разные — значения из макета
              <p className="text-center text-caption" style={{ width: note.width, marginTop: note.offset }}>
                {note.text}
              </p>
            )}
          </div>
        ))}
      />
      {caption && <figcaption className="text-center text-body text-muted">{caption}</figcaption>}
    </figure>
  );
}
