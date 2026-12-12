// Themed, optimised copies of the Open Peeps figures (CC0) for the problem-page crowd.
// Source: Assets/peeps/peep-XX.svg (black lines, white fill, white outline filter).
// Output: src/assets/peeps/{light,dark}/peep-XX.svg, recoloured from the design tokens (design file §6.1):
//   light: ink lines (#0c1d1a) on a white fill, outline in surface-200 (#e2f3f0, the section background)
//   dark:  surface-100 dark lines (#0c1d1a) on an ink-muted dark fill (#a7c4be), outline in surface-200 dark (#142925)
// Images can't read CSS variables, so the token values are written in. Run: npm run images:peeps
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { optimize } from "svgo";

const SRC = "Assets/peeps";
const OUT = "src/assets/peeps";
const THEMES = {
  light: { line: "#0c1d1a", fill: "#ffffff", outline: "#e2f3f0" },
  dark: { line: "#0c1d1a", fill: "#a7c4be", outline: "#142925" },
};

const files = (await readdir(SRC)).filter((f) => f.endsWith(".svg")).sort();
let before = 0;
let after = 0;
for (const [theme, c] of Object.entries(THEMES)) {
  await mkdir(path.join(OUT, theme), { recursive: true });
  for (const file of files) {
    const raw = await readFile(path.join(SRC, file), "utf8");
    before += raw.length;
    // Placeholders first, so a colour written by one rule is never caught by the next (dark: black -> white -> ...).
    const recoloured = raw
      .replace(/<svg /, '<svg fill="@LINE@" ') // unfilled paths default to black: make that the line colour
      .replace(/flood-color="#FFFFFF"/gi, 'flood-color="@OUTLINE@"')
      .replace(/(fill|stroke)="#000000"/gi, '$1="@LINE@"')
      .replace(/fill="#FFFFFF"/gi, 'fill="@FILL@"')
      .replaceAll("@LINE@", c.line)
      .replaceAll("@OUTLINE@", c.outline)
      .replaceAll("@FILL@", c.fill);
    const { data } = optimize(recoloured, {
      multipass: true,
      floatPrecision: 1,
      plugins: [{ name: "preset-default", params: { overrides: { cleanupIds: false } } }, "removeDimensions"],
    });
    after += data.length;
    await writeFile(path.join(OUT, theme, file), data);
  }
}
console.log(
  `peeps: ${files.length} figures x ${Object.keys(THEMES).length} themes, ${(before / 1024).toFixed(0)} KB -> ${(after / 1024).toFixed(0)} KB`,
);
