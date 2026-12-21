import crypto from "crypto";

export interface AlerteInput {
  dateAlerte?: string;
  localite: string;
  typeAlerte: string;
  niveauUrgence?: string;
  source: string;
  description: string;
  estHistorique?: boolean;
}

const LOCALITES_MAP: Record<string, string> = {
  uvira: "Uvira",
  kasenga: "Kasenga",
  kalunga: "Kalunga",
  kamanyola: "Kamanyola",
  sange: "Sange",
  kiliba: "Kiliba",
  fizi: "Fizi",
};

export function normaliserLocalite(raw: string): string {
  const clean = raw.trim().toLowerCase();
  return LOCALITES_MAP[clean] ?? raw.trim();
}

export function normaliserUrgence(raw?: string): string {
  const v = (raw ?? "MOYEN").trim().toUpperCase();
  if (["FAIBLE", "MOYEN", "ELEVE", "CRITIQUE"].includes(v)) return v;
  return "MOYEN";
}

export function genererEmpreinte(input: {
  dateAlerte: Date;
  localite: string;
  typeAlerte: string;
  description: string;
}): string {
  const jour = input.dateAlerte.toISOString().slice(0, 10);
  const base = [
    jour,
    input.localite.toLowerCase().trim(),
    input.typeAlerte.toLowerCase().trim(),
    input.description.toLowerCase().replace(/\s+/g, " ").trim().slice(0, 120),
  ].join("|");

  return crypto.createHash("sha256").update(base).digest("hex");
}

export function genererReference(): string {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `ALR-${stamp}-${rand}`;
}

export function alertesVersCsv(
  rows: Array<{
    reference: string;
    dateAlerte: Date;
    localite: string;
    typeAlerte: string;
    niveauUrgence: string;
    source: string;
    statut: string;
    estHistorique: boolean;
    description: string;
  }>
): string {
  const headers = [
    "reference",
    "dateAlerte",
    "localite",
    "typeAlerte",
    "niveauUrgence",
    "source",
    "statut",
    "estHistorique",
    "description",
  ];

  const escapeCsv = (val: string | boolean | Date) => {
    const str = val instanceof Date ? val.toISOString() : String(val);
    return `"${str.replace(/"/g, '""')}"`;
  };

  const lines = [
    headers.join(","),
    ...rows.map((r) =>
      [
        r.reference,
        r.dateAlerte,
        r.localite,
        r.typeAlerte,
        r.niveauUrgence,
        r.source,
        r.statut,
        r.estHistorique,
        r.description,
      ]
        .map(escapeCsv)
        .join(",")
    ),
  ];

  return lines.join("\n");
}