import assert from "node:assert/strict";
import { existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "playwright-core";

const browserCandidates = [
  process.env.BROWSER_PATH,
  "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
].filter(Boolean);

const executablePath = browserCandidates.find((candidate) =>
  existsSync(candidate),
);

if (!executablePath) {
  throw new Error(
    "Kein Chromium-Browser gefunden. Setze BROWSER_PATH auf eine Browser-EXE.",
  );
}

const baseUrl = process.env.APP_URL ?? "http://127.0.0.1:5173";
const outputDir = join(process.cwd(), ".artifacts");
mkdirSync(outputDir, { recursive: true });

const browser = await chromium.launch({
  executablePath,
  headless: true,
});

const browserErrors = [];
const pageProblems = [];
const checks = [];

function check(label, condition, detail = "") {
  checks.push({ label, ok: Boolean(condition) });
  console.log(`${condition ? "PASS" : "FAIL"}  ${label}${detail ? ` – ${detail}` : ""}`);
  assert.ok(condition, `${label}${detail ? `: ${detail}` : ""}`);
}

function watchPage(page, errors) {
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  page.on("pageerror", (error) => errors.push(error.message));
}

async function settle(page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(650);
}

async function shot(page, name, fullPage = true) {
  await settle(page);
  await page.screenshot({ path: join(outputDir, `${name}.png`), fullPage });
}

async function noHorizontalOverflow(page) {
  return page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
}

// ---------- Desktop: Struktur, Interaktionen, Speicherung ----------

const desktop = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  locale: "de-DE",
  timezoneId: "Europe/Berlin",
  deviceScaleFactor: 1,
});
const page = await desktop.newPage();
watchPage(page, browserErrors);

await page.goto(baseUrl, { waitUntil: "networkidle" });
await settle(page);

const sidebar = page.locator(".sidebar");
const sidebarBox = await sidebar.boundingBox();
const sidebarStyles = await sidebar.evaluate((element) => {
  const styles = getComputedStyle(element);
  return {
    borderRadius: Number.parseFloat(styles.borderTopLeftRadius),
    radiusTopRight: Number.parseFloat(styles.borderTopRightRadius),
    radiusBottomLeft: Number.parseFloat(styles.borderBottomLeftRadius),
    rightGap: Math.round(
      window.innerWidth - element.getBoundingClientRect().right,
    ),
    topGap: Math.round(element.getBoundingClientRect().top),
  };
});

check(
  "Seitenleiste sitzt rechts",
  sidebarBox !== null && sidebarBox.x > 1100,
  JSON.stringify(sidebarBox),
);
check(
  "Seitenleiste hat abgerundete Ecken",
  sidebarStyles.borderRadius >= 24 &&
    sidebarStyles.radiusTopRight === sidebarStyles.borderRadius &&
    sidebarStyles.radiusBottomLeft === sidebarStyles.borderRadius,
  JSON.stringify(sidebarStyles),
);
check(
  "Seitenleiste ist rundum vom Rand eingerückt",
  sidebarStyles.rightGap === 20 && sidebarStyles.topGap === 20,
  JSON.stringify(sidebarStyles),
);

const navLabels = await page.locator(".sidebar__link").allInnerTexts();
check(
  "Genau die vier gewünschten Bereiche",
  JSON.stringify(navLabels) ===
    JSON.stringify(["Heute", "Kalender", "Notizen", "Aufgaben"]),
  navLabels.join(", "),
);
const firstSidebarButton = sidebar.locator("button").first();
check(
  "Oben in der Seitenleiste steht der Einklapp-Pfeil",
  (await firstSidebarButton.getAttribute("aria-label")) ===
    "Seitenleiste einklappen" &&
    (await firstSidebarButton.locator("svg").count()) === 1,
);
check(
  "Jeder Bereich hat ein Icon und eine sichtbare Beschriftung",
  (await page.locator(".sidebar__link svg").count()) === 4 &&
    (await page.locator(".sidebar__label").allInnerTexts()).every(
      (label) => label.length > 0,
    ),
);
check("Standardansicht ist Heute", (await page.locator("h1").innerText()) === "Heute");
check("Kein horizontaler Überlauf", await noHorizontalOverflow(page));
await shot(page, "01-heute");

await page.getByRole("button", { name: "Seitenleiste einklappen" }).click();
await page.waitForTimeout(700);
check(
  "Einklappen blendet die Seitenleiste aus",
  (await sidebar.getAttribute("aria-hidden")) === "true" &&
    !(await sidebar.isVisible()),
);
check(
  "Eingeklappt erscheint ein Ausklapp-Button",
  await page
    .getByRole("button", { name: "Seitenleiste ausklappen" })
    .isVisible(),
);
check("Kein Überlauf im eingeklappten Zustand", await noHorizontalOverflow(page));
await shot(page, "02-heute-eingeklappt");
await page.getByRole("button", { name: "Seitenleiste ausklappen" }).click();
await page.waitForTimeout(600);
check("Ausklappen zeigt die Seitenleiste wieder", await sidebar.isVisible());

// Schnellnotiz
await page
  .getByPlaceholder("Schreib den ersten Gedanken auf …")
  .fill("Meine Testnotiz\nDies ist der Inhalt meiner Testnotiz.");
await page.getByRole("button", { name: "Notiz speichern" }).click();
await page.locator(".quick-card__saved").waitFor();
check(
  "Schnellnotiz wird gespeichert und erscheint in der Liste",
  (await page.locator(".recent-note__title").first().innerText()) ===
    "Meine Testnotiz",
);
await shot(page, "03-heute-notiz-gespeichert");

await page.locator(".quick-card__open").click();
await page.locator(".note-editor__title").waitFor();
await settle(page);
check(
  "„Öffnen“ führt direkt in die neue Notiz",
  (await page.locator(".note-editor__title").inputValue()) ===
    "Meine Testnotiz",
);
check(
  "Notizinhalt wird korrekt übernommen",
  (await page.locator(".note-editor__content").inputValue()) ===
    "Dies ist der Inhalt meiner Testnotiz.",
);

await page.locator(".note-editor__title").fill("Meine Testnotiz · bearbeitet");
await page
  .locator(".note-editor__content")
  .fill("Dies ist der Inhalt meiner Testnotiz.\n\nUnd noch ein zweiter Gedanke.");
await shot(page, "04-notizen");

// Suche, neue Notiz, Löschen mit Rückfrage
await page.getByRole("searchbox", { name: "Notizen durchsuchen" }).fill("Testnotiz");
check(
  "Notizsuche filtert die Liste",
  (await page.locator(".note-item").count()) === 1,
);
await page
  .getByRole("searchbox", { name: "Notizen durchsuchen" })
  .fill("gibt es nicht");
check(
  "Notizsuche zeigt einen leeren Zustand",
  (await page.locator(".note-item").count()) === 0 &&
    (await page.locator(".notes-list__empty").innerText()).includes(
      "Keine Notiz passt",
    ),
);
await page.getByRole("button", { name: "Suche leeren" }).click();
check(
  "Suche zurücksetzen zeigt wieder alle Notizen",
  (await page.locator(".note-item").count()) === 4,
);

await page.getByRole("searchbox", { name: "Notizen durchsuchen" }).fill("Ideen");
await page.getByRole("button", { name: "Neue Notiz" }).click();
await page.waitForTimeout(200);
check(
  "Eine neue Notiz setzt einen aktiven Suchfilter zurück",
  (await page
    .getByRole("searchbox", { name: "Notizen durchsuchen" })
    .inputValue()) === "" && (await page.locator(".note-item").count()) === 5,
);
await page.locator(".note-editor__title").fill("Temporäre Notiz");
await page.locator(".note-editor__content").fill("Wird gleich wieder gelöscht.");
check(
  "Neue Notiz wird sofort angelegt",
  (await page.locator(".note-item").count()) === 5,
);
await page.getByRole("button", { name: "Löschen", exact: true }).click();
check(
  "Löschen fragt zuerst nach Bestätigung",
  await page.getByRole("button", { name: "Endgültig löschen" }).isVisible(),
);
await page.getByRole("button", { name: "Endgültig löschen" }).click();
await page.waitForTimeout(250);
check(
  "Bestätigtes Löschen entfernt die Notiz",
  (await page.locator(".note-item").count()) === 4 &&
    !(await page.locator(".note-item").allInnerTexts()).some((text) =>
      text.includes("Temporäre Notiz"),
    ),
);

// Kalender
await page.getByRole("button", { name: "Kalender", exact: true }).click();
await page.waitForTimeout(250);
const monthBefore = await page.locator(".calendar-card__head h2").innerText();
await page.getByRole("button", { name: "Nächster Monat" }).click();
await page.waitForTimeout(200);
const monthAfter = await page.locator(".calendar-card__head h2").innerText();
check(
  "Monatsnavigation wechselt den Monat",
  monthBefore !== monthAfter,
  `${monthBefore} → ${monthAfter}`,
);
await page.locator(".calendar-controls__today").click();
await page.waitForTimeout(200);
check(
  "„Heute“ springt in den aktuellen Monat",
  (await page.locator(".calendar-card__head h2").innerText()) === monthBefore &&
    (await page.locator(".calendar-day.is-today").count()) === 1,
);
check(
  "Der heutige Tag ist ausgewählt und zeigt die Notiz",
  (await page.locator(".day-panel__section").last().innerText()).includes(
    "Meine Testnotiz · bearbeitet",
  ),
);
await shot(page, "05-kalender");

// Aufgaben
await page.getByRole("button", { name: "Aufgaben", exact: true }).click();
await page.waitForTimeout(250);
await page.getByPlaceholder("Was möchtest du erledigen?").fill("Testaufgabe");
await page.getByRole("button", { name: "Hinzufügen" }).click();
await page.locator(".task-row").first().waitFor();
check(
  "Neue Aufgabe erscheint oben in der Liste",
  (await page.locator(".task-row__title").first().innerText()) === "Testaufgabe",
);
const taskRow = page.locator(".task-row").filter({ hasText: "Testaufgabe" }).first();
await taskRow.getByRole("button", { name: /als erledigt markieren/ }).click();
check(
  "Aufgabe lässt sich abhaken",
  (await taskRow.getAttribute("class"))?.includes("is-done") &&
    (await taskRow.getByRole("button", { name: /als offen markieren/ }).count()) === 1,
);
await page.getByRole("button", { name: /^Offen/ }).click();
check(
  "Filter „Offen“ blendet erledigte Aufgaben aus",
  !(await page.locator(".tasks-list").innerText()).includes("Testaufgabe"),
);
await page.getByRole("button", { name: /^Erledigt/ }).click();
check(
  "Filter „Erledigt“ zeigt die abgehakte Aufgabe",
  (await page.locator(".tasks-list").innerText()).includes("Testaufgabe"),
);
await page.getByRole("button", { name: /^Alle/ }).click();
await shot(page, "06-aufgaben");
await taskRow.getByRole("button", { name: /löschen/ }).click();
check(
  "Aufgabe lässt sich entfernen",
  (await page.locator(".task-row").filter({ hasText: "Testaufgabe" }).count()) === 0,
);

// Persistenz nach Neuladen
await page.reload({ waitUntil: "networkidle" });
await settle(page);
check(
  "Nach dem Neuladen öffnet sich wieder „Heute“",
  (await page.locator("h1").innerText()) === "Heute",
);
check(
  "Der Einklapp-Zustand ist beim Öffnen nicht dauerhaft versteckt",
  await page.locator(".sidebar").isVisible(),
);
await page.getByRole("button", { name: "Notizen", exact: true }).click();
await page.waitForTimeout(200);
check(
  "Notizen bleiben nach dem Neuladen erhalten",
  (await page.locator(".note-item").allInnerTexts()).some((text) =>
    text.includes("Meine Testnotiz · bearbeitet"),
  ),
);
check(
  "Konsolenfehler auf dem Desktop",
  browserErrors.length === 0,
  browserErrors.join(" | "),
);
await desktop.close();

// ---------- Tablet ----------

const tablet = await browser.newContext({
  viewport: { width: 1024, height: 768 },
  locale: "de-DE",
  timezoneId: "Europe/Berlin",
});
const tabletPage = await tablet.newPage();
watchPage(tabletPage, pageProblems);
await tabletPage.goto(baseUrl, { waitUntil: "networkidle" });
await settle(tabletPage);
check("Tablet: kein horizontaler Überlauf", await noHorizontalOverflow(tabletPage));
await shot(tabletPage, "07-tablet-heute");
await tabletPage.getByRole("button", { name: "Kalender", exact: true }).click();
await shot(tabletPage, "08-tablet-kalender");
await tablet.close();

// ---------- Mobil ----------

const mobile = await browser.newContext({
  viewport: { width: 390, height: 844 },
  locale: "de-DE",
  timezoneId: "Europe/Berlin",
  hasTouch: true,
  isMobile: true,
  deviceScaleFactor: 2,
});
const mobilePage = await mobile.newPage();
watchPage(mobilePage, pageProblems);
await mobilePage.goto(baseUrl, { waitUntil: "networkidle" });
await settle(mobilePage);
check(
  "Mobil: Seitenleiste ist beim Öffnen sichtbar",
  await mobilePage.locator(".sidebar").isVisible(),
);
check(
  "Mobil: Der Rest der App ist hinter der Seitenleiste abgedunkelt",
  await mobilePage.locator(".sidebar-scrim").isVisible(),
);
check(
  "Mobil: kein horizontaler Überlauf",
  await noHorizontalOverflow(mobilePage),
);
await shot(mobilePage, "09-mobil", false);
await mobilePage
  .getByRole("button", { name: "Seitenleiste einklappen" })
  .click();
await mobilePage.waitForTimeout(650);
check(
  "Mobil: Seitenleiste lässt sich einklappen",
  !(await mobilePage.locator(".sidebar").isVisible()),
);
await shot(mobilePage, "10-mobil-eingeklappt", false);
await mobilePage.getByRole("button", { name: "Seitenleiste ausklappen" }).click();
await mobilePage.waitForTimeout(450);
await mobilePage.getByRole("button", { name: "Notizen", exact: true }).click();
await settle(mobilePage);
check(
  "Mobil: Nach der Auswahl schließt sich die Seitenleiste",
  !(await mobilePage.locator(".sidebar").isVisible()) &&
    (await mobilePage.locator("h1").innerText()) === "Notizen",
);
await shot(mobilePage, "11-mobil-notizen", false);
await mobile.close();

check(
  "Konsolenfehler auf Tablet/Mobil",
  pageProblems.length === 0,
  pageProblems.join(" | "),
);

await browser.close();
console.log(`\n${checks.length} Prüfungen bestanden, ${checks.length - checks.filter((item) => item.ok).length} fehlgeschlagen.`);
