"use client";

import { useState } from "react";
import FormulaireAlerte from "@/components/FormulaireAlerte";
import TableauTendancesAlertes from "@/components/TableauTendancesAlertes";

export default function EspaceClientPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <main style={{ padding: "16px", maxWidth: "1060px", margin: "0 auto" }}>
      <FormulaireAlerte onSuccess={() => setRefreshKey((k) => k + 1)} />
      <TableauTendancesAlertes refreshKey={refreshKey} />
    </main>
  );
}
