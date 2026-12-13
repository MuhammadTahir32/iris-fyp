// Accessibility test: serves the built site (dist/), opens it in Chromium, and runs axe-core
// (WCAG 2.0/2.1/2.2 A and AA rules) in light and dark themes at desktop and phone widths.
// Also checks the page has one <h1> and no skipped heading levels (design file §7.1, §11).
// Run after `npm run build`:  npm run test:a11y      (CI runs it too). Exits 1 on any violation.
import { spawn } from "node:child_process";
import { AxeBuilder } from "@axe-core/playwright";
import { chromium } from "playwright";

const PORT = 4179;
const URL = `http://localhost:${PORT}/`;

// --bypass-lock: run alongside any preview server already open for this project (e.g. one being viewed).
const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "preview", "--port", String(PORT), "--strictPort", "--bypass-lock"],
  {
    stdio: "pipe",
  },
);
await new Promise((resolve, reject) => {
  const timer = setTimeout(() => reject(new Error("vite preview did not start")), 20_000);
  server.stdout.on("data", (d) => {
    if (String(d).includes(String(PORT))) {
      clearTimeout(timer);
      resolve();
    }
  });
  server.on("exit", (code) => reject(new Error(`vite preview exited (${code})`)));
});

const browser = await chromium.launch();
let failures = 0;

try {
  for (const theme of ["light", "dark"]) {
    for (const [label, viewport] of [
      ["desktop", { width: 1280, height: 800 }],
      ["phone", { width: 375, height: 812 }],
    ]) {
      // Reduced motion: content is in its final state, so contrast is measured on what readers actually see.
      const context = await browser.newContext({ viewport, colorScheme: theme, reducedMotion: "reduce" });
      await context.addInitScript((t) => localStorage.setItem("iris-theme", t), theme);
      const page = await context.newPage();
      await page.goto(URL, { waitUntil: "networkidle" });

      // The "Hey IRIS!" gate opens on every visit: check it on its own first, then skip it and check the page.
      const gateDialog = page.locator("dialog[open]");
      if (await gateDialog.count()) {
        const gate = await new AxeBuilder({ page })
          .include("dialog[open]")
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
          .analyze();
        if (gate.violations.length) {
          failures++;
          console.error(`\n✗ ${theme}/${label} gate`);
          for (const v of gate.violations) console.error(`  [${v.impact}] ${v.id}: ${v.help}`);
        } else console.log(`✓ ${theme}/${label} gate: no axe violations`);
        await page.getByRole("button", { name: "Skip intro" }).click();
        await page.waitForFunction(() => !document.querySelector("dialog[open]"));
      }

      const result = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        // Turnstile's iframe belongs to Cloudflare.
        .exclude("iframe[src*='challenges.cloudflare.com']")
        .analyze();

      const headings = await page.$$eval("h1, h2, h3, h4, h5, h6", (els) => els.map((e) => Number(e.tagName[1])));
      const h1s = headings.filter((h) => h === 1).length;
      const skips = headings.filter((h, i) => i > 0 && h > headings[i - 1] + 1);

      const name = `${theme}/${label}`;
      if (result.violations.length || h1s !== 1 || skips.length) {
        failures++;
        console.error(`\n✗ ${name}`);
        for (const v of result.violations) {
          console.error(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element(s))`);
          for (const node of v.nodes.slice(0, 3)) console.error(`      ${node.target.join(" ")}`);
        }
        if (h1s !== 1) console.error(`  headings: expected one <h1>, found ${h1s}`);
        if (skips.length) console.error(`  headings: skipped level(s) in order ${headings.join(",")}`);
      } else {
        console.log(`✓ ${name}: no axe violations, ${headings.length} headings in order`);
      }
      await context.close();
    }
  }

  // Interactive parts checked with motion allowed, in both themes and at both widths: the six feature cards with
  // one raised by keyboard, the team lanyards with a badge flipped, and the contact flow at its summary.
  for (const theme of ["light", "dark"]) {
    for (const [label, viewport] of [
      ["desktop", { width: 1280, height: 800 }],
      ["phone", { width: 375, height: 812 }],
    ]) {
      const context = await browser.newContext({ viewport, colorScheme: theme });
      await context.addInitScript((t) => localStorage.setItem("iris-theme", t), theme);
      const page = await context.newPage();
      await page.goto(URL, { waitUntil: "networkidle" });
      await page.getByRole("button", { name: "Skip intro" }).click();
      await page.locator("#features").evaluate((el) => el.scrollIntoView());
      await page.waitForTimeout(400);
      await page.locator("#features button[aria-pressed]").nth(2).focus(); // raise the third card by keyboard
      await page.waitForTimeout(700); // rise finished
      const result = await new AxeBuilder({ page })
        .include("#features")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      const name = `${theme}/${label} feature cards`;
      // Nothing may push the page wider than the screen (no sideways scrolling).
      const wide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (wide > 0) {
        failures++;
        console.error(`\n✗ ${name}: page is ${wide}px wider than the screen`);
      }
      if (result.violations.length) {
        failures++;
        console.error(`\n✗ ${name}`);
        for (const v of result.violations) {
          console.error(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element(s))`);
          for (const n of v.nodes.slice(0, 3)) console.error(`      ${n.target.join(" ")}`);
        }
      } else console.log(`✓ ${name}: no axe violations`);

      // The team lanyard rail loads as the section comes near: scroll to it, flip the first badge, check it.
      await page.locator("#team").evaluate((el) => el.scrollIntoView());
      const badge = page.locator("#team [data-badge]").first();
      await badge.waitFor({ timeout: 10_000 });
      await badge.focus();
      await page.keyboard.press("Enter");
      await page.waitForTimeout(1200); // flip settled, link layer shown
      const team = await new AxeBuilder({ page })
        .include("#team")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      const teamName = `${theme}/${label} lanyards`;
      const teamWide = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (teamWide > 0) {
        failures++;
        console.error(`\n✗ ${teamName}: page is ${teamWide}px wider than the screen`);
      }
      if (team.violations.length) {
        failures++;
        console.error(`\n✗ ${teamName}`);
        for (const v of team.violations) {
          console.error(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element(s))`);
          for (const n of v.nodes.slice(0, 3)) console.error(`      ${n.target.join(" ")}`);
        }
      } else console.log(`✓ ${teamName}: no axe violations`);

      // The contact question flow: answer through to the summary (nothing is sent), then check it.
      await page.locator("#contact").evaluate((el) => el.scrollIntoView());
      await page.locator('#contact input[value="waitlist"]').focus();
      await page.keyboard.press("c");
      await page.keyboard.press("Enter");
      await page.locator("#q-name").waitFor();
      await page.keyboard.type("Test Person");
      await page.keyboard.press("Enter");
      await page.getByRole("button", { name: "Skip" }).click();
      await page.locator("#q-email").waitFor();
      await page.keyboard.type("test@example.com");
      await page.keyboard.press("Enter");
      await page.locator("#q-message").waitFor();
      await page.keyboard.type("A test message, not sent.");
      await page.getByRole("button", { name: "Next" }).click();
      await page.getByRole("button", { name: "Send message" }).waitFor();
      await page.waitForTimeout(400);
      const flow = await new AxeBuilder({ page })
        .include("#contact")
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .exclude("iframe[src*='challenges.cloudflare.com']")
        .analyze();
      const flowName = `${theme}/${label} contact summary`;
      if (flow.violations.length) {
        failures++;
        console.error(`\n✗ ${flowName}`);
        for (const v of flow.violations) {
          console.error(`  [${v.impact}] ${v.id}: ${v.help} (${v.nodes.length} element(s))`);
          for (const n of v.nodes.slice(0, 3)) console.error(`      ${n.target.join(" ")}`);
        }
      } else console.log(`✓ ${flowName}: no axe violations`);
      await context.close();
    }
  }
} finally {
  await browser.close();
  server.kill();
}

process.exit(failures ? 1 : 0);
