import type { DefensiveForesightWarning } from "@shared/foresight-defensive-contract";
import DefensiveWarningSummary from "./DefensiveWarningSummary";

type Props = { warnings: DefensiveForesightWarning[] };

export default function DefensiveWarningList({ warnings }: Props) {
  return (
    <>
      {warnings.map((warning, index) => (
        <DefensiveWarningSummary
          key={`${warning.code}-${index}`}
          warning={warning}
        />
      ))}
    </>
  );
}
