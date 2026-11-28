import { Suspense } from "react";
import Lexique from "@/components/pages/Lexique";
export const metadata = { title: "Lexique de la bourse", description: "Plus de 120 termes de la bourse et de la BRVM expliqués simplement : actions, obligations, FCP, SICAV, ordres, PER, coupon, SGI, SGO…" };
export default function Page() { return <Suspense fallback={null}><Lexique /></Suspense>; }
