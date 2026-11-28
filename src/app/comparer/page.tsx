import { Suspense } from "react";
import Comparer from "@/components/pages/Comparer";
export const metadata = { title: "Comparateur d'actions", description: "Comparez jusqu'à six actions de la BRVM en base 100 avec le BRVM Composite, et leurs indicateurs." };
export default function Page() { return <Suspense fallback={null}><Comparer /></Suspense>; }
