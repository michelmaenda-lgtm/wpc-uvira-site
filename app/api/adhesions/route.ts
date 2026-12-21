import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { nomComplet, telephone, localite, objet, message } = body;

    if (!nomComplet || !telephone || !localite || !objet || !message) {
      return NextResponse.json(
        { error: "Tous les champs sont obligatoires." },
        { status: 400 }
      );
    }

    const demande = await prisma.demandeAdhesion.create({
      data: { nomComplet, telephone, localite, objet, message },
    });

    return NextResponse.json({ success: true, demande }, { status: 201 });
  } catch (error) {
    console.error("Erreur lors de l'enregistrement:", error);
    return NextResponse.json(
      { error: "Erreur serveur lors de l'enregistrement." },
      { status: 500 }
    );
  }
}
