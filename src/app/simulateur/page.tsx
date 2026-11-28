import { Suspense } from "react";
import Simulateur from "@/components/pages/Simulateur";
export const metadata = { title: "Simulateur d'investissement", description: "Simulations illustratives : rejouer un placement sur l'historique d'une action de la BRVM, épargne régulière, coupons d'une obligation." };
export default function Page() { return <Suspense fallback={null}><Simulateur /></Suspense>; }
