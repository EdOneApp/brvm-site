import fs from "node:fs";
import path from "node:path";
export const metadata = { title: "Politique de confidentialité" };
export default function Page() {
  const html = fs.readFileSync(path.join(process.cwd(), "src/data/legal-politique-confidentialite.html"), "utf8");
  return <div className="legal" dangerouslySetInnerHTML={{ __html: html }} />;
}
