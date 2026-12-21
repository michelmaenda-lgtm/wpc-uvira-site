"use client";

import { useState, type FormEvent } from "react";

const LOCALITES_SUGGEREES = [
  "Uvira",
  "Kasenga",
  "Kalunga",
  "Kamanyola",
  "Sange",
  "Kiliba",
  "Fizi",
];

export default function FormulaireAlerte({ onSuccess }: { onSuccess?: () => void }) {
  const [codeAcces, setCodeAcces] = useState("");
  const [dateAlerte, setDateAlerte] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [localite, setLocalite] = useState("");
  const [typeAlerte, setTypeAlerte] = useState("");
  const [niveauUrgence, setNiveauUrgence] = useState("MOYEN");
  const [source, setSource] = useState("Bureau / Terrain WPC");
  const [description, setDescription] = useState("");
  const [estHistorique, setEstHistorique] = useState(false);

  const [chargement, setChargement] = useState(false);
  const [message, setMessage] = useState<{
    type: "ok" | "info" | "erreur";
    texte: string;
  } | null>(null);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setChargement(true);
    setMessage(null);
      onSuccess?.();

    try {
      const res = await fetch("/api/alertes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          codeAcces: codeAcces.trim().toLowerCase(),
          dateAlerte,
          localite,
          typeAlerte,
          niveauUrgence,
          source,
          description,
          estHistorique,
        }),
      });

      const data = await res.json();

      if (res.status === 401) {
        setMessage({
          type: "erreur",
          texte: "Code d'accès invalide (vérifiez la saisie en minuscule).",
        });
        return;
      }

      if (!res.ok || !data?.ok) {
        setMessage({
          type: "erreur",
          texte: "Vérifiez les champs obligatoires (localité, type, description).",
        });
        return;
      }

      if (data.inserees > 0) {
        setMessage({
          type: "ok",
          texte: "Alerte enregistrée et normalisée dans la base WPC.",
        });
        setDescription("");
      } else {
        setMessage({
          type: "info",
          texte: "Doublon détecté : une alerte identique existe déjà pour cette date.",
        });
      }
    } catch {
      setMessage({
        type: "erreur",
        texte: "Erreur réseau lors de l'envoi. Réessayez.",
      });
    } finally {
      setChargement(false);
    }
  }

  return (
    <section aria-labelledby="titre-alerte" className="mx-auto max-w-2xl">
      <header className="border-b border-neutral-300 pb-3 mb-6">
        <h2 id="titre-alerte" className="text-xl font-semibold text-neutral-900">
          Soumission d&apos;alerte terrain
        </h2>
        <p className="text-sm text-neutral-600 mt-1">
          Accès réservé au bureau. Les doublons sont filtrés par empreinte avant archivage.
        </p>
      </header>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="codeAcces" className="block text-sm font-medium text-neutral-800">
            Code d&apos;accès bureau *
          </label>
          <input
            id="codeAcces"
            name="codeAcces"
            type="password"
            required
            autoComplete="off"
            placeholder="minuscule"
            value={codeAcces}
            onChange={(e) => setCodeAcces(e.target.value.toLowerCase())}
            className="mt-1 w-full max-w-xs border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="dateAlerte" className="block text-sm font-medium text-neutral-800">
              Date de l&apos;alerte
            </label>
            <input
              id="dateAlerte"
              name="dateAlerte"
              type="date"
              required
              value={dateAlerte}
              onChange={(e) => setDateAlerte(e.target.value)}
              className="mt-1 w-full border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
            />
          </div>

          <div>
            <label htmlFor="localite" className="block text-sm font-medium text-neutral-800">
              Localité *
            </label>
            <input
              id="localite"
              name="localite"
              type="text"
              required
              list="liste-localites"
              placeholder="Ex. Uvira, Kasenga..."
              value={localite}
              onChange={(e) => setLocalite(e.target.value)}
              className="mt-1 w-full border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
            />
            <datalist id="liste-localites">
              {LOCALITES_SUGGEREES.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="typeAlerte" className="block text-sm font-medium text-neutral-800">
              Type d&apos;alerte *
            </label>
            <input
              id="typeAlerte"
              name="typeAlerte"
              type="text"
              required
              placeholder="Ex. Eau, Sécurité, Santé"
              value={typeAlerte}
              onChange={(e) => setTypeAlerte(e.target.value)}
              className="mt-1 w-full border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
            />
          </div>

          <div>
            <label htmlFor="niveauUrgence" className="block text-sm font-medium text-neutral-800">
              Niveau d&apos;urgence
            </label>
            <select
              id="niveauUrgence"
              name="niveauUrgence"
              value={niveauUrgence}
              onChange={(e) => setNiveauUrgence(e.target.value)}
              className="mt-1 w-full border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
            >
              <option value="FAIBLE">FAIBLE</option>
              <option value="MOYEN">MOYEN</option>
              <option value="ELEVE">ELEVE</option>
              <option value="CRITIQUE">CRITIQUE</option>
            </select>
          </div>

          <div>
            <label htmlFor="source" className="block text-sm font-medium text-neutral-800">
              Source
            </label>
            <input
              id="source"
              name="source"
              type="text"
              value={source}
              onChange={(e) => setSource(e.target.value)}
              className="mt-1 w-full border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
            />
          </div>
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-neutral-800">
            Description factuelle *
          </label>
          <textarea
            id="description"
            name="description"
            rows={4}
            required
            placeholder="Décrivez brièvement les faits, l'impact observé et les personnes concernées."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="mt-1 w-full border border-neutral-400 bg-white px-3 py-2 text-sm text-neutral-900"
          />
        </div>

        <label className="flex items-center gap-2 text-sm text-neutral-800">
          <input
            type="checkbox"
            checked={estHistorique}
            onChange={(e) => setEstHistorique(e.target.checked)}
            className="border border-neutral-400"
          />
          <span>Enregistrement historique (marqué VERIFIEE à l&apos;import)</span>
        </label>

        {message && (
          <div
            role="status"
            className="border border-neutral-400 bg-neutral-50 px-4 py-2.5 text-sm text-neutral-900"
          >
            {message.texte}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <button
            type="submit"
            disabled={chargement}
            className="border border-neutral-900 bg-neutral-900 px-5 py-2 text-sm font-medium text-white disabled:opacity-50"
          >
            {chargement ? "Envoi en cours..." : "Enregistrer l'alerte"}
          </button>

          <a
            href="/api/alertes?format=csv"
            className="border border-neutral-400 px-4 py-2 text-sm text-neutral-800 hover:bg-neutral-100"
          >
            Exporter CSV (bureau)
          </a>
        </div>
      </form>
    </section>
  );
}
