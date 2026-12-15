import { readFileSync } from "node:fs";
import { join } from "node:path";

// Include the licensed Latin faces in the standalone file, even when exported offline.
function exportFont(id: string, family: string) {
  const root = join(process.cwd(), "node_modules/@fontsource-variable", id);
  const license = readFileSync(join(root, "LICENSE"), "utf8");
  const data = readFileSync(
    join(root, "files", id + "-latin-wght-normal.woff2"),
    "base64",
  );
  return `/* ${license} */
  @font-face{font-family:"${family}";font-weight:400 700;src:url(data:font/woff2;base64,${data}) format("woff2")}`;
}

export default function CreateLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <div hidden id="export-fonts">
        {exportFont("instrument-sans", "Instrument Sans Variable") +
          exportFont("newsreader", "Newsreader Variable")}
      </div>
      {children}
    </>
  );
}
