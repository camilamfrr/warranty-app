import type { WarrantySummary } from "../../warranty/utils/warrantyStatus.js";

interface SummaryCardsProps {
  summary: WarrantySummary;
}

function pluralize(count: number, singular: string, plural: string): string {
  return count === 1 ? singular : plural;
}

export default function SummaryCards({ summary }: SummaryCardsProps) {
  const { total, valid, expiringSoon, expired, withoutData } = summary;

  if (total === 0) {
    return (
      <p className="mt-4 text-sm text-[#CBE9FB]/90 sm:text-base">
        Todavía no tenés productos registrados. Agregá el primero para comenzar el seguimiento.
      </p>
    );
  }

  const totalLabel = `${total} ${pluralize(total, "producto registrado", "productos registrados")}`;
  const validLabel = `${valid} ${pluralize(valid, "vigente", "vigentes")}`;
  const expiringLabel = `${expiringSoon} por vencer`;
  const expiredLabel = `${expired} ${pluralize(expired, "vencido", "vencidos")}`;

  return (
    <p
      aria-live="polite"
      className="mt-4 text-sm text-[#CBE9FB]/95 sm:text-base"
    >
      {withoutData > 0
        ? `${totalLabel}: ${validLabel}, ${expiringLabel}, ${expiredLabel} y ${withoutData} sin datos.`
        : `${totalLabel}: ${validLabel}, ${expiringLabel} y ${expiredLabel}.`}
    </p>
  );
}
