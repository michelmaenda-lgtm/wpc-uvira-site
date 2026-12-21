"use client";

import { useState, FormEvent } from "react";

export default function HomePage() {
  const [formData, setFormData] = useState({
    nomComplet: "",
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
      const data = await res.json();
      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error || "Une erreur est survenue.");
        return;
      }
      setStatus("success");
      setFeedback("Votre demande a bien été enregistrée. Merci de rejoindre WPC !");
      setFormData({ nomComplet: "", telephone: "", localite: "", objet: "Adhésion", message: "" });
    } catch {
      setStatus("error");
      setFeedback("Impossible de contacter le serveur. Réessayez plus tard.");
    }
  }

  return (
    <main style={{ maxWidth: 680, margin: "40px auto", fontFamily: "sans-serif", padding: "0 16px" }}>
      <h1>Way of Peace Charity (WPC)</h1>
      <p>Uvira, Sud-Kivu, RDC — Formulaire d&apos;adhésion et de contact</p>
      <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14, marginTop: 24 }}>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Nom complet
          <input type="text" required value={formData.nomComplet} onChange={(e) => setFormData({ ...formData, nomComplet: e.target.value })} style={{ padding: 10, border: "1px solid #ccc", borderRadius: 4 }} />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Téléphone (WhatsApp)
          <input type="tel" required value={formData.telephone} onChange={(e) => setFormData({ ...formData, telephone: e.target.value })} style={{ padding: 10, border: "1px solid #ccc", borderRadius: 4 }} />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Localité / Commune
          <input type="text" required value={formData.localite} onChange={(e) => setFormData({ ...formData, localite: e.target.value })} style={{ padding: 10, border: "1px solid #ccc", borderRadius: 4 }} />
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Objet de la demande
          <select value={formData.objet} onChange={(e) => setFormData({ ...formData, objet: e.target.value })} style={{ padding: 10, border: "1px solid #ccc", borderRadius: 4 }}>
            <option value="Adhésion">Adhésion</option>
            <option value="Partenariat">Partenariat</option>
            <option value="Bénévolat">Bénévolat</option>
            <option value="Autre">Autre</option>
          </select>
        </label>
        <label style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          Message
          <textarea required rows={4} value={formData.message} onChange={(e) => setFormData({ ...formData, message: e.target.value })} style={{ padding: 10, border: "1px solid #ccc", borderRadius: 4 }} />
        </label>
        <button type="submit" disabled={status === "loading"} style={{ padding: 12, backgroundColor: "#111", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer", fontWeight: "bold" }}>
          {status === "loading" ? "Envoi en cours..." : "Envoyer la demande"}
        </button>
        {feedback && <p style={{ color: status === "success" ? "green" : "crimson", fontWeight: "bold" }}>{feedback}</p>}
      </form>
    </main>
  );
}
