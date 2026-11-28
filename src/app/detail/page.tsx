import { Suspense } from "react";
import Detail from "@/components/pages/Detail";
export const metadata = { title: "Fiche titre", description: "Cours, graphique, performances, indicateurs et analyse d'une action, d'une obligation ou d'un indice de la BRVM." };
export default function Page() { return <Suspense fallback={null}><Detail /></Suspense>; }
