import fs from "node:fs";
import path from "node:path";
export const metadata = { title: "Conditions d'utilisation" };
export default function Page() {
  const html = fs.readFileSync(path.join(process.cwd(), "src/data/legal-conditions-utilisation.html"), "utf8");
  return <div className="legal" dangerouslySetInnerHTML={{ __html: html }} />;
}
