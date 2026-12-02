/**
 * Generates: docs/Palm-and-Paradise-Client-Checklist.pdf
 * Run: node scripts/make-client-checklist.cjs
 * (pdfkit is installed with --no-save; it is a dev-only tool, not a site dependency.)
 */
const fs = require("fs");
const path = require("path");
const PDFDocument = require("pdfkit");

const GREEN = "#1f3d2b";
const GOLD = "#b08d4c";
const INK = "#262626";
const MUTED = "#6b6b6b";
const LINE = "#e3ddd2";

const doc = new PDFDocument({ size: "A4", margins: { top: 56, bottom: 56, left: 56, right: 56 } });
const outDir = path.join(__dirname, "..", "docs");
fs.mkdirSync(outDir, { recursive: true });
const outPath = path.join(outDir, "Palm-and-Paradise-Client-Checklist.pdf");
doc.pipe(fs.createWriteStream(outPath));

const W = doc.page.width - 112;
let y = 0;

function h1(text) {
  doc.font("Helvetica-Bold").fontSize(20).fillColor(GREEN).text(text, { continued: false });
  doc.moveDown(0.4);
  doc.lineWidth(1).moveTo(56, doc.y).lineTo(56 + W, doc.y).strokeColor(GOLD).stroke();
  doc.moveDown(0.9);
}
function h2(text) {
  doc.font("Helvetica-Bold").fontSize(12.5).fillColor(GREEN).text(text.toUpperCase(), { characterSpacing: 0.8 });
  doc.moveDown(0.4);
}
function body(text, opts = {}) {
  doc.font("Helvetica").fontSize(9.5).fillColor(opts.color || INK).text(text, { lineGap: 2 });
  doc.moveDown(opts.gap ?? 0.5);
}
function checkbox(label, note) {
  const startY = doc.y;
  doc.lineWidth(1).rect(56, startY + 1, 9, 9).strokeColor("#b8b0a0").stroke();
  doc.font("Helvetica-Bold").fontSize(9.5).fillColor(INK).text(label, 74, startY, { lineGap: 1.5 });
  if (note) doc.font("Helvetica").fontSize(8.3).fillColor(MUTED).text(note, 74, doc.y, { lineGap: 1 });
  doc.moveDown(0.55);
}
function gap(h = 0.6) { doc.moveDown(h); }

/* ---------- COVER ---------- */
doc.rect(0, 0, doc.page.width, 210).fill(GREEN);
doc.font("Helvetica-Bold").fontSize(9).fillColor(GOLD).text("P A L M   P A R A D I S E", 56, 72, { characterSpacing: 3 });
doc.font("Helvetica-Bold").fontSize(27).fillColor("#f7f3ea").text("Website Content & Asset Checklist", 56, 94, { lineGap: 3 });
doc.font("Helvetica").fontSize(10.5).fillColor("#cfd8cd").text(
  "Everything we need from you to launch your official website.", 56, 150);
doc.font("Helvetica").fontSize(9).fillColor("#a9b8a6").text(
  "Hotel & Banquet Venue  ·  Two Banquet Halls  ·  Booking & Enquiry Website", 56, 170);
y = 250;
doc.y = y;

h1("How to send your content");
body("•  Photographs: original files (not WhatsApp-compressed), JPG or PNG, shared via Google Drive or WeTransfer.", { gap: 0.2 });
body("•  Text: a Word document or even plain notes is fine — we will typeset everything.", { gap: 0.2 });
body("•  Name photo files by section, e.g.  ballroom-1.jpg, garden-2.jpg, room-1.jpg.", { gap: 0.2 });
body("•  Anything you cannot provide yet: the website ships with clearly marked editable placeholders, so nothing blocks the launch.", { gap: 1 });

h1("1 · Contact & Business Info");
body("Needed before launch — customers cannot reach the hotel without it.", { color: MUTED });
checkbox("Full hotel address");
checkbox("Reception / booking phone number(s)");
checkbox("Email address(es) for enquiries");
checkbox("WhatsApp business number");
checkbox("Reception / booking desk opening hours");
checkbox("Google Maps link or embed URL (so we can show a live map)");
checkbox("Social media links", "Instagram · Facebook · YouTube · X — any you have; missing ones are simply hidden");
gap(1);

h1("2 · Photography");
body("High-resolution JPGs: minimum 1600 px wide; hero banners 2400 px. Landscape orientation unless noted.", { color: MUTED });
h2("Hero banners (6 images)");
checkbox("Home page hero", "the venue's most impressive wide shot");
checkbox("Banquets page hero");
checkbox("Gallery page hero");
checkbox("About page hero");
checkbox("Contact page hero");
checkbox("Booking page hero");
gap(0.8);
h2("Banquet halls — 5–8 photos each");
checkbox("The Palm Ballroom", "wide shots · decorated setups · stage · lighting · seating");
checkbox("The Paradise Garden", "lawns · garden ceremony setups · evening lighting");
body("Plus the real details for each hall: capacity, seating arrangements, facilities list, and a short description written in your own words.", { color: MUTED });
gap(0.8);
h2("Hotel & rooms (5–8 photos)");
checkbox("Rooms / suites");
checkbox("Lobby, pool, gardens, exterior");
gap(0.8);
h2("Dining (4–5 photos)");
checkbox("Restaurant / bar / banquet dinner service", "skip this section if the hotel has no restaurant — we will remove it");
gap(0.8);
h2("Occasions (1 photo each)");
checkbox("Weddings · Receptions · Engagements · Birthdays · Anniversaries · Corporate Events · Private Celebrations",
  "real event photos from your venue are ideal; professional stock is also fine here");
gap(0.8);
h2("Gallery (25–30 photos total)");
checkbox("Hotel · Banquets · Events · Dining · Ambience categories", "photos may overlap with the sections above");
gap(1);

h1("3 · Written Copy");
checkbox("Hotel introduction", "2–3 paragraphs for the home page 'Welcome' section");
checkbox("About page story", "your history, hospitality philosophy, what makes the venue special");
checkbox("Highlight card texts", "short descriptions for: Premium Hospitality · Convenient Location · and others you'd like to adjust");
checkbox("Location advantage details", "e.g. near highway · distance from airport / railway station · landmarks");
checkbox("Occasions to keep or remove", "e.g. do you host corporate events?");
gap(1);

h1("4 · Branding & Legal");
checkbox("Logo file", "PNG or SVG, transparent background if possible — replaces the current text logo");
checkbox("Favicon / icon", "if you have branded iconography");
checkbox("Legal business name", "for the website footer and legal page");
checkbox("Cancellation & privacy policy text", "or confirm we should adapt the standard template");
gap(1);

h1("5 · Website Access (for launch)");
checkbox("Admin dashboard password you'd like to use", "you choose it — we configure it privately before handover");
checkbox("Domain name", "e.g. palmandparadise.com — register it with any provider, we connect it at launch");
checkbox("Hosting preference", "we will recommend a suitable plan based on your budget");
gap(1.2);

/* ---------- SIGN-OFF BOX ---------- */
doc.lineWidth(1).rect(56, doc.y, W, 96).strokeColor(LINE).fillColor("#faf7f0").fillAndStroke("#faf7f0", LINE);
doc.fillColor(GREEN).font("Helvetica-Bold").fontSize(10.5).text("Client sign-off", 72, doc.y + 14);
doc.fillColor(MUTED).font("Helvetica").fontSize(8.5)
  .text("Once everything above is received, we will replace all placeholder content and imagery with your originals, run a final review together, and take the website live.", 72, doc.y + 2, { width: W - 32 });
doc.font("Helvetica").fontSize(9).fillColor(INK)
  .text("Name: ______________________________          Date: ________________", 72, doc.y + 16);
doc.font("Helvetica").fontSize(9).fillColor(INK)
  .text("Signature: __________________________", 72, doc.y + 4);

/* ---------- FOOTER ---------- */
const range = doc.bufferedPageRange();
for (let i = range.start; i < range.start + range.count; i++) {
  doc.switchToPage(i);
  doc.lineWidth(0.5).moveTo(56, doc.page.height - 44).lineTo(doc.page.width - 56, doc.page.height - 44).strokeColor(LINE).stroke();
  doc.font("Helvetica").fontSize(8).fillColor(MUTED)
    .text("Palm Paradise — Website Content & Asset Checklist", 56, doc.page.height - 36, { lineBreak: false });
  doc.text(`Page ${i - range.start + 1} of ${range.count}`, doc.page.width - 130, doc.page.height - 36, { width: 74, align: "right", lineBreak: false });
}

doc.end();
console.log("PDF written to", outPath);
