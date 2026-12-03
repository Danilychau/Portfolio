/** Заливка текста градиентом; поле справа — под выступ курсива, как в StatCard. */
export function GradientText({ gradient, children }: { gradient: `--${string}`; children: string }) {
  return (
    <span
      className="-mr-metric-overhang block bg-clip-text pr-metric-overhang text-transparent"
      style={{ backgroundImage: `var(${gradient})` }}
    >
      {children}
    </span>
  );
}
