export const LOCALITES_KIVU = [
  "Uvira", "Kiliba", "Kasenga", "Kakombe", "Kavimvira", "Kamanyola",
  "Sange", "Kawizi", "Muhungu", "Kazimwe", "Luhololo", "Bwegera",
  "Makobola 1", "Bukavu", "Fizi", "Baraka", "Mwenga", "Walungu",
  "Kabare", "Kalehe", "Shabunda", "Idjwi",
  "Goma", "Beni", "Butembo", "Masisi", "Rutshuru", "Nyiragongo",
  "Walikale", "Lubero", "Kiwanja", "Kitchanga", "Sake",
] as const;

export const CATEGORIES_ALERTE = [
  "Alerte WASH/choléra",
  "Afflux des déplacés (PDI)",
  "Alerte Nutritionnelle",
] as const;

export const TYPES_ALERTE = [
  "Eau",
  "Sécurité",
  "Santé",
] as const;

export type LocaliteKivu = (typeof LOCALITES_KIVU)[number];
export type CategorieAlerte = (typeof CATEGORIES_ALERTE)[number];
export type TypeAlerte = (typeof TYPES_ALERTE)[number];
