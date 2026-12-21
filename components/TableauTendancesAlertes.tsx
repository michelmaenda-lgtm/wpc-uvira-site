"use client";
import { useEffect, useState } from "react";

type Point = { index: number; dateActuelle: string; datePassee: string; actuel: number; passe: number };
type Loc = { label: string; actuel: number; passe: number; delta: number };
type Repartition = { label: string; count: number };
type Stats = {
  ok: boolean;
  fenetreJours: number;
  localiteActive: string;
  typesDisponibles: string[];
  localitesDisponibles: string[];
  kpis: {
    totalActuel: number;
    totalPasse: number;
    deltaTotalPct: number | null;
    critiquesActuel: number;
    critiquesPasse: number;
    deltaCritiques: number;
    historiquesActuel: number;
  };
  ventilation?: {
    parUrgence: Repartition[];
    parStatut: Repartition[];
  };
  serieComparaison: Point[];
  localites: Loc[];
};

function Courbe({ data }: { data: Point[] }) {
  if (!data.length) return null;
  const w = 720, h = 210, px = 34, py = 22;
  const maxV = Math.max(...data.flatMap((d) => [d.actuel, d.passe]), 1);
  const x = (i: number) => (data.length === 1 ? w / 2 : px + (i / (data.length - 1)) * (w - px * 2));
  const y = (v: number) => h - py - (v / maxV) * (h - py * 2);
  const pAct = data.map((d, i) => `${i ? "L" : "M"} ${x(i).toFixed(1)} ${y(d.actuel).toFixed(1)}`).join(" ");
  const pPas = data.map((d, i) => `${i ? "L" : "M"} ${x(i).toFixed(1)} ${y(d.passe).toFixed(1)}`).join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="wpc-svg">
      <path d={`${pAct} L ${x(data.length - 1).toFixed(1)} ${h - py} L ${x(0).toFixed(1)} ${h - py} Z`} fill="rgba(29,78,216,0.14)" />
      <path d={pPas} fill="none" stroke="#b45309" strokeWidth="2.2" strokeDasharray="6 5" />
      <path d={pAct} fill="none" stroke="#1d4ed8" strokeWidth="3" />
    </svg>
  );
}

export default function TableauTendancesAlertes({ refreshKey = 0 }: { refreshKey?: number }) {
  const [jours, setJours] = useState(30);
  const [typeAlerte, setTypeAlerte] = useState("TOUS");
  const [localite, setLocalite] = useState("TOUTES");
  const [data, setData] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);
  const [erreur, setErreur] = useState<string | null>(null);

  useEffect(() => {
    let ok = true;
    setLoading(true);
    setErreur(null);
    const params = new URLSearchParams({
      jours: String(jours),
      type: typeAlerte,
      localite,
    });
    fetch(`/api/alertes/stats?${params.toString()}`)
      .then(async (r) => {
        const j = await r.json();
        if (!r.ok || !j.ok) throw new Error(j.error || `HTTP ${r.status}`);
        return j as Stats;
      })
      .then((j) => { if (ok) setData(j); })
      .catch((e: Error) => { if (ok) setErreur(e.message || "Erreur de chargement"); })
      .finally(() => { if (ok) setLoading(false); });
    return () => { ok = false; };
  }, [jours, typeAlerte, localite, refreshKey]);

  const types = Array.from(new Set(["TOUS", "Eau", "Sécurité", "Santé", ...(data?.typesDisponibles ?? [])]));
  const localitesFiltre = Array.from(new Set(["TOUTES", ...(data?.localitesDisponibles ?? [])]));
  const maxLoc = Math.max(...(data?.localites.flatMap((l) => [l.actuel, l.passe]) ?? [1]), 1);
  const libelleScope = localite === "TOUTES" ? "Aperçu général · Toutes les localités" : `Localité · ${localite}`;
  const parUrgence = data?.ventilation?.parUrgence ?? [];
  const parStatut = data?.ventilation?.parStatut ?? [];

  return (
    <section className="wpc-atelier">
      <div className="wpc-top">
        <div>
          <span className="wpc-tag">Observatoire WPC · Comparatif</span>
          <h2>Passé vs Actuel</h2>
          <p className="wpc-scope">{libelleScope}</p>
        </div>
        <div className="wpc-actions no-print">
          <select value={localite} onChange={(e) => setLocalite(e.target.value)} aria-label="Filtrer par localité">
            {localitesFiltre.map((l) => (
              <option key={l} value={l}>{l === "TOUTES" ? "Aperçu général (toutes)" : l}</option>
            ))}
          </select>
          <select value={typeAlerte} onChange={(e) => setTypeAlerte(e.target.value)} aria-label="Filtrer par type">
            {types.map((t) => <option key={t} value={t}>{t === "TOUS" ? "Tous les types" : t}</option>)}
          </select>
          {[7, 30, 90].map((j) => (
            <button key={j} type="button" className={jours === j ? "active" : ""} onClick={() => setJours(j)}>{j} j</button>
          ))}
          <button type="button" className="print" onClick={() => window.print()}>Imprimer</button>
        </div>
      </div>

      {loading && <p className="wpc-etat">Chargement des statistiques...</p>}
      {!loading && erreur && <p className="wpc-erreur">Erreur API : {erreur}</p>}

      {!loading && !erreur && data && (
        <>
          <div className="wpc-kpis">
            <div className="kpi c">
              <span>Actuel ({data.fenetreJours} j)</span>
              <strong>{data.kpis.totalActuel}</strong>
              <small>{data.kpis.deltaTotalPct === null ? "Nouveau" : `${data.kpis.deltaTotalPct}%`} vs passé</small>
            </div>
            <div className="kpi a"><span>Passé</span><strong>{data.kpis.totalPasse}</strong><small>Référence</small></div>
            <div className="kpi r"><span>Critiques</span><strong>{data.kpis.critiquesActuel}</strong><small>Écart {data.kpis.deltaCritiques}</small></div>
            <div className="kpi e"><span>Historiques</span><strong>{data.kpis.historiquesActuel}</strong><small>Vérifiés</small></div>
          </div>
          <div className="wpc-grid">
            <div className="box"><h3>Courbe comparative</h3><Courbe data={data.serieComparaison} /></div>
            <div className="box">
              <h3>{localite === "TOUTES" ? "Aperçu par localité" : "Détail localité"}</h3>
              {data.localites.length === 0 ? (
                <p className="wpc-etat">Aucune donnée sur cette période.</p>
              ) : (
                data.localites.map((l) => (
                  <div key={l.label} className="loc">
                    <div><strong>{l.label}</strong><span>{l.actuel} / {l.passe}</span></div>
                    <i style={{ width: `${(l.actuel / maxLoc) * 100}%` }} />
                  </div>
                ))
              )}
            </div>
          </div>
          <div className="wpc-grid wpc-sub">
            <div className="box">
              <h3>Répartition par urgence</h3>
              {parUrgence.length === 0 ? (
                <p className="wpc-etat">Aucune alerte sur la période.</p>
              ) : (
                <div className="pills">
                  {parUrgence.map((item) => (
                    <span key={item.label} className="pill">
                      {item.label} <strong>{item.count}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="box">
              <h3>Répartition par statut</h3>
              {parStatut.length === 0 ? (
                <p className="wpc-etat">Aucune alerte sur la période.</p>
              ) : (
                <div className="pills">
                  {parStatut.map((item) => (
                    <span key={item.label} className="pill">
                      {item.label} <strong>{item.count}</strong>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <style jsx>{`
        .wpc-atelier { max-width: 1020px; margin: 20px auto; padding: 20px; border-radius: 16px; background: linear-gradient(155deg, #f8fafc, #eff6ff 60%, #fffbeb); border: 1px solid #cbd5e1; color: #0f172a; font-family: system-ui, sans-serif; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .wpc-top { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
        .wpc-tag { font-size: 11px; font-weight: 700; background: #0f172a; color: #fff; padding: 3px 9px; border-radius: 999px; }
        h2 { margin: 6px 0 2px; font-size: 22px; }
        .wpc-scope { margin: 0; font-size: 12px; font-weight: 600; color: #334155; }
        .wpc-actions { display: flex; flex-wrap: wrap; gap: 8px; }
        .wpc-actions select, .wpc-actions button { padding: 7px 11px; border-radius: 9px; border: 1px solid #94a3b8; background: #fff; color: #0f172a; font-weight: 600; cursor: pointer; }
        .wpc-actions button.active { background: #1d4ed8; color: #fff; border-color: #1d4ed8; }
        .wpc-actions button.print { background: #0f172a; color: #fff; border-color: #0f172a; }
        .wpc-etat { color: #475569; font-size: 14px; }
        .wpc-erreur { color: #991b1b; background: #fef2f2; border: 1px solid #fecaca; padding: 10px 12px; border-radius: 10px; font-size: 14px; }
        .wpc-kpis { display: grid; grid-template-columns: repeat(auto-fit, minmax(170px, 1fr)); gap: 10px; margin-bottom: 14px; }
        .kpi { background: #fff; border: 1px solid #e2e8f0; border-top: 4px solid #1d4ed8; border-radius: 12px; padding: 12px; }
        .kpi.a { border-top-color: #b45309; } .kpi.r { border-top-color: #b91c1c; } .kpi.e { border-top-color: #047857; }
        .kpi span { font-size: 12px; color: #64748b; display: block; }
        .kpi strong { font-size: 26px; display: block; }
        .kpi small { font-size: 12px; color: #475569; }
        .wpc-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 12px; }
        .wpc-sub { margin-top: 12px; }
        .box { background: #fff; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px; }
        .box h3 { margin: 0 0 10px; font-size: 14px; }
        .wpc-svg { width: 100%; height: auto; }
        .loc { margin-bottom: 10px; }
        .loc div { display: flex; justify-content: space-between; font-size: 13px; margin-bottom: 4px; }
        .loc i { display: block; height: 6px; border-radius: 999px; background: #1d4ed8; }
        .pills { display: flex; flex-wrap: wrap; gap: 8px; }
        .pill { display: inline-flex; align-items: center; gap: 6px; padding: 5px 10px; border-radius: 999px; background: #f1f5f9; border: 1px solid #cbd5e1; font-size: 12px; color: #0f172a; }
        @media print { .no-print { display: none !important; } .wpc-atelier { margin: 0; max-width: 100%; } }
      `}</style>
    </section>
  );
}
