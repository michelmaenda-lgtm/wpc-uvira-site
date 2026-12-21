"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";

export default function HomePage() {
  const [formData, setFormData] = useState({
    nom: "",
    telephone: "",
    localite: "",
    objet: "Adhésion",
    message: "",
  });
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [feedback, setFeedback] = useState("");

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setFeedback("");
    try {
      const res = await fetch("/api/adhesions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error("Échec de l'envoi");
      setStatus("success");
      setFeedback("Votre demande a bien été enregistrée. Merci !");
      setFormData({ nom: "", telephone: "", localite: "", objet: "Adhésion", message: "" });
    } catch {
      setStatus("error");
      setFeedback("Une erreur est survenue lors de l'envoi. Veuillez réessayer.");
    }
  }

  return (
    <>
      <header className="wpc-header">
        <div className="wpc-header-inner">
          <Link href="/" className="wpc-brand">
            <span className="wpc-brand-badge">WPC</span>
            <span>The Way of Peace Charity</span>
          </Link>
          <nav className="wpc-nav">
            <Link href="/alertes" className="wpc-btn wpc-btn-outline">Alertes</Link>
            <Link href="/espace-client" className="wpc-btn wpc-btn-gold">Publier / Espace Client</Link>
            <a href="#adhesion-wpc" className="wpc-btn wpc-btn-outline">Adhésion</a>
          </nav>
        </div>
      </header>

      <main className="wpc-container">
        <section className="wpc-hero">
          <span className="wpc-badge-direct">Direct • Uvira, Sud-Kivu</span>
          <h1 style={{ margin: "0 0 12px", fontSize: "clamp(1.7rem, 4vw, 2.5rem)", lineHeight: 1.2 }}>
            Activités quotidiennes &amp; Alertes humanitaires
          </h1>
          <p style={{ margin: "0 0 22px", maxWidth: "680px", color: "rgba(255,255,255,0.9)" }}>
            Suivi transparent des interventions menées par nos équipes sur le terrain et bulletins d&apos;alerte
            diffusés par la Coordination de Direction.
          </p>
          <div style={{ display: "flex", gap: "12px", flexWrap: "wrap" }}>
            <Link href="/espace-client" className="wpc-btn wpc-btn-gold">
              + Publier une activité ou une alerte
            </Link>
            <Link href="/alertes" className="wpc-btn wpc-btn-outline">
              Consulter les alertes actives
            </Link>
          </div>
        </section>

        <section>
          <h2 style={{ color: "var(--wpc-forest)", margin: "0 0 6px" }}>Nos valeurs fondamentales</h2>
          <p style={{ color: "var(--wpc-muted)", margin: "0 0 16px" }}>
            Engagements qui guident l&apos;action de The Way of Peace Charity (WPC) à Uvira et dans ses environs.
          </p>
          <div className="wpc-grid">
            <article className="wpc-card">
              <h3>Dignité Humaine</h3>
              <p>Respect absolu de chaque personne accompagnée dans nos programmes communautaires.</p>
            </article>
            <article className="wpc-card">
              <h3>Solidarité inclusive</h3>
              <p>Appui ciblé aux familles vulnérables, déplacés internes et personnes en situation de handicap.</p>
            </article>
            <article className="wpc-card">
              <h3>Résilience &amp; Autonomie</h3>
              <p>Initiatives durables en eau, hygiène, assainissement (WASH) et jardins communautaires.</p>
            </article>
            <article className="wpc-card">
              <h3>Intégrité &amp; Transparence</h3>
              <p>Traçabilité de nos interventions et reporting régulier à la Coordination.</p>
            </article>
          </div>
        </section>

        <section id="adhesion-wpc" className="wpc-form-box">
          <h2 style={{ margin: "0 0 6px", color: "var(--wpc-forest)" }}>
            Rejoindre ou écrire à The Way of Peace Charity (WPC)
          </h2>
          <p style={{ margin: "0 0 20px", color: "var(--wpc-muted)", fontSize: "0.92rem" }}>
            Uvira, Sud-Kivu, RDC — Formulaire d&apos;adhésion et de contact
          </p>
          <form onSubmit={handleSubmit}>
            <div className="wpc-field">
              <label htmlFor="nom">Nom complet</label>
              <input
                id="nom"
                required
                value={formData.nom}
                onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
              />
            </div>
            <div className="wpc-field">
              <label htmlFor="telephone">Téléphone (WhatsApp)</label>
              <input
                id="telephone"
                required
                value={formData.telephone}
                onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
              />
            </div>
            <div className="wpc-field">
              <label htmlFor="localite">Localité / Commune</label>
              <input
                id="localite"
                required
                value={formData.localite}
                onChange={(e) => setFormData({ ...formData, localite: e.target.value })}
              />
            </div>
            <div className="wpc-field">
              <label htmlFor="objet">Objet de la demande</label>
              <select
                id="objet"
                value={formData.objet}
                onChange={(e) => setFormData({ ...formData, objet: e.target.value })}
              >
                <option value="Adhésion">Adhésion</option>
                <option value="Partenariat">Partenariat</option>
                <option value="Information">Information</option>
              </select>
            </div>
            <div className="wpc-field">
              <label htmlFor="message">Message</label>
              <textarea
                id="message"
                rows={4}
                required
                value={formData.message}
                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
              />
            </div>
            <button type="submit" disabled={status === "loading"} className="wpc-btn wpc-btn-forest" style={{ width: "100%", justifyContent: "center", padding: "12px" }}>
              {status === "loading" ? "Envoi en cours..." : "Envoyer la demande"}
            </button>
            {feedback && (
              <p style={{ marginTop: "12px", fontWeight: 700, color: status === "success" ? "#0f3d2e" : "crimson" }}>
                {feedback}
              </p>
            )}
          </form>
        </section>
      </main>

      <footer className="wpc-footer">
        © {new Date().getFullYear()} The Way of Peace Charity (WPC) — Uvira, Sud-Kivu, RDC
      </footer>
    </>
  );
}
