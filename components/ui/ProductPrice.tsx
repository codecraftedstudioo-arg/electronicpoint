"use client";

import { formatPriceARS } from "@/lib/format";
import { TextScramble } from "@/components/ui/text-scramble";

type ProductPriceProps = {
  /** Product price in ARS (pesos). Null renders "Consultar". */
  amount: number | null;
  className?: string;
};

export function ProductPrice({ amount, className }: ProductPriceProps) {
  const label = formatPriceARS(amount);

  return (
    <TextScramble
      text={label}
      trigger="hover"
      easing="ease-out"
      duration={750}
      tickMs={30}
      scrambleGlow
      className={className}
    />
  );
}
