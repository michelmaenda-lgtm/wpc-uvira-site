import { CATEGORIES_ALERTE, LOCALITES_KIVU, TYPES_ALERTE } from "@/lib/alertes-options";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  alertesVersCsv,
  genererEmpreinte,
  genererReference,
  normaliserLocalite,
  normaliserUrgence,
  type AlerteInput,
} from "@/lib/alertes";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const statut = searchParams.get("statut") || undefined;
  const localite = searchParams.get("localite") || undefined;
  const format = searchParams.get("format");

  const alertes = await prisma.alerte.findMany({
    where: {
      ...(statut ? { statut } : {}),
      ...(localite ? { localite } : {}),
    },
    orderBy: { dateAlerte: "desc" },
  });

  if (format === "csv") {
    const csv = alertesVersCsv(alertes);
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": 'attachment; filename="rapport-alertes-wpc.csv"',
      },
    });
  }

  const stats = {
    total: alertes.length,
    historiques: alertes.filter((a) => a.estHistorique).length,
    brutes: alertes.filter((a) => a.statut === "BRUTE").length,
    verifiees: alertes.filter((a) => a.statut === "VERIFIEE").length,
    parUrgence: alertes.reduce<Record<string, number>>((acc, a) => {
      acc[a.niveauUrgence] = (acc[a.niveauUrgence] ?? 0) + 1;
      return acc;
    }, {}),
  };

  return NextResponse.json({ stats, data: alertes });
}

const isValidLocalite = (v: string) => (LOCALITES_KIVU as readonly string[]).includes(v);
const isValidCategorie = (v: string) => (CATEGORIES_ALERTE as readonly string[]).includes(v);
const isValidType = (v: string) => (TYPES_ALERTE as readonly string[]).includes(v);

export async function POST(req: Request) {
  const body = await req.json();

  const codeAttendu = (process.env.ALERTES_ACCESS_CODE || "kamin123").trim().toLowerCase();
  const codeFourni = String(body?.codeAcces ?? "").trim().toLowerCase();
  if (codeFourni !== codeAttendu) {
    return NextResponse.json({ ok: false, error: "Code d'accès invalide." }, { status: 401 });
  }
  const items: AlerteInput[] = Array.isArray(body?.alertes) ? body.alertes : [body];

  let inserees = 0;
  let doublons = 0;

  for (const item of items) {
    if (!item?.localite || !item?.typeAlerte || !item?.description) {
      continue;
    }

    const dateAlerte = item.dateAlerte ? new Date(item.dateAlerte) : new Date();
    const localite = normaliserLocalite(item.localite);
    const typeAlerte = item.typeAlerte.trim();
    const niveauUrgence = normaliserUrgence(item.niveauUrgence);
    const source = (item.source || "Site WPC").trim();
    const description = item.description.trim();
    const empreinte = genererEmpreinte({
      dateAlerte,
      localite,
      typeAlerte,
      description,
    });

    const existante = await prisma.alerte.findUnique({ where: { empreinte } });
    if (existante) {
      doublons += 1;
      continue;
    }

    await prisma.alerte.create({
      data: {
        reference: genererReference(),
        empreinte,
        dateAlerte,
        localite,
        typeAlerte,
        niveauUrgence,
        source,
        description,
        estHistorique: Boolean(item.estHistorique),
        statut: item.estHistorique ? "VERIFIEE" : "BRUTE",
      },
    });
    inserees += 1;
  }

  return NextResponse.json({ ok: true, inserees, doublons }, { status: 201 });
}