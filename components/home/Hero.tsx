import { CandlestickBackground } from "@/components/trading/CandlestickBackground";
import { Button } from "@/components/ui/Button";

type HeroProps = {
  badge: string;
  title: string;
  titleAccent: string;
  subtitle: string;
  ctaPrimary: string;
  ctaPrimaryUrl: string;
  ctaSecondary: string;
  ctaSecondaryUrl: string;
};

export function Hero({
  badge,
  title,
  titleAccent,
  subtitle,
  ctaPrimary,
  ctaPrimaryUrl,
  ctaSecondary,
  ctaSecondaryUrl,
}: HeroProps) {
  const titleParts = title.includes(titleAccent)
    ? title.split(titleAccent)
    : [title, ""];

  return (
    <section className="theme-surface relative overflow-hidden border-b border-ep-border bg-ep-bg">
      <CandlestickBackground />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
        <div className="max-w-2xl animate-fade-up">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-ep-green/30 bg-ep-green/10 px-3 py-1 text-xs font-medium text-ep-green">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-ep-green" />
            {badge}
          </p>

          <h1 className="text-4xl font-bold leading-tight tracking-tight text-ep-text sm:text-5xl lg:text-6xl">
            {titleParts[0]}
            {titleAccent && title.includes(titleAccent) ? (
              <span className="text-ep-green">{titleAccent}</span>
            ) : null}
            {titleParts[1] ?? ""}
          </h1>

          <p className="mt-5 text-lg text-ep-muted sm:text-xl">{subtitle}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Button href={ctaPrimaryUrl}>{ctaPrimary}</Button>
            <Button href={ctaSecondaryUrl} variant="outline">
              {ctaSecondary}
            </Button>
          </div>

          <div className="mt-10 grid grid-cols-3 gap-4 border-t border-ep-border pt-8">
            {[
              { value: "+8.000", label: "Clientes" },
              { value: "4.9★", label: "Google Reviews" },
              { value: "+20", label: "Años" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-mono text-xl font-bold text-ep-green sm:text-2xl">
                  {stat.value}
                </p>
                <p className="text-xs text-ep-muted sm:text-sm">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
