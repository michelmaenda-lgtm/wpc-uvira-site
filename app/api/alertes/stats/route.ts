import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

function deltaPct(actuel: number, precedent: number): number | null {
  if (precedent === 0) return actuel === 0 ? 0 : null;
  return Number((((actuel - precedent) / precedent) * 100).toFixed(1));
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const jours = Math.max(7, Math.min(180, Number(searchParams.get("jours") || "30") || 30));
    const typeFiltre = (searchParams.get("type") || "").trim();
    const localiteFiltre = (searchParams.get("localite") || "").trim();

    const now = new Date();
    const debutActuel = new Date(now);
    debutActuel.setDate(debutActuel.getDate() - jours);

    const debutPrecedent = new Date(debutActuel);
    debutPrecedent.setDate(debutPrecedent.getDate() - jours);

    const [typesRows, localitesRows] = await Promise.all([
      prisma.alerte.findMany({ select: { typeAlerte: true }, distinct: ["typeAlerte"] }),
      prisma.alerte.findMany({ select: { localite: true }, distinct: ["localite"] }),
    ]);

    const typesDisponibles = typesRows
      .map((t) => (t.typeAlerte || "").trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "fr"));

    const localitesDisponibles = localitesRows
      .map((l) => (l.localite || "").trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b, "fr"));

    const alertes = await prisma.alerte.findMany({
      where: {
        dateAlerte: { gte: debutPrecedent },
        ...(typeFiltre && typeFiltre !== "TOUS"
          ? { typeAlerte: { equals: typeFiltre, mode: "insensitive" } }
          : {}),
        ...(localiteFiltre && localiteFiltre !== "TOUTES"
          ? { localite: { equals: localiteFiltre, mode: "insensitive" } }
          : {}),
      },
      orderBy: { dateAlerte: "asc" },
      select: {
        dateAlerte: true,
        localite: true,
        typeAlerte: true,
        niveauUrgence: true,
        statut: true,
        estHistorique: true,
      },
    });

    const actuelles = alertes.filter((a) => a.dateAlerte >= debutActuel);
    const passees = alertes.filter((a) => a.dateAlerte < debutActuel);

    const critiquesActuel = actuelles.filter((a) => a.niveauUrgence === "CRITIQUE").length;
    const critiquesPasse = passees.filter((a) => a.niveauUrgence === "CRITIQUE").length;

    const serieComparaison = Array.from({ length: jours }, (_, i) => {
      const dAct = new Date(debutActuel);
      dAct.setDate(dAct.getDate() + i + 1);
      const kAct = dAct.toISOString().slice(0, 10);

      const dPas = new Date(debutPrecedent);
      dPas.setDate(dPas.getDate() + i + 1);
      const kPas = dPas.toISOString().slice(0, 10);

      return {
        index: i + 1,
        dateActuelle: kAct,
        datePassee: kPas,
        actuel: actuelles.filter((a) => a.dateAlerte.toISOString().slice(0, 10) === kAct).length,
        passe: passees.filter((a) => a.dateAlerte.toISOString().slice(0, 10) === kPas).length,
      };
    });

    const mapAct = new Map<string, number>();
    const mapPas = new Map<string, number>();
    for (const a of actuelles) {
      const k = (a.localite || "Non précisée").trim();
      mapAct.set(k, (mapAct.get(k) ?? 0) + 1);
    }
    for (const a of passees) {
      const k = (a.localite || "Non précisée").trim();
      mapPas.set(k, (mapPas.get(k) ?? 0) + 1);
    }

    const localites = Array.from(new Set([...mapAct.keys(), ...mapPas.keys()]))
      .map((label) => {
        const actuel = mapAct.get(label) ?? 0;
        const passe = mapPas.get(label) ?? 0;
        return { label, actuel, passe, delta: actuel - passe };
      })
      .sort((a, b) => b.actuel + b.passe - (a.actuel + a.passe))
      .slice(0, 6);

    const compterRepartition = (
      items: typeof actuelles,
      pick: (a: (typeof actuelles)[number]) => string | null | undefined,
    ) => {
      const counts = new Map<string, number>();
      for (const item of items) {
        const cle = (pick(item) || "Non renseigné").trim() || "Non renseigné";
        counts.set(cle, (counts.get(cle) ?? 0) + 1);
      }
      return Array.from(counts.entries())
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count);
    };

    return NextResponse.json({
      ok: true,
      fenetreJours: jours,
      typeActif: typeFiltre || "TOUS",
      localiteActive: localiteFiltre || "TOUTES",
      typesDisponibles,
      localitesDisponibles,
      kpis: {
        totalActuel: actuelles.length,
        totalPasse: passees.length,
        deltaTotalPct: deltaPct(actuelles.length, passees.length),
        critiquesActuel,
        critiquesPasse,
        deltaCritiques: critiquesActuel - critiquesPasse,
        historiquesActuel: actuelles.filter((a) => a.estHistorique).length,
      },
      ventilation: {
        parUrgence: compterRepartition(actuelles, (a) => a.niveauUrgence),
        parStatut: compterRepartition(actuelles, (a) => a.statut),
      },
      serieComparaison,
      localites,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Erreur interne";
    console.error("[/api/alertes/stats]", err);
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}
