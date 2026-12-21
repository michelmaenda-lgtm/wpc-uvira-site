"use client";

import React from "react";
import {
  CATEGORIES_ALERTE,
  LOCALITES_KIVU,
  TYPES_ALERTE,
} from "@/lib/alertes-options";

type Props = {
  localite: string;
  categorieAlerte: string;
  typeAlerte: string;
  onChange: (field: "localite" | "categorieAlerte" | "typeAlerte", value: string) => void;
  disabled?: boolean;
};

const selectClassName =
  "w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-slate-500 focus:outline-none";

export function AlertesSelectFields({
  localite,
  categorieAlerte,
  typeAlerte,
  onChange,
  disabled = false,
}: Props) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <div>
        <label htmlFor="localite" className="mb-1 block text-sm font-medium">
          Localité (Sud &amp; Nord-Kivu)
        </label>
        <select
          id="localite"
          name="localite"
          value={localite}
          onChange={(e) => onChange("localite", e.target.value)}
          disabled={disabled}
          required
          className={selectClassName}
        >
          <option value="">-- Choisir une localité --</option>
          {LOCALITES_KIVU.map((loc) => (
            <option key={loc} value={loc}>
              {loc}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="categorieAlerte" className="mb-1 block text-sm font-medium">
          Catégorie d&apos;alerte
        </label>
        <select
          id="categorieAlerte"
          name="categorieAlerte"
          value={categorieAlerte}
          onChange={(e) => onChange("categorieAlerte", e.target.value)}
          disabled={disabled}
          required
          className={selectClassName}
        >
          <option value="">-- Choisir une catégorie --</option>
          {CATEGORIES_ALERTE.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="typeAlerte" className="mb-1 block text-sm font-medium">
          Type d&apos;alerte
        </label>
        <select
          id="typeAlerte"
          name="typeAlerte"
          value={typeAlerte}
          onChange={(e) => onChange("typeAlerte", e.target.value)}
          disabled={disabled}
          required
          className={selectClassName}
        >
          <option value="">-- Choisir un type --</option>
          {TYPES_ALERTE.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
