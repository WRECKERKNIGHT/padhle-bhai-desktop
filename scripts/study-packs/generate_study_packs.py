from functools import partial
from hashlib import sha256
from pathlib import Path
from urllib.parse import urlparse
from xml.sax.saxutils import escape as esc

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.platypus import (
    KeepTogether,
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "public" / "downloads" / "study-packs"
CONTENT_W = A4[0] - 36 * mm

NAVY = colors.HexColor("#16324F")
TEAL = colors.HexColor("#0E766E")
TEXT = colors.HexColor("#22313F")
MUTED = colors.HexColor("#66788A")
GRID = colors.HexColor("#DDE6ED")
PALE = colors.HexColor("#F6F9FB")
PALE_TEAL = colors.HexColor("#EAF6F4")
PALE_GOLD = colors.HexColor("#FFF7E6")
GOLD = colors.HexColor("#9A6700")

FONT_REG = "PB"
FONT_BOLD = "PB-Bold"
for name, path in (
    (FONT_REG, Path(r"C:\Windows\Fonts\arial.ttf")),
    (FONT_BOLD, Path(r"C:\Windows\Fonts\arialbd.ttf")),
):
    if path.exists():
        pdfmetrics.registerFont(TTFont(name, str(path)))
    else:
        globals()[name] = "Helvetica" if name == FONT_REG else "Helvetica-Bold"
pdfmetrics.registerFontFamily(FONT_REG, normal=FONT_REG, bold=FONT_BOLD, italic=FONT_REG, boldItalic=FONT_BOLD)


def style(name, **kwargs):
    base = dict(fontName=FONT_REG, fontSize=9.5, leading=13.4, textColor=TEXT, spaceAfter=5)
    base.update(kwargs)
    return ParagraphStyle(name, **base)


TITLE = style("Title", fontName=FONT_BOLD, fontSize=21, leading=25, textColor=colors.white, spaceAfter=2)
COVER_SUB = style("CoverSub", fontSize=10, leading=14, textColor=colors.HexColor("#D9E8F2"), spaceAfter=0)
H1 = style("H1", fontName=FONT_BOLD, fontSize=14, leading=18, textColor=TEAL, spaceBefore=13, spaceAfter=6)
H2 = style("H2", fontName=FONT_BOLD, fontSize=11, leading=15, textColor=NAVY, spaceBefore=9, spaceAfter=4)
BODY = style("Body")
BULLET = style("Bullet", leftIndent=11, spaceAfter=3)
SMALL = style("Small", fontSize=8, leading=11.5, textColor=MUTED)
CELL = style("Cell", fontSize=8.4, leading=11.6, spaceAfter=0)
CELL_B = style("CellB", fontName=FONT_BOLD, fontSize=8.4, leading=11.6, spaceAfter=0)
CELL_KEY = style("CellKey", fontName=FONT_BOLD, fontSize=10, leading=13, textColor=colors.white, spaceAfter=0)
CELL_VAL = style("CellVal", fontSize=9.5, leading=13, textColor=colors.HexColor("#E4EEF6"), spaceAfter=0)
CALLOUT = style("Callout", fontSize=9, leading=12.8)
CALLOUT_B = style("CalloutB", fontName=FONT_BOLD, fontSize=9.5, leading=13, textColor=NAVY, spaceAfter=3)


def para(text, st=BODY):
    return Paragraph(esc(text), st)


def rich(text, st=BODY):
    return Paragraph(text, st)


def bullet(text):
    return Paragraph("• " + esc(text), BULLET)


def link_line(label, url, st=SMALL):
    safe_url = esc(url, {'"': "&quot;"})
    return rich(f'<link href="{safe_url}">{esc(label)}</link> · {esc(urlparse(url).netloc)}', st)


def cover(title, subtitle, facts):
    band = Table([[Paragraph(esc(title), TITLE), Paragraph(esc(subtitle), COVER_SUB)]], colWidths=[CONTENT_W])
    band.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), NAVY),
        ("LEFTPADDING", (0, 0), (-1, -1), 15),
        ("RIGHTPADDING", (0, 0), (-1, -1), 15),
        ("TOPPADDING", (0, 0), (0, 0), 14),
        ("BOTTOMPADDING", (0, 0), (0, 0), 2),
        ("TOPPADDING", (0, 1), (0, 1), 2),
        ("BOTTOMPADDING", (0, 1), (0, 1), 14),
    ]))
    rows = [[Paragraph(esc(k), CELL_B), Paragraph(esc(v), CELL)] for k, v in facts]
    info = Table(rows, colWidths=[42 * mm, CONTENT_W - 42 * mm])
    info.setStyle(TableStyle([
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [PALE, colors.white]),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, GRID),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 7),
        ("RIGHTPADDING", (0, 0), (-1, -1), 7),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return [band, Spacer(1, 8), info, Spacer(1, 6)]


def section(story, title, intro=None):
    story.append(Paragraph(esc(title), H1))
    if intro:
        story.append(para(intro))
    return story


def sub(story, title):
    story.append(Paragraph(esc(title), H2))
    return story


def callout(story, title, text, tone="teal"):
    bg = PALE_TEAL if tone == "teal" else PALE_GOLD
    inner = [Paragraph(esc(title), CALLOUT_B), Paragraph(esc(text), CALLOUT)]
    cell = Table([[inner]], colWidths=[CONTENT_W - 4])
    cell.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bg),
        ("LINEBEFORE", (0, 0), (0, -1), 3, TEAL if tone == "teal" else GOLD),
        ("LEFTPADDING", (0, 0), (-1, -1), 10),
        ("RIGHTPADDING", (0, 0), (-1, -1), 8),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    story.append(KeepTogether([cell, Spacer(1, 6)]))
    return story


def kv(rows, first=42 * mm):
    data = [[Paragraph(esc(k), CELL_B), Paragraph(esc(v), CELL)] for k, v in rows]
    table = Table(data, colWidths=[first, CONTENT_W - first], repeatRows=1)
    table.setStyle(TableStyle([
        ("ROWBACKGROUNDS", (0, 0), (-1, -1), [colors.white, PALE]),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, GRID),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return table


def rows_table(header, rows, widths):
    data = [[Paragraph(esc(c), CELL_KEY) for c in header]]
    data.extend([[Paragraph(esc(str(c)), CELL) for c in row] for row in rows])
    table = Table(data, colWidths=widths, repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), NAVY),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PALE]),
        ("LINEBELOW", (0, 0), (-1, -1), 0.4, GRID),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 5),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
    ]))
    return table


def formulas(rows, first=48 * mm):
    return kv(rows, first)


def sources_block(story, app_files, links, note=None):
    section(story, "Sources and attribution")
    if note:
        story.append(para(note))
    sub(story, "App data used")
    for item in app_files:
        story.append(bullet(item))
    story.append(Spacer(1, 4))
    sub(story, "Official / free web sources referenced")
    for label, url in links:
        story.append(link_line(label, url))
    story.append(Spacer(1, 5))
    story.append(para("These links are for verification only. Exam dates, patterns and eligibility can change; confirm the latest notification with the conducting body."))


OFFICIAL = {
    "nta_jee": "https://nta.ac.in/Download/Notice/Notice_20260120102259.pdf",
    "jeeadv_p1": "https://jeeadv.ac.in/documents/p1_english.pdf",
    "jeeadv_brochure": "https://jeeadv.ac.in/documents/IBEnglish_2026_1.pdf",
    "jeeadv_archive": "https://jeeadv.ac.in/archive.html",
    "neet_info": "https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf",
    "neet_clarification": "https://nta.ac.in/Download/Notice/Notice_20250125132355.pdf",
    "neet_archive": "https://neet.nta.nic.in/archive/",
    "cuet_info": "https://cdnbbsr.s3waas.gov.in/s3d1a21da7bca4abff8b0b61b87597de73/uploads/2026/01/202601031633478370.pdf",
    "cuet_archive": "https://cuet.nta.nic.in/document-category/2025-archive/",
    "nda_notif": "https://www.upsc.gov.in/sites/default/files/Notif-NDA-II-2026-Engl-200526.pdf",
    "nda_papers": "https://www.upsc.gov.in/exam-documents/question-papers/",
    "ncert": "https://ncert.nic.in/textbook.php",
    "epathshala": "https://epathshala.nic.in/",
    "openstax": "https://openstax.org/subjects/science",
    "cbse_sqp": "https://cbseacademic.nic.in/sqp_archive.html",
    "cbse_papers": "https://www.cbse.gov.in/cbsenew/question-paper.html",
    "hbcse": "https://olympiads.hbcse.tifr.res.in/past-papers-sample-questions/",
}

APP_FILES = [
    "src/lib/content.ts — exam list, pattern cards, official-source labels",
    "src/lib/planner.ts — pace rules, day blocks, instruction handling",
    "src/lib/syllabus.ts — chapter lists used for the revision map",
    "src/lib/weightage.ts — priority signals, study-time signals, reasons",
]


def decorate(canvas, doc, short):
    canvas.saveState()
    canvas.setStrokeColor(GRID)
    canvas.setLineWidth(0.5)
    canvas.line(18 * mm, 16 * mm, 192 * mm, 16 * mm)
    canvas.setFont(FONT_REG, 7.4)
    canvas.setFillColor(MUTED)
    canvas.drawString(18 * mm, 11 * mm, "PADHLE BHAI  ·  FREE STUDY PACK")
    canvas.drawCentredString(105 * mm, 11 * mm, short)
    canvas.drawRightString(192 * mm, 11 * mm, "Page %d" % doc.page)
    canvas.setFont(FONT_REG, 7)
    canvas.drawRightString(192 * mm, 282 * mm, "Free · student-first · verify with official sources")
    canvas.restoreState()


def build_planner():
    story = cover(
        "Planner Guide",
        "A calm weekly system built from the PADHLE BHAI planner rules",
        [
            ("Who it is for", "Students in Class 10–12 and entrance-prep learners under 18"),
            ("Covers", "JEE Main, JEE Advanced, NEET UG, CUET UG, NDA, CBSE and more"),
            ("Reading time", "About 12 minutes"),
            ("Important", "Dates in the app are indicative; always check the official notification"),
        ],
    )
    callout(story, "The idea", "Small, repeatable blocks beat heroic one-day plans. A missed day is information for the next plan, not a verdict on you. Recovery days are part of the system.")
    section(story, "1. What the app actually uses to build a plan", "The planner combines your profile, your setup and your syllabus tracker. Nothing is ranked against other students.")
    story.append(bullet("Chapters come from src/lib/syllabus.ts for your selected exam."))
    story.append(bullet("Priority comes from src/lib/weightage.ts: Must do at signal 8+, High at 6+, Medium at 4+, Low below that."))
    story.append(bullet("avgMinutes is a planning estimate, not a target you have to hit exactly."))
    story.append(bullet("The roadmap keeps at most 8 chapters near an exam, 12 within 45 days, otherwise 14."))
    story.append(bullet("Subject rotation starts with your weak subjects, then the middle set, then strong subjects — so strong topics stay warm without taking over."))
    story.append(bullet("Syllabus statuses are not_started, learning, revised and confident; each status changes which chapters appear first."))
    story.append(Spacer(1, 6))
    section(story, "2. Choose your pace, not your mood", "Pace is chosen by the days left and the level you set. Use this table to understand what kind of week the app will give you.")
    story.append(rows_table(
        ["Pace", "When it is chosen", "What a study day looks like"],
        [
            ("Foundation", "Just starting / beginner / from zero", "5-minute recall, lecture, PYQ-style sprint, one-page note"),
            ("Build", "Default when some chapters are done", "5-minute recall, concept block, PYQ-style practice, revise, note"),
            ("Sprint", "45 days or fewer by indicative dates", "Recall, concept refresh, 6 PYQ-style questions, revise another chapter"),
            ("Revision", "Revision mode selected", "Recall, revise, 5 PYQ-style questions, fix one error"),
            ("Mock", "Mock-test mode selected", "Recall, timed mock, mock review with 3 fixes, close the loop"),
            ("Crash", "14 days or fewer by indicative dates", "Recall, PYQ-style drill, short revision, 10-question mini mock"),
        ],
        [26 * mm, 52 * mm, 96 * mm],
    ))
    story.append(Spacer(1, 5))
    story.append(para("Difficulty labels in the app are calibrated for practice; NTA, UPSC and other bodies do not publish a fixed easy / medium / hard ratio. Treat the labels as a work-order, not a promise about the real paper."))
    story.append(PageBreak())
    section(story, "3. Shape of a week", "The planner builds Monday to Sunday. Days beyond your chosen daysPerWeek become a recovery day with no guilt.")
    story.append(rows_table(
        ["Day", "Default shape", "Useful tweak"],
        [
            ("Mon", "Recall → concept → PYQ-style practice → revise", "Add a weak subject in the instruction box"),
            ("Tue", "Recall → concept → PYQ-style practice → note", "Mock day when 14 days or fewer remain"),
            ("Wed", "Recall → concept → PYQ-style practice → revise", "Ask for a lighter Wednesday"),
            ("Thu", "Recall → concept → PYQ-style practice → note", "Mock day when 14 days or fewer remain"),
            ("Fri", "Recall → concept → PYQ-style practice → revise", "Mock day when 45 days or fewer remain"),
            ("Sat", "Recall → concept → PYQ-style practice → note", "Ask for a mock on Saturday"),
            ("Sun", "Recall → concept → PYQ-style practice → revise", "Keep it short; leave room to rest"),
        ],
        [18 * mm, 92 * mm, 64 * mm],
    ))
    story.append(Spacer(1, 6))
    sub(story, "How the minutes are adjusted")
    story.append(bullet("A lighter week request scales blocks to 75%; a heavier request scales to 115%."))
    story.append(bullet("A named light day scales to 60% of the normal day."))
    story.append(bullet("Any day is floored at 25 minutes and blocks are scaled together so the day still fits."))
    story.append(bullet("Mock days get extra review time: review three fixes, not three new chapters."))
    story.append(Spacer(1, 6))
    section(story, "4. Today's 3", "The app's core loop is deliberately small. If you only have 25 minutes, do these three things.")
    story.append(rows_table(
        ["Block", "What you do", "Why it matters"],
        [
            ("One mistake to fix", "Take one wrong answer from the Mistake Bank and write the correct step", "Fixes the error instead of re-reading everything"),
            ("One drill to run", "Five rapid questions from one chapter", "Builds recall speed without a long sitting"),
            ("One card to recall", "Say one formula or definition aloud from memory", "Stops a covered chapter from fading"),
        ],
        [34 * mm, 82 * mm, 58 * mm],
    ))
    story.append(Spacer(1, 5))
    callout(story, "Mistake Bank loop", "A wrong answer goes into the bank. It comes back until you get it right twice. Write the reason for the mistake in one line — the reason is what you are actually revising.")
    section(story, "5. Instructions you can type into the planner")
    story.append(bullet("“Make Friday lighter.”"))
    story.append(bullet("“Add a mock on Saturday.”"))
    story.append(bullet("“Extra Physics practice this week.”"))
    story.append(bullet("“Just starting, keep lectures short.”"))
    story.append(bullet("“Revision mode, no new chapters.”"))
    story.append(Spacer(1, 4))
    story.append(para("Each instruction is parsed locally by the planner. It changes block order and time; it never adds a punishment or a public comparison."))
    story.append(PageBreak())
    section(story, "6. A one-page weekly template you can copy")
    story.append(rows_table(
        ["When", "Write this", "Done when"],
        [
            ("Start of week", "My three priority chapters are…", "I can name them without opening the app"),
            ("Each study block", "Today's one mistake is…", "I wrote the correct step in my own words"),
            ("After a mock", "My three fixes are…", "Each fix has one named topic"),
            ("End of week", "One chapter I can now explain is…", "I can teach it in two minutes"),
            ("Recovery day", "Nothing. Rest is allowed.", "I return the next day without catching up"),
        ],
        [34 * mm, 74 * mm, 66 * mm],
    ))
    story.append(Spacer(1, 6))
    section(story, "7. Quick revision map by subject", "These are chapter groups from the app's syllabus data, not official question counts. Use them to organise notes.")
    story.append(rows_table(
        ["Subject", "Chapter groups to rotate"],
        [
            ("Physics", "Mechanics · Thermodynamics · Oscillations and Waves · Electricity and Magnetism · Optics · Modern Physics · Experimental Skills"),
            ("Chemistry", "Basic Concepts and Atomic Structure · Bonding and Periodicity · Thermodynamics and Equilibrium · Electrochemistry and Kinetics · Inorganic blocks · Organic chemistry · Biomolecules and Polymers"),
            ("Mathematics", "Algebra · Complex Numbers and Quadratic Equations · Coordinate Geometry · Calculus · Vectors and 3D Geometry · Probability and Statistics · Mathematical Reasoning"),
            ("Biology", "Cell and Biomolecules · Plant Physiology · Human Physiology · Genetics and Evolution · Reproduction · Ecology and Diversity · Biotechnology"),
            ("General", "English · Quantitative Aptitude · Logical Reasoning · General Knowledge and Current Events"),
        ],
        [30 * mm, 144 * mm],
    ))
    story.append(Spacer(1, 6))
    callout(story, "Keep it positive", "No streak guilt, no public leaderboards, no fake countdown timers. The countdown is a real date from the app data, used only to choose a sensible pace.")
    sources_block(
        story,
        APP_FILES,
        [
            ("NTA JEE Main information notice", OFFICIAL["nta_jee"]),
            ("JEE Advanced brochure", OFFICIAL["jeeadv_brochure"]),
            ("NTA NEET information", OFFICIAL["neet_info"]),
            ("NTA CUET UG information", OFFICIAL["cuet_info"]),
            ("UPSC NDA-II notification", OFFICIAL["nda_notif"]),
            ("CBSE sample-paper archive", OFFICIAL["cbse_sqp"]),
        ],
        "The planner logic is transcribed from the app's TypeScript files. Official links are included so you can verify dates and patterns yourself.",
    )
    return story


PATTERNS = [
    {
        "name": "JEE Main",
        "confidence": "official-partial",
        "headline": "Paper 1 PCM: 90 questions in 3 hours · Paper 2 is separate",
        "rows": [("Papers", "2 (Paper 1 PCM; Paper 2 is separate)"), ("Duration", "3 hours per paper"), ("PCM paper", "90 questions · Physics 30, Chemistry 30, Mathematics 30"), ("Marking", "+4 correct · −1 wrong · 0 skipped"), ("Difficulty mix", "Calibrated 25 easy / 50 medium / 25 hard; NTA publishes no fixed ratio")],
        "note": "Mock and Paper Mode simulate Paper 1 PCM. Paper 2 for B.Arch / B.Planning has a different section mix.",
        "basis": "Calibrated simulation mix; official notice confirms the headline pattern.",
        "links": [("NTA JEE Main 2026 information notice", OFFICIAL["nta_jee"]), ("Official NTA question-paper desk", "https://jeemain.nta.nic.in/question-papers-2025/")],
    },
    {
        "name": "JEE Advanced",
        "confidence": "official",
        "headline": "Two 3-hour papers · 16 questions each · four question types",
        "rows": [("Papers", "2"), ("Duration", "3 hours per paper"), ("Each paper", "16 questions"), ("Question types", "Single correct 4 · Multi correct 4 · Numerical 4 · Matching 4"), ("Marking", "Official mixed scheme; app simulation uses +4 / −1")],
        "note": "The bank is single-correct MCQ only. Multi-correct, numerical and matching formats are practised as MCQs and scored with the stated simulation scheme.",
        "basis": "Calibrated simulation mix; the official paper does not label questions easy / medium / hard.",
        "links": [("JEE Advanced 2026 Paper 1", OFFICIAL["jeeadv_p1"]), ("JEE Advanced 2026 brochure", OFFICIAL["jeeadv_brochure"]), ("Official past-paper archive", OFFICIAL["jeeadv_archive"])],
    },
    {
        "name": "NEET UG",
        "confidence": "official",
        "headline": "One paper: 180 compulsory questions in 180 minutes",
        "rows": [("Papers", "1"), ("Duration", "3 hours"), ("Questions", "180 · Physics 45, Chemistry 45, Biology 90"), ("Marking", "+4 correct · −1 wrong · 0 skipped"), ("Difficulty mix", "Calibrated 30 easy / 50 medium / 20 hard; NTA publishes no fixed ratio")],
        "note": "Single-correct MCQ paper; the app question bank mirrors that format. Botany and Zoology are combined under Biology.",
        "basis": "Calibrated simulation mix; the official notice confirms the paper shape.",
        "links": [("NTA NEET 2026 information", OFFICIAL["neet_info"]), ("NTA NEET format clarification", OFFICIAL["neet_clarification"]), ("Official NEET archive", OFFICIAL["neet_archive"])],
    },
    {
        "name": "CUET UG",
        "confidence": "official",
        "headline": "50 questions per paper · 60 minutes · choose up to five subjects",
        "rows": [("Papers", "One paper at a time in the app"), ("Duration", "60 minutes per paper"), ("Questions", "50 per paper, all compulsory"), ("Marking", "+5 correct · −1 wrong · 0 skipped"), ("Difficulty mix", "Calibrated 35 easy / 45 medium / 20 hard")],
        "note": "CUET is a multi-paper exam. The app runs one 50-question paper at a time; add papers from the official bulletin when planning.",
        "basis": "Calibrated simulation mix; NTA does not publish a fixed difficulty ratio.",
        "links": [("NTA CUET UG 2026 information", OFFICIAL["cuet_info"]), ("Official CUET archive", OFFICIAL["cuet_archive"])],
    },
    {
        "name": "NDA",
        "confidence": "official-partial",
        "headline": "Mathematics and General Ability papers · 2.5 hours each",
        "rows": [("Papers", "2 · Mathematics and General Ability Test"), ("Duration", "2.5 hours per paper"), ("Marks", "Mathematics 300 · General Ability 600"), ("Marking", "Negative marking applies; app simulation uses +1 / −1/3"), ("Difficulty mix", "Calibrated 40 easy / 45 medium / 15 hard")],
        "note": "The official excerpt confirms objective papers, durations and marks. Historical question counts are used only for simulation sizing; confirm exact counts in the notification.",
        "basis": "Calibrated simulation mix; UPSC does not publish a fixed difficulty ratio.",
        "links": [("UPSC NDA-II 2026 notification", OFFICIAL["nda_notif"]), ("Official UPSC question-paper archive", OFFICIAL["nda_papers"])],
    },
]


def build_patterns():
    story = cover(
        "Exam Pattern Cards",
        "JEE Main · JEE Advanced · NEET UG · CUET UG · NDA",
        [
            ("Basis", "src/lib/content.ts · examPatterns"),
            ("Confidence labels", "official / official-partial / calibrated, exactly as shown in the app"),
            ("Use it for", "Understanding paper shape, marking and what the app simulates"),
            ("Always verify", "Latest notification from the conducting body"),
        ],
    )
    callout(story, "How to read these cards", "“Official” means the app data cites an official document for the headline pattern. “Official-partial” means some details are confirmed and some are simulation sizing. “Calibrated” values are practice settings, not published exam facts.")
    section(story, "One-page comparison")
    story.append(rows_table(
        ["Exam", "Shape in the app", "Marking used in practice", "Label"],
        [
            ("JEE Main", "2 papers · PCM paper 90Q / 180m", "+4 / −1 / 0", "official-partial"),
            ("JEE Advanced", "2 papers · 16Q / 180m each · 4 types", "+4 / −1 in simulation", "official"),
            ("NEET UG", "1 paper · 180Q / 180m", "+4 / −1 / 0", "official"),
            ("CUET UG", "50Q / 60m per paper, up to 5 papers", "+5 / −1 / 0", "official"),
            ("NDA", "2 papers · 2.5h each · 300 + 600 marks", "+1 / −1/3 in simulation", "official-partial"),
        ],
        [30 * mm, 62 * mm, 48 * mm, 34 * mm],
    ))
    for idx, item in enumerate(PATTERNS):
        story.append(PageBreak())
        story.append(Paragraph(esc(item["name"]), H1))
        story.append(Paragraph(esc(item["headline"]), H2))
        story.append(kv([("Confidence label", item["confidence"])] + item["rows"], first=45 * mm))
        story.append(Spacer(1, 7))
        sub(story, "Format note")
        story.append(para(item["note"]))
        sub(story, "Why the difficulty mix is a simulation")
        story.append(para(item["basis"]))
        sub(story, "Official / free sources")
        for label, url in item["links"]:
            story.append(link_line(label, url))
    story.append(Spacer(1, 8))
    callout(story, "No paid material", "These cards use only official notices, brochures and archives already referenced in the project. No paid eBook, paid PYQ bank or coaching PDF is cited or implied.")
    sources_block(
        story,
        ["src/lib/content.ts — exam list, examPatterns, confidence labels and source links"],
        [
            ("NTA JEE Main notice", OFFICIAL["nta_jee"]),
            ("JEE Advanced Paper 1", OFFICIAL["jeeadv_p1"]),
            ("NTA NEET information", OFFICIAL["neet_info"]),
            ("NTA CUET UG information", OFFICIAL["cuet_info"]),
            ("UPSC NDA-II notification", OFFICIAL["nda_notif"]),
        ],
    )
    return story


PHYSICS = [
    ("Units & Measurements", [
        ("Average velocity", "v_avg = Δx / Δt"),
        ("Dimensional form", "[M^a L^b T^c]; both sides must match"),
        ("Common conversions", "1 Å = 10⁻¹⁰ m · 1 nm = 10⁻⁹ m · 1 u = 1.66 × 10⁻²⁷ kg"),
    ]),
    ("Kinematics", [
        ("Uniform acceleration", "v = u + at · s = ut + ½at² · v² = u² + 2as"),
        ("n-th second", "s_n = u + a(n − ½)"),
        ("Projectile", "T = 2u sinθ / g · H = u² sin²θ / (2g) · R = u² sin2θ / g"),
        ("Circular motion", "a_c = v² / r = ω²r · v = ωr"),
        ("Relative motion", "v_AB = v_A − v_B"),
    ]),
    ("Laws of Motion", [
        ("Newton's second law", "F_net = ma · impulse J = Δp = FΔt"),
        ("Friction", "f_s ≤ μ_s N · f_k = μ_k N"),
        ("Banked road, no friction", "tanθ = v² / (rg)"),
        ("Conical pendulum", "tanθ = v² / (rg) = ω²r / g"),
        ("Pseudo force", "F_pseudo = −ma_frame"),
    ]),
    ("Work, Energy & Power", [
        ("Work", "W = F·s·cosθ"),
        ("Kinetic and potential energy", "K = ½mv² · U = mgh · spring U = ½kx²"),
        ("Power", "P = W / t = F·v"),
        ("Work-energy theorem", "W_net = ΔK"),
        ("Collision, 1D", "e = (v₂ − v₁) / (u₁ − u₂)"),
    ]),
    ("Rotational Motion", [
        ("Moment of inertia", "I = Σmᵢrᵢ² · τ = Iα · L = Iω"),
        ("Rotational kinetic energy", "K_rot = ½Iω² · rolling K = ½mv² + ½Iω²"),
        ("Standard moments", "Rod about centre ML²/12 · disc ½MR² · solid sphere 2/5 MR² · shell 2/3 MR²"),
        ("Torque", "τ = r × F"),
    ]),
    ("Gravitation", [
        ("Newton's law", "F = Gm₁m₂ / r² · g = GM / R²"),
        ("Orbital and escape speed", "v_orb = √(GM / r) · v_esc = √(2GM / R)"),
        ("Kepler's third law", "T² = 4π²r³ / (GM)"),
        ("Potential energy", "U = −GMm / r"),
        ("Variation with altitude / depth", "g(h) ≈ g(1 − 2h/R) · g(d) ≈ g(1 − d/R)"),
    ]),
    ("Solids & Fluids", [
        ("Elasticity", "Y = (F/A) / (ΔL/L) · B = −Δp / (ΔV/V)"),
        ("Hydrostatic pressure", "p = ρgh · buoyant force = ρ_fluid g V_submerged"),
        ("Continuity", "A₁v₁ = A₂v₂"),
        ("Bernoulli", "p + ½ρv² + ρgh = constant along a streamline"),
        ("Viscosity", "Stokes force = 6πηrv · v_terminal = 2r²(ρ_s − ρ_f)g / (9η)"),
    ]),
    ("Thermodynamics & Kinetic Theory", [
        ("First law", "ΔU = Q − W (W by the gas)"),
        ("Ideal gas", "pV = nRT · C_p − C_v = R"),
        ("Isothermal work", "W = nRT ln(V₂ / V₁)"),
        ("Adiabatic process", "pV^γ = constant · W = nRΔT / (1 − γ)"),
        ("Carnot efficiency", "η = 1 − T_c / T_h"),
        ("RMS speed", "v_rms = √(3RT / M) · KE per molecule = 3kT / 2"),
        ("Graham's law", "rate₁ / rate₂ = √(M₂ / M₁)"),
    ]),
    ("Oscillations & Waves", [
        ("SHM", "a = −ω²x · v = ω√(A² − x²) · E = ½kA²"),
        ("Spring and pendulum", "T = 2π√(m/k) · T = 2π√(L/g)"),
        ("Wave equation", "y = a sin(ωt − kx) · v = fλ · k = 2π/λ"),
        ("Strings and pipes", "v = √(T/μ) · closed pipe f₁ = v/(4L) · open pipe f₁ = v/(2L)"),
        ("Beats and Doppler", "beat frequency = |f₁ − f₂| · f′ = f(v ± v_o)/(v ∓ v_s)"),
    ]),
    ("Electrostatics", [
        ("Coulomb's law", "F = (1/4πε₀)·q₁q₂ / r² · k ≈ 9 × 10⁹ N m²/C²"),
        ("Field and potential", "E = F/q · V = W/q · E = −dV/dr · V = kq/r"),
        ("Dipole", "p = qd · τ = p × E"),
        ("Capacitance", "C = Q/V · parallel plate C = ε₀A/d"),
        ("Combinations and energy", "Series 1/C = Σ1/Cᵢ · parallel C = ΣCᵢ · U = ½CV²"),
    ]),
    ("Current Electricity", [
        ("Basic relations", "I = Q/t · V = IR · R = ρL/A · σ = 1/ρ"),
        ("Combinations", "Series R = ΣRᵢ · parallel 1/R = Σ1/Rᵢ"),
        ("Cell", "ε = V + Ir"),
        ("Power and heating", "P = VI = I²R = V²/R · H = I²Rt"),
        ("RC transient", "τ = RC · charging q = CV(1 − e^(−t/RC))"),
    ]),
    ("Magnetism & Induction", [
        ("Force on charge / wire", "F = qvB sinθ · F = BIℓ sinθ"),
        ("Circular path", "r = mv/(qB) · ω = qB/m"),
        ("Biot–Savart and Ampere", "dB = μ₀ I dl sinθ / (4πr²) · ∮B·dl = μ₀I_enc"),
        ("Solenoid", "B = μ₀nI"),
        ("Induction", "Φ = BA cosθ · ε = −dΦ/dt · motional ε = Blv"),
        ("Inductance", "ε = −L dI/dt · τ_L = L/R"),
    ]),
    ("Alternating Current & EM Waves", [
        ("RMS values", "V_rms = V₀/√2 · I_rms = I₀/√2"),
        ("Reactance and impedance", "X_L = ωL · X_C = 1/(ωC) · Z = √(R² + (X_L − X_C)²)"),
        ("Power factor", "cosφ = R/Z · P_avg = V_rms I_rms cosφ"),
        ("Resonance", "ω₀ = 1/√(LC)"),
        ("EM waves", "c = 1/√(μ₀ε₀) · E/B = c · v = c/n"),
    ]),
    ("Optics & Modern Physics", [
        ("Refraction", "n₁ sin i = n₂ sin r · sin C = n₂/n₁"),
        ("Lens and mirror", "1/f = 1/v + 1/u · P = 1/f (f in m) · mirror f = R/2"),
        ("Young's double slit", "fringe width Δy = λD/d · maxima d sinθ = mλ"),
        ("Diffraction", "single-slit minima a sinθ = mλ"),
        ("Photoelectric effect", "hν = φ + K_max · K_max = eV₀"),
        ("de Broglie and Bohr", "λ = h/p · r_n = a₀n²/Z · E_n = −13.6 Z²/n² eV"),
        ("Radioactivity", "N = N₀(1/2)^(t/T½) · activity A = λN"),
        ("Semiconductors", "n_e n_h = n_i² · diode I = I₀(e^(V/ηV_T) − 1) · V_T ≈ 26 mV at 300 K"),
    ]),
    ("Experimental Skills", [
        ("Vernier calipers", "least count = 1 MSD − 1 VSD"),
        ("Screw gauge", "least count = pitch / number of divisions"),
        ("Meter bridge", "X / R = l₁ / l₂"),
        ("Potentiometer", "potential gradient = V / L"),
    ]),
]


def build_physics():
    story = cover(
        "Physics Formula Sheet",
        "Class 11–12 · JEE Main / Advanced · NEET UG · CUET · State CETs",
        [
            ("Chapters covered", "27 chapter groups from src/lib/syllabus.ts"),
            ("How to use", "Recall first, then check the sheet; write one worked example per row"),
            ("Notation", "Plain-text notation; θ = angle, Δ = change, ρ = density, ω = angular speed"),
            ("Source basis", "Public NCERT-level syllabus and standard textbook identities"),
        ],
    )
    callout(story, "Before you start", "A formula is a compressed idea, not a substitute for the derivation. If a row feels unfamiliar, derive it once and then return to recall practice.")
    for idx, (chapter, rows) in enumerate(PHYSICS):
        if idx and idx % 4 == 0:
            story.append(PageBreak())
        story.append(Paragraph(esc(chapter), H2))
        story.append(formulas(rows, first=48 * mm))
        story.append(Spacer(1, 5))
    sources_block(
        story,
        ["src/lib/syllabus.ts — Physics chapter list", "src/lib/weightage.ts — chapter priority signals", "src/lib/content.ts — exam-wide subject patterns"],
        [
            ("NCERT textbook desk", OFFICIAL["ncert"]),
            ("ePathshala (NCERT free e-books)", OFFICIAL["epathshala"]),
            ("OpenStax Science books", OFFICIAL["openstax"]),
        ],
        "Formulas are standard school-level results written in-house. No copyrighted question bank or paid PDF was copied.",
    )
    return story


MATHS = [
    ("Sets, Relations & Functions", [
        ("Inclusion–exclusion", "n(A ∪ B) = n(A) + n(B) − n(A ∩ B)"),
        ("Complement", "n(A′) = n(U) − n(A)"),
        ("Function", "f: A → B assigns exactly one output to each input in A"),
    ]),
    ("Complex Numbers & Quadratic Equations", [
        ("Modulus and conjugate", "z = a + ib · |z| = √(a² + b²) · z·z̄ = |z|²"),
        ("De Moivre", "(cosθ + i sinθ)^n = cos nθ + i sin nθ"),
        ("Cube roots of unity", "ω³ = 1 · 1 + ω + ω² = 0"),
        ("Quadratic formula", "x = (−b ± √(b² − 4ac)) / (2a)"),
        ("Roots", "sum = −b/a · product = c/a · D = b² − 4ac"),
    ]),
    ("Matrices & Determinants", [
        ("2 × 2 determinant", "|A| = ad − bc"),
        ("Inverse", "A⁻¹ = adj(A) / |A|, when |A| ≠ 0"),
        ("Identity property", "A·adj(A) = |A| I"),
        ("Transpose", "(AB)ᵀ = BᵀAᵀ"),
    ]),
    ("Permutations, Combinations & Binomial", [
        ("Permutation", "nPr = n! / (n − r)!"),
        ("Combination", "nCr = n! / (r!(n − r)!) · nCr = nC(n − r)"),
        ("Pascal identity", "nCr + nC(r − 1) = (n + 1)Cr"),
        ("Binomial expansion", "(a + b)^n = Σ(nCr · a^(n−r) · b^r)"),
        ("General term", "T_(r+1) = nCr · a^(n−r) · b^r"),
    ]),
    ("Sequences & Series", [
        ("Arithmetic progression", "a_n = a + (n − 1)d · S_n = (n/2)[2a + (n − 1)d]"),
        ("Geometric progression", "a_n = ar^(n−1) · S_n = a(r^n − 1)/(r − 1)"),
        ("Infinite GP", "S∞ = a/(1 − r), for |r| < 1"),
        ("Standard sums", "Σn = n(n+1)/2 · Σn² = n(n+1)(2n+1)/6 · Σn³ = [n(n+1)/2]²"),
    ]),
    ("Trigonometry & Inverse Trigonometry", [
        ("Pythagorean identities", "sin²x + cos²x = 1 · 1 + tan²x = sec²x · 1 + cot²x = cosec²x"),
        ("Double angle", "sin2x = 2 sinx cosx · cos2x = cos²x − sin²x = 2cos²x − 1 = 1 − 2sin²x"),
        ("Triple angle", "sin3x = 3sinx − 4sin³x · cos3x = 4cos³x − 3cosx"),
        ("General solutions", "sinx = 0 → x = nπ · cosx = 0 → x = (2n+1)π/2"),
        ("Inverse identities", "sin⁻¹x + cos⁻¹x = π/2 · tan⁻¹x + cot⁻¹x = π/2"),
        ("Addition", "tan⁻¹x + tan⁻¹y = tan⁻¹((x + y)/(1 − xy)), xy < 1"),
    ]),
    ("Straight Lines & Conic Sections", [
        ("Slope", "m = (y₂ − y₁)/(x₂ − x₁) · line y = mx + c"),
        ("Distance from a point", "d = |ax₁ + by₁ + c| / √(a² + b²)"),
        ("Angle between lines", "tanθ = |(m₁ − m₂)/(1 + m₁m₂)|"),
        ("Circle", "(x − h)² + (y − k)² = r²"),
        ("Parabola / ellipse / hyperbola", "y² = 4ax · x²/a² + y²/b² = 1 · x²/a² − y²/b² = 1"),
        ("Eccentricity", "e = c/a"),
    ]),
    ("Three Dimensional Geometry & Vectors", [
        ("Distance in 3D", "d = √((x₂−x₁)² + (y₂−y₁)² + (z₂−z₁)²)"),
        ("Plane", "ax + by + cz + d = 0 · distance = |ax₁+by₁+cz₁+d| / √(a²+b²+c²)"),
        ("Dot product", "a·b = |a||b|cosθ · projection of a on b = (a·b)/|b|"),
        ("Cross product", "|a × b| = |a||b|sinθ · area of parallelogram = |a × b|"),
        ("Scalar triple product", "a·(b × c) = volume of parallelepiped"),
    ]),
    ("Limits, Derivatives & Applications", [
        ("Standard limits", "lim(x→0) sinx/x = 1 · lim(x→0) (1+x)^(1/x) = e"),
        ("Power rule", "d(x^n)/dx = n x^(n−1)"),
        ("Product and quotient", "(uv)′ = u′v + uv′ · (u/v)′ = (u′v − uv′)/v²"),
        ("Chain rule", "d f(g(x))/dx = f′(g(x))·g′(x)"),
        ("Common derivatives", "d(sinx)=cosx · d(cosx)=−sinx · d(e^x)=e^x · d(lnx)=1/x"),
        ("Extrema", "f′(x) = 0; f″(x) > 0 gives a local minimum, f″(x) < 0 a local maximum"),
    ]),
    ("Integrals & Differential Equations", [
        ("Basic integrals", "∫x^n dx = x^(n+1)/(n+1) · ∫(1/x)dx = ln|x| · ∫e^x dx = e^x"),
        ("Trigonometric integrals", "∫sinx dx = −cosx · ∫cosx dx = sinx"),
        ("Integration by parts", "∫u dv = uv − ∫v du"),
        ("Definite integral", "∫ₐ^b f(x)dx = F(b) − F(a)"),
        ("Symmetry", "∫₀^a f(x)dx = ∫₀^a f(a−x)dx"),
        ("Separable ODE", "dy/dx = f(x)g(y) → ∫dy/g(y) = ∫f(x)dx"),
        ("Linear ODE", "dy/dx + Py = Q · integrating factor = e^(∫P dx)"),
    ]),
    ("Probability, Statistics & Reasoning", [
        ("Addition rule", "P(A ∪ B) = P(A) + P(B) − P(A ∩ B)"),
        ("Conditional probability", "P(A|B) = P(A ∩ B)/P(B)"),
        ("Bayes' theorem", "P(A|B) = P(B|A)P(A) / P(B)"),
        ("Binomial trials", "P(X = r) = nCr p^r q^(n−r), q = 1 − p · mean np · variance npq"),
        ("Variance", "σ² = Σ(x − x̄)² / n · standard deviation = √σ²"),
        ("Implication", "p → q is equivalent to (not p) or q; contrapositive is (not q) → (not p)"),
    ]),
]


def build_maths():
    story = cover(
        "Mathematics Formula Sheet",
        "JEE Main / Advanced · NDA · CUET · Class 11–12",
        [
            ("Chapters covered", "21 chapter groups from src/lib/syllabus.ts"),
            ("How to use", "Cover the sheet and reproduce the identity; then check one example"),
            ("Notation", "Σ = sum · nCr = combination · ∫ = integral · e ≈ 2.718"),
            ("Source basis", "Public NCERT-level syllabus and standard textbook identities"),
        ],
    )
    callout(story, "Accuracy habit", "Write the condition beside each formula: |r| < 1 for an infinite GP, |A| ≠ 0 for an inverse, and so on. Half of exam accuracy is knowing when a formula applies.")
    for idx, (chapter, rows) in enumerate(MATHS):
        if idx and idx % 3 == 0:
            story.append(PageBreak())
        story.append(Paragraph(esc(chapter), H2))
        story.append(formulas(rows, first=50 * mm))
        story.append(Spacer(1, 5))
    sources_block(
        story,
        ["src/lib/syllabus.ts — Mathematics chapter list", "src/lib/weightage.ts — chapter priority signals", "src/lib/content.ts — exam-wide subject patterns"],
        [
            ("NCERT textbook desk", OFFICIAL["ncert"]),
            ("ePathshala (NCERT free e-books)", OFFICIAL["epathshala"]),
            ("OpenStax Science books", OFFICIAL["openstax"]),
        ],
        "Identities are standard school-level results written in-house. No copyrighted question bank or paid PDF was copied.",
    )
    return story


CHEMISTRY = [
    ("Some Basic Concepts", [
        ("Mole concept", "n = m/M = N/N_A · N_A ≈ 6.022 × 10²³"),
        ("Concentration", "Molarity M = n / V(L) · molality m = n / mass of solvent (kg)"),
        ("Mole fraction", "χ_A = n_A / Σn"),
        ("Parts per million", "ppm = mass of solute / mass of solution × 10⁶"),
    ]),
    ("Atomic Structure", [
        ("Photon energy", "E = hν = hc/λ · ν̃ = 1/λ"),
        ("Hydrogen-like levels", "E_n = −13.6 Z²/n² eV · r_n = a₀ n²/Z"),
        ("Rydberg relation", "ν̃ = R Z²(1/n₁² − 1/n₂²)"),
        ("de Broglie", "λ = h/(mv)"),
        ("Uncertainty", "Δx·Δp ≥ h/(4π)"),
    ]),
    ("Chemical Bonding & Periodicity", [
        ("Bond order", "bond order = (N_bonding − N_antibonding)/2"),
        ("Dipole moment", "μ = q × d"),
        ("Hybridisation", "sp linear 180° · sp² trigonal 120° · sp³ tetrahedral 109.5°"),
        ("Formal charge", "valence e⁻ − nonbonding e⁻ − ½ bonding e⁻"),
        ("Periodic trends", "Atomic radius decreases across a period; ionisation energy and electronegativity generally increase"),
    ]),
    ("States of Matter & Thermodynamics", [
        ("Ideal gas", "pV = nRT"),
        ("van der Waals", "(p + a n²/V²)(V − nb) = nRT"),
        ("Compressibility factor", "Z = pV/(nRT)"),
        ("Graham's law", "rate₁/rate₂ = √(M₂/M₁)"),
        ("Heat and work", "q_p = ΔH · q_v = ΔU · ΔH = ΔU + Δn_g RT"),
        ("Gibbs energy", "ΔG = ΔH − TΔS · ΔG° = −RT ln K"),
        ("Hess's law", "Enthalpy change depends only on initial and final states"),
    ]),
    ("Equilibrium & Ionic Equilibrium", [
        ("Equilibrium constant", "K_c = [C]^c[D]^d / ([A]^a[B]^b)"),
        ("Relation", "K_p = K_c (RT)^Δn"),
        ("Water and pH", "K_w = [H⁺][OH⁻] = 10⁻¹⁴ at 25 °C · pH = −log[H⁺] · pH + pOH = 14"),
        ("Conjugate pair", "K_a × K_b = K_w"),
        ("Acid buffer", "pH = pK_a + log([A⁻]/[HA])"),
        ("Ostwald dilution", "K_a ≈ Cα² for a weak acid with small α"),
    ]),
    ("Redox, Electrochemistry & Kinetics", [
        ("Cell potential", "E°_cell = E°_cathode − E°_anode"),
        ("Nernst equation", "E = E° − (0.0591/n) log Q at 298 K"),
        ("Faraday's law", "m = (M/nF)·I·t"),
        ("Molar conductivity", "Λ_m = κ × 1000 / c, with c in mol L⁻¹"),
        ("Rate law", "rate = k[A]^m[B]^n; m + n is the overall order"),
        ("Half-life", "first order t½ = 0.693/k · zero order t½ = a/(2k)"),
        ("Arrhenius", "k = A e^(−Ea/RT) · ln(k₂/k₁) = (Ea/R)(1/T₁ − 1/T₂)"),
    ]),
    ("Solutions & Surface Chemistry", [
        ("Raoult's law", "p_A = χ_A p°_A · relative lowering = χ_solute"),
        ("Colligative effects", "ΔT_b = K_b m · ΔT_f = K_f m · π = CRT"),
        ("van't Hoff factor", "i = observed / normal colligative effect"),
        ("Freundlich adsorption", "x/m = k p^(1/n)"),
        ("Langmuir adsorption", "θ = bp/(1 + bp)"),
        ("Micelles", "Form above the critical micelle concentration (CMC)"),
    ]),
    ("Inorganic Blocks", [
        ("Metallurgy sequence", "ore → concentration → reduction → refining"),
        ("p-Block trend", "Group 13–18 properties change with atomic size, ionisation energy and electronegativity"),
        ("d & f block", "Transition elements show variable oxidation states; lanthanide contraction reduces atomic radii steadily"),
        ("Coordination number", "Number of donor atoms directly bonded to the central atom"),
        ("Crystal-field splitting", "In an octahedral field, t₂g orbitals lie below e_g orbitals"),
    ]),
    ("Organic Chemistry", [
        ("Hydrocarbon formulae", "alkane C_nH_(2n+2) · alkene C_nH_(2n) · alkyne C_nH_(2n−2)"),
        ("Markovnikov rule", "In unsymmetrical alkene addition, H goes to the carbon with more hydrogens; HBr + peroxide is the exception"),
        ("Aromaticity", "Planar, conjugated ring with (4n + 2) π electrons"),
        ("SN1 / SN2", "SN1 rate = k[substrate]; SN2 rate = k[substrate][nucleophile]"),
        ("Elimination", "Zaitsev product is the more substituted alkene"),
        ("Grignard reagent", "R − MgX; forms C–C bonds with carbonyl compounds"),
        ("Oxidation", "1° alcohol → aldehyde → acid · 2° alcohol → ketone · 3° alcohol resists mild oxidation"),
        ("Carbonyl reactions", "Nucleophilic addition; aldol with α-H; Cannizzaro without α-H"),
        ("Carboxylic acids", "RCOOH · carboxylate resonance makes the acid more acidic than alcohols"),
        ("Amines", "Basicity depends on solvation, inductive effects and steric access; diazotisation gives azo dyes"),
    ]),
    ("Biomolecules & Polymers", [
        ("Carbohydrates", "glucose C₆H₁₂O₆ · sucrose C₁₂H₂₂O₁₁"),
        ("Nucleic acids", "A pairs with T (2 H bonds); G pairs with C (3 H bonds) in DNA"),
        ("Addition polymers", "ethene → polythene; monomers add without losing a small molecule"),
        ("Condensation polymers", "nylon-6,6 and PET form with elimination of a small molecule"),
    ]),
]


def build_chemistry():
    story = cover(
        "Chemistry Formula Sheet",
        "Class 11–12 · JEE Main / Advanced · NEET UG · CUET · State CETs",
        [
            ("Chapters covered", "27 chapter groups from src/lib/syllabus.ts"),
            ("How to use", "Pair every formula with one unit and one condition"),
            ("Notation", "χ = mole fraction · K = equilibrium constant · α = degree of dissociation"),
            ("Source basis", "Public NCERT-level syllabus and standard textbook identities"),
        ],
    )
    callout(story, "Units first", "Most chemistry mark loss is unit or condition loss. Write the unit beside molarity, molality, K and E°, and note the temperature when you use pH or K_w.")
    for idx, (chapter, rows) in enumerate(CHEMISTRY):
        if idx and idx % 3 == 0:
            story.append(PageBreak())
        story.append(Paragraph(esc(chapter), H2))
        story.append(formulas(rows, first=50 * mm))
        story.append(Spacer(1, 5))
    sources_block(
        story,
        ["src/lib/syllabus.ts — Chemistry chapter list", "src/lib/weightage.ts — chapter priority signals", "src/lib/content.ts — exam-wide subject patterns"],
        [
            ("NCERT textbook desk", OFFICIAL["ncert"]),
            ("ePathshala (NCERT free e-books)", OFFICIAL["epathshala"]),
            ("OpenStax Science books", OFFICIAL["openstax"]),
        ],
        "Relations are standard school-level results written in-house. No copyrighted question bank or paid PDF was copied.",
    )
    return story


BIOLOGY = [
    ("Cell Biology", ["Cell is the basic structural and functional unit; prokaryotes lack a true nucleus", "Fluid-mosaic membrane: phospholipid bilayer with embedded proteins", "Mitochondria make ATP by oxidative phosphorylation; chloroplasts carry out photosynthesis", "Ribosomes: 70S in prokaryotes and organelles, 80S in eukaryotic cytoplasm", "Cell cycle: G1 → S → G2 → M; checkpoints protect the cell", "Mitosis keeps chromosome number; meiosis halves it and creates variation"]),
    ("Biomolecules", ["Carbohydrates, proteins, lipids and nucleic acids are the main biomolecule groups", "Enzymes are mostly proteins and lower activation energy", "ATP is the immediate energy currency of the cell", "DNA stores genetic information; RNA helps express it"]),
    ("Plant Physiology", ["Light reactions occur on thylakoid membranes; the Calvin cycle occurs in the stroma", "C3 plants fix CO₂ first into a 3-carbon compound; C4 and CAM pathways reduce photorespiration", "Transpiration pulls water upward through xylem", "Auxin, gibberellin, cytokinin, ABA and ethylene regulate growth and responses"]),
    ("Human Physiology", ["Digestive enzymes break food into absorbable units; bile emulsifies fats", "Gas exchange occurs in alveoli; haemoglobin carries most oxygen", "Double circulation keeps oxygenated and deoxygenated blood separate", "Hormones are chemical messengers from endocrine glands", "Homeostasis keeps internal conditions within a workable range"]),
    ("Digestion & Absorption", ["Salivary amylase starts starch digestion in the mouth", "Pepsin works in the stomach; trypsin and lipase work in the small intestine", "Villi and microvilli increase absorptive surface area", "The liver and pancreas supply secretions needed for digestion"]),
    ("Respiration", ["External respiration is gas exchange with the environment; internal respiration is gas exchange in tissues", "Oxyhaemoglobin dissociation curve shifts with pH, CO₂ and temperature", "The Bohr effect describes easier oxygen release in active tissues"]),
    ("Body Fluids & Circulation", ["Blood has plasma, red cells, white cells and platelets", "ABO grouping depends on A and B antigens on red cells; O is the universal ABO donor group", "Cardiac cycle: atrial contraction, ventricular contraction, then relaxation", "Arteries carry blood away from the heart; veins return it"]),
    ("Excretion", ["The nephron is the functional unit of the kidney", "Filtration, reabsorption and secretion form urine", "ADH increases water reabsorption; aldosterone increases sodium reabsorption", "Dialysis filters blood when kidneys cannot do so effectively"]),
    ("Neural Control", ["The neuron is the structural unit; dendrite → cell body → axon → synapse", "Action potentials travel by ion movement across the membrane", "Neurotransmitters carry signals across synapses", "Reflex arcs allow fast, automatic responses"]),
    ("Genetics", ["Mendel's laws: dominance, segregation and independent assortment", "Genes are located on chromosomes; linked genes travel together more often", "Mutations are changes in DNA sequence and may be neutral, harmful or beneficial", "Sex-linked traits are carried on sex chromosomes"]),
    ("Evolution", ["Natural selection favours heritable traits that improve survival and reproduction", "Speciation can follow geographic or reproductive isolation", "Homologous structures share ancestry; analogous structures share function", "Hardy–Weinberg equilibrium: p² + 2pq + q² = 1"]),
    ("Human Reproduction", ["Gametes form by meiosis in the testes and ovaries", "The menstrual cycle prepares the uterus for a possible pregnancy", "Fertilisation forms a zygote; implantation follows in the uterine lining", "The placenta supports exchange between parent and developing fetus", "Contraception and health education support informed choices and wellbeing"]),
    ("Reproduction in Plants", ["Flower parts: sepals, petals, stamens and carpels", "Pollination is transfer of pollen; double fertilisation forms zygote and endosperm", "Seeds and fruits develop after fertilisation", "Tissue culture can produce many identical plants"]),
    ("Diversity in Living World", ["Taxonomy orders life: kingdom → phylum → class → order → family → genus → species", "Binomial nomenclature uses genus and species names", "Five-kingdom classification: Monera, Protista, Fungi, Plantae, Animalia", "Biodiversity hotspots hold high species richness and endemism"]),
    ("Ecology", ["An ecosystem includes organisms and their physical environment", "Producers support primary consumers, then higher trophic levels", "Energy transfer between levels is inefficient; roughly 10% passes on", "Carbon, nitrogen and water cycles move matter through ecosystems", "Conservation protects habitats, species and ecological processes"]),
    ("Biotechnology", ["Restriction enzymes cut DNA at specific sequences", "Recombinant DNA combines DNA from different sources", "PCR amplifies a chosen DNA segment", "Vaccines, diagnostics and GM crops are applications of biotechnology", "Ethical review and clear consent matter in every biological application"]),
    ("Molecular Basis of Inheritance", ["DNA is a double helix with antiparallel strands", "Replication is semi-conservative", "Transcription makes RNA from DNA; translation makes protein from mRNA", "The genetic code is triplet, degenerate and nearly universal", "The lac operon is a model for gene regulation"]),
    ("Microbes & Human Welfare", ["Microbes help in fermentation, soil fertility and food production", "Some microbes cause disease; antibiotics target specific bacterial structures", "Wastewater treatment uses microbial communities", "Vaccination and hygiene reduce the spread of infectious disease"]),
]


def build_biology():
    story = cover(
        "Biology Quick Revision",
        "NEET UG · CUET · CBSE Class 11–12 · State CETs",
        [
            ("Chapters covered", "18 chapter groups from src/lib/syllabus.ts"),
            ("Exam shape in app", "NEET UG: Biology 90 of 180 questions"),
            ("Priority signal", "App weightage flags Human Physiology, Genetics, Cell Biology and Molecular Basis first"),
            ("Tone", "Clear textbook language; no shame, no scare tactics"),
        ],
    )
    callout(story, "How to use this pack", "Read one chapter block, close the page, and say five points aloud. Then check what you missed. Repeated recall works better than repeated re-reading.")
    sub(story, "High-priority chapters in the app's calibrated weightage")
    story.append(kv([
        ("Human Physiology", "Signal 9 · longest study estimate (75 min)"),
        ("Genetics", "Signal 9 · 70 min estimate"),
        ("Cell Biology", "Signal 8 · 55 min estimate"),
        ("Molecular Basis of Inheritance", "Signal 8 · 65 min estimate"),
        ("Plant Physiology · Ecology · Human Reproduction", "Signal 7 each"),
    ], first=62 * mm))
    story.append(Spacer(1, 4))
    story.append(para("These are app-calibrated planning signals, not official question counts."))
    for idx, (chapter, points) in enumerate(BIOLOGY):
        if idx and idx % 4 == 0:
            story.append(PageBreak())
        story.append(Paragraph(esc(chapter), H2))
        for point in points:
            story.append(bullet(point))
        story.append(Spacer(1, 4))
    sources_block(
        story,
        ["src/lib/syllabus.ts — Biology chapter list", "src/lib/weightage.ts — priority and time signals", "src/lib/content.ts — NEET UG subject split"],
        [
            ("NCERT textbook desk", OFFICIAL["ncert"]),
            ("ePathshala (NCERT free e-books)", OFFICIAL["epathshala"]),
            ("Official NEET archive", OFFICIAL["neet_archive"]),
        ],
        "Revision points are written in-house from the public school syllabus. For actual papers, use the official archive only.",
    )
    return story


QUESTIONS = [
    ("P1", "Physics · Kinematics", "A car speeds up uniformly from 10 m/s to 20 m/s in 5 s. Its acceleration is", ["1 m/s²", "2 m/s²", "4 m/s²", "5 m/s²"], 1, "a = (v − u)/t = (20 − 10)/5 = 2 m/s²."),
    ("P2", "Physics · Units", "The dimensions of Planck's constant are", ["[M L T⁻¹]", "[M L² T⁻¹]", "[M L² T⁻²]", "[M L⁻¹ T⁻¹]"], 1, "Energy × time = [M L² T⁻²] × [T] = [M L² T⁻¹]."),
    ("P3", "Physics · Work and Energy", "A 2 kg body moves at 3 m/s. Its kinetic energy is", ["6 J", "9 J", "12 J", "18 J"], 1, "K = ½mv² = ½ × 2 × 3² = 9 J."),
    ("P4", "Physics · Oscillations", "For a simple pendulum, the time period depends on", ["bob mass only", "length and g", "amplitude always", "bob material"], 1, "For small oscillations T = 2π√(L/g); mass does not appear."),
    ("P5", "Physics · Electrostatics", "The SI unit of electric field strength is", ["N/C", "N·m", "C/N", "J/C"], 0, "E = F/q, so the unit is newton per coulomb (equivalently V/m)."),
    ("P6", "Physics · Current Electricity", "In a series combination of resistors, the same quantity through every resistor is", ["current", "potential difference", "power", "resistance"], 0, "Series elements carry the same current; voltage divides."),
    ("P7", "Physics · Optics", "A lens has power +2 D. Its focal length is", ["−50 cm", "+50 cm", "+2 cm", "+20 cm"], 1, "P = 1/f with f in metres, so f = 1/2 m = +50 cm."),
    ("P8", "Physics · Modern Physics", "In the photoelectric effect, the maximum kinetic energy of emitted electrons depends on", ["light intensity only", "light frequency", "exposure time", "source distance only"], 1, "hν = φ + K_max; changing intensity changes the number of electrons, not K_max."),
    ("P9", "Physics · Rotation", "Moment of inertia of a solid sphere about a diameter is", ["2/5 MR²", "2/3 MR²", "1/2 MR²", "ML²/12"], 0, "Standard result: I = 2/5 MR² for a solid sphere."),
    ("P10", "Physics · Fluids", "For steady horizontal flow through a narrowing pipe, the static pressure", ["increases", "decreases", "stays the same", "becomes zero"], 1, "Bernoulli's principle: higher speed corresponds to lower static pressure at the same height."),
    ("P11", "Physics · AC", "An ideal transformer has N_s/N_p = 2 and a 220 V primary. The secondary voltage is", ["110 V", "220 V", "440 V", "880 V"], 2, "V_s/V_p = N_s/N_p = 2, so V_s = 440 V."),
    ("P12", "Physics · Nuclei", "A sample has half-life 4 h. The fraction remaining after 12 h is", ["1/3", "1/4", "1/8", "1/16"], 2, "12 h is three half-lives, so fraction = (1/2)³ = 1/8."),
    ("C1", "Chemistry · Mole Concept", "The number of moles in 18 g of water (molar mass 18 g/mol) is", ["0.5 mol", "1 mol", "2 mol", "18 mol"], 1, "n = m/M = 18/18 = 1 mol."),
    ("C2", "Chemistry · Ionic Equilibrium", "The pH of a 10⁻³ M solution of a strong monoprotic acid is", ["3", "11", "7", "1"], 0, "[H⁺] = 10⁻³ M, so pH = −log(10⁻³) = 3."),
    ("C3", "Chemistry · Bonding", "The hybridisation of carbon in methane is", ["sp", "sp²", "sp³", "dsp²"], 2, "Methane has four sigma bonds and a tetrahedral shape: sp³."),
    ("C4", "Chemistry · Redox", "In Zn + Cu²⁺ → Zn²⁺ + Cu, the reducing agent is", ["Zn", "Cu²⁺", "Zn²⁺", "Cu"], 0, "Zn is oxidised, so it reduces Cu²⁺."),
    ("C5", "Chemistry · Solutions", "For a non-volatile solute, Raoult's law says the relative lowering of vapour pressure equals", ["mole fraction of solute", "mole fraction of solvent", "molarity", "molality"], 0, "(p° − p)/p° = χ_solute."),
    ("C6", "Chemistry · Kinetics", "For a first-order reaction, the half-life is", ["a/(2k)", "0.693/k", "2k/a", "k/0.693"], 1, "t½ = ln2/k ≈ 0.693/k, independent of initial concentration."),
    ("C7", "Chemistry · Periodicity", "Which element has the highest first ionisation enthalpy: Li, Na, K or Cs?", ["Li", "Na", "K", "Cs"], 0, "Ionisation enthalpy decreases down Group 1, so Li is highest."),
    ("C8", "Chemistry · Organic", "The functional group of carboxylic acids is", ["−OH", "−CHO", "−COOH", "−NH₂"], 2, "Carboxylic acids contain the −COOH group."),
    ("C9", "Chemistry · Electrochemistry", "Given E°(Cu²⁺/Cu) = +0.34 V and E°(Zn²⁺/Zn) = −0.76 V, the standard cell potential for Zn|Zn²⁺||Cu²⁺|Cu is", ["0.42 V", "1.10 V", "−1.10 V", "0.76 V"], 1, "E°cell = 0.34 − (−0.76) = 1.10 V."),
    ("C10", "Chemistry · Polymers", "Which of these is a condensation polymer?", ["Polythene", "PVC", "Nylon-6,6", "Polystyrene"], 2, "Nylon-6,6 forms by condensation of a diamine and a diacid."),
    ("M1", "Mathematics · Quadratic Equations", "The roots of x² − 5x + 6 = 0 are", ["1 and 6", "2 and 3", "−2 and −3", "3 and −2"], 1, "Sum = 5 and product = 6, so the roots are 2 and 3."),
    ("M2", "Mathematics · Combinations", "The value of 5C2 is", ["5", "10", "20", "60"], 1, "5C2 = 5!/(2!3!) = 10."),
    ("M3", "Mathematics · Trigonometry", "For every angle θ, sin²θ + cos²θ equals", ["0", "1", "2", "tanθ"], 1, "This is the fundamental Pythagorean identity."),
    ("M4", "Mathematics · Derivatives", "If f(x) = x², the derivative at x = 3 is", ["3", "6", "9", "12"], 1, "f′(x) = 2x, so f′(3) = 6."),
    ("M5", "Mathematics · Definite Integrals", "The value of ∫₀¹ 2x dx is", ["0", "1/2", "1", "2"], 2, "∫2x dx = x², so 1² − 0² = 1."),
    ("M6", "Mathematics · Sequences", "In the AP 2, 5, 8, …, the 10th term is", ["27", "29", "30", "32"], 1, "a₁₀ = 2 + 9 × 3 = 29."),
    ("M7", "Mathematics · Geometry", "The distance between (0, 0) and (3, 4) is", ["3", "4", "5", "7"], 2, "d = √(3² + 4²) = 5."),
    ("M8", "Mathematics · Probability", "The probability of at least one head in two fair coin tosses is", ["1/4", "1/2", "3/4", "1"], 2, "Only TT fails, so probability = 1 − 1/4 = 3/4."),
    ("M9", "Mathematics · Matrices", "For A = [[1, 2], [3, 4]], the determinant is", ["−2", "2", "−1", "10"], 0, "|A| = 1×4 − 2×3 = −2."),
    ("M10", "Mathematics · Complex Numbers", "For z = 3 + 4i, the modulus |z| is", ["3", "4", "5", "7"], 2, "|z| = √(3² + 4²) = 5."),
    ("B1", "Biology · Cell Biology", "Which organelle is the main site of ATP production in eukaryotic cells?", ["Ribosome", "Mitochondrion", "Golgi apparatus", "Lysosome"], 1, "Mitochondria carry out oxidative phosphorylation."),
    ("B2", "Biology · Plant Physiology", "In green plants, the Calvin cycle takes place in the", ["thylakoid lumen", "stroma", "cell wall", "mitochondrial matrix"], 1, "Light reactions are on thylakoid membranes; the Calvin cycle is in the stroma."),
    ("B3", "Biology · Neural Control", "The structural and functional unit of the nervous system is the", ["nephron", "neuron", "alveolus", "villus"], 1, "Neurons transmit electrical signals; the nephron is the kidney unit."),
    ("B4", "Biology · Excretion", "The functional unit of the kidney is the", ["neuron", "nephron", "hepocyte", "osteon"], 1, "Each nephron filters blood and forms urine."),
    ("B5", "Biology · Genetics", "DNA replication is described as", ["conservative", "semi-conservative", "dispersive", "random"], 1, "Each new DNA molecule has one old and one new strand."),
    ("B6", "Biology · Human Reproduction", "A human gamete contains", ["23 chromosomes", "46 chromosomes", "92 chromosomes", "44 chromosomes"], 0, "Gametes are haploid: 23 chromosomes in humans."),
    ("B7", "Biology · Circulation", "In the ABO system, the red cells of group O carry", ["A antigen only", "B antigen only", "no A or B antigen", "both A and B antigens"], 2, "Group O red cells lack A and B antigens."),
    ("B8", "Biology · Ecology", "Green plants occupy the", ["first trophic level", "second trophic level", "third trophic level", "decomposer level"], 0, "Producers form the first trophic level."),
    ("B9", "Biology · Biomolecules", "Enzymes speed up reactions by", ["raising activation energy", "lowering activation energy", "changing equilibrium permanently", "adding heat"], 1, "Enzymes lower the activation energy barrier."),
    ("B10", "Biology · Biotechnology", "PCR is used to", ["amplify a DNA segment", "digest proteins", "measure blood pressure", "sequence a whole ecosystem"], 0, "Polymerase Chain Reaction makes many copies of a chosen DNA region."),
]


def question_block(story, subject, code):
    subset = [q for q in QUESTIONS if q[0].startswith(code)]
    story.append(Paragraph(esc(subject), H2))
    for qid, topic, prompt, options, answer_idx, _explanation in subset:
        block = [Paragraph(esc(f"{qid}. {prompt}"), CELL)]
        block.append(Paragraph("&nbsp;&nbsp;" + "<br/>".join(
            f"{chr(65 + i)}) {esc(option)}" for i, option in enumerate(options)
        ), CELL))
        table = Table([[block]], colWidths=[CONTENT_W])
        table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, -1), colors.white),
            ("LINEBELOW", (0, 0), (-1, -1), 0.4, GRID),
            ("VALIGN", (0, 0), (-1, -1), "TOP"),
            ("LEFTPADDING", (0, 0), (-1, -1), 5),
            ("RIGHTPADDING", (0, 0), (-1, -1), 5),
            ("TOPPADDING", (0, 0), (-1, -1), 5),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 5),
        ]))
        story.append(KeepTogether([table, Spacer(1, 3)]))


def build_practice():
    story = cover(
        "PYQ-Style Practice Pack",
        "Original practice questions · Physics, Chemistry, Mathematics, Biology",
        [
            ("Question count", "44 MCQs with a full answer key"),
            ("Label", "PYQ-style practice — not actual previous-year questions"),
            ("Written by", "PADHLE BHAI content desk, in-house"),
            ("For real papers", "Use the official archives listed at the end"),
        ],
    )
    callout(story, "Read this first", "Every question in this pack was written in-house for PADHLE BHAI from public syllabi and past-paper patterns. These are PYQ-style practice questions, not actual previous-year questions. No paper, answer key, eBook or paid question bank was copied. No paid coaching material, eBook or question bank is used or implied.", tone="gold")
    section(story, "How to attempt", "Set a 30-minute timer, work without notes, and mark each answer as sure / unsure / guess. Put every unsure or wrong item into your Mistake Bank and write the reason in one line.")
    story.append(bullet("Physics and Chemistry follow the JEE Main / NEET MCQ style."))
    story.append(bullet("Mathematics also suits NDA and CUET domain practice."))
    story.append(bullet("Biology follows the NEET UG subject mix and Class 11–12 syllabus."))
    story.append(bullet("Scores here are practice feedback only; there is no rank, comparison or leaderboard."))
    story.append(PageBreak())
    question_block(story, "Physics — 12 questions", "P")
    story.append(PageBreak())
    question_block(story, "Chemistry — 10 questions", "C")
    question_block(story, "Mathematics — 10 questions", "M")
    story.append(PageBreak())
    question_block(story, "Biology — 10 questions", "B")
    story.append(PageBreak())
    section(story, "Answer key with one-line reasons")
    key_rows = [(q[0], chr(65 + q[4]), f"{q[2]} — {q[5]}") for q in QUESTIONS]
    story.append(rows_table(["Q", "Answer", "Reason"], key_rows, [14 * mm, 18 * mm, 142 * mm]))
    story.append(Spacer(1, 8))
    section(story, "Where to find actual official papers", "These archives are free and maintained by the conducting bodies. They are the right place to verify real question papers and answer keys.")
    for label, url in [
        ("JEE Advanced official past-paper archive", OFFICIAL["jeeadv_archive"]),
        ("NTA JEE Main question-paper desk", "https://jeemain.nta.nic.in/question-papers-2025/"),
        ("NTA NEET official archive", OFFICIAL["neet_archive"]),
        ("NTA CUET UG archive", OFFICIAL["cuet_archive"]),
        ("UPSC NDA question-paper archive", OFFICIAL["nda_papers"]),
        ("CBSE question-paper portal", OFFICIAL["cbse_papers"]),
    ]:
        story.append(link_line(label, url))
    sources_block(
        story,
        ["src/lib/syllabus.ts — topic coverage", "src/lib/weightage.ts — topic emphasis", "src/lib/content.ts — exam pattern and official-source labels", "docs/question-pipeline.md — provenance and original-content rules"],
        [
            ("JEE Advanced official archive", OFFICIAL["jeeadv_archive"]),
            ("NTA NEET official archive", OFFICIAL["neet_archive"]),
            ("UPSC NDA question papers", OFFICIAL["nda_papers"]),
            ("NCERT textbook desk", OFFICIAL["ncert"]),
        ],
        "All questions are original PYQ-style practice items. Official archives are linked for real papers only; no answer key from an official paper is reproduced here.",
    )
    return story


PACKS = [
    {
        "filename": "01-planner-guide.pdf",
        "title": "PADHLE BHAI Planner Guide",
        "exam": "All exams in the app: JEE Main, JEE Advanced, NEET UG, CUET UG, NDA, CBSE",
        "subject": "Study planning and exam preparation system",
        "builder": build_planner,
        "short": "Planner Guide",
        "basis": "src/lib/planner.ts pace and block rules; src/lib/weightage.ts priority signals; src/lib/syllabus.ts chapter lists; src/lib/content.ts exam dates and principles. Official notices from NTA, JEE Advanced, UPSC and CBSE are linked for date verification.",
        "links": [OFFICIAL["nta_jee"], OFFICIAL["jeeadv_brochure"], OFFICIAL["nda_notif"]],
        "label": None,
    },
    {
        "filename": "02-exam-pattern-cards.pdf",
        "title": "PADHLE BHAI Exam Pattern Cards",
        "exam": "JEE Main, JEE Advanced, NEET UG, CUET UG, NDA",
        "subject": "Exam pattern and marking scheme cards",
        "builder": build_patterns,
        "short": "Exam Pattern Cards",
        "basis": "src/lib/content.ts examPatterns with official, official-partial and calibrated confidence labels. Official NTA, JEE Advanced and UPSC documents linked per card.",
        "links": [OFFICIAL["nta_jee"], OFFICIAL["jeeadv_p1"], OFFICIAL["neet_info"], OFFICIAL["cuet_info"], OFFICIAL["nda_notif"]],
        "label": None,
    },
    {
        "filename": "03-physics-formulas.pdf",
        "title": "PADHLE BHAI Physics Formula Sheet",
        "exam": "JEE Main, JEE Advanced, NEET UG, CUET UG, State CETs, CBSE 11–12",
        "subject": "Physics formulas and standard results",
        "builder": build_physics,
        "short": "Physics Formulas",
        "basis": "src/lib/syllabus.ts Physics chapters and src/lib/weightage.ts priority signals; standard school-level formulas written in-house from public NCERT-level syllabi.",
        "links": [OFFICIAL["ncert"], OFFICIAL["epathshala"], OFFICIAL["openstax"]],
        "label": None,
    },
    {
        "filename": "04-mathematics-formulas.pdf",
        "title": "PADHLE BHAI Mathematics Formula Sheet",
        "exam": "JEE Main, JEE Advanced, NDA, CUET UG, CBSE 11–12",
        "subject": "Mathematics formulas and identities",
        "builder": build_maths,
        "short": "Maths Formulas",
        "basis": "src/lib/syllabus.ts Mathematics chapters and src/lib/weightage.ts priority signals; standard school-level identities written in-house from public NCERT-level syllabi.",
        "links": [OFFICIAL["ncert"], OFFICIAL["epathshala"], OFFICIAL["openstax"]],
        "label": None,
    },
    {
        "filename": "05-chemistry-formulas.pdf",
        "title": "PADHLE BHAI Chemistry Formula Sheet",
        "exam": "JEE Main, JEE Advanced, NEET UG, CUET UG, CBSE 11–12",
        "subject": "Chemistry formulas and standard results",
        "builder": build_chemistry,
        "short": "Chemistry Formulas",
        "basis": "src/lib/syllabus.ts Chemistry chapters and src/lib/weightage.ts priority signals; standard school-level relations written in-house from public NCERT-level syllabi.",
        "links": [OFFICIAL["ncert"], OFFICIAL["epathshala"], OFFICIAL["openstax"]],
        "label": None,
    },
    {
        "filename": "06-biology-quick-revision.pdf",
        "title": "PADHLE BHAI Biology Quick Revision",
        "exam": "NEET UG, CUET UG, CBSE 11–12, State CETs",
        "subject": "Biology chapter-wise quick revision",
        "builder": build_biology,
        "short": "Biology Quick Revision",
        "basis": "src/lib/syllabus.ts Biology chapters, src/lib/content.ts NEET subject split and src/lib/weightage.ts calibrated priority signals; textbook facts written in-house.",
        "links": [OFFICIAL["ncert"], OFFICIAL["epathshala"], OFFICIAL["neet_archive"]],
        "label": None,
    },
    {
        "filename": "07-pyq-style-practice.pdf",
        "title": "PADHLE BHAI PYQ-Style Practice Pack",
        "exam": "JEE Main, NEET UG, CUET UG, NDA, CBSE 11–12",
        "subject": "Original PYQ-style practice MCQs across four subjects",
        "builder": build_practice,
        "short": "PYQ-Style Practice",
        "basis": "src/lib/syllabus.ts topics, src/lib/weightage.ts emphasis and docs/question-pipeline.md provenance rules. All 44 questions are original in-house PYQ-style practice items, not actual previous-year questions. Real papers are linked from official NTA, JEE Advanced, UPSC and CBSE archives.",
        "links": [OFFICIAL["jeeadv_archive"], OFFICIAL["neet_archive"], OFFICIAL["nda_papers"], OFFICIAL["cbse_papers"]],
        "label": "PYQ-style practice — not actual PYQs",
    },
]


def verify_app_data():
    checks = {
        "src/lib/content.ts": ["totalQuestions: 90", "totalQuestions: 32", "totalQuestions: 180", "confidence: \"official\""],
        "src/lib/planner.ts": ["planPhase", "Recovery day. No guilt.", "Mock review: 3 fixes"],
        "src/lib/syllabus.ts": ["Semiconductor Electronics", "Mathematical Reasoning", "Microbes & Human Welfare"],
        "src/lib/weightage.ts": ["\"Human Physiology\": { weight: 9", "priorityFor", "weightPct"],
    }
    for rel, needles in checks.items():
        text = (ROOT / rel).read_text(encoding="utf-8")
        for needle in needles:
            if needle not in text:
                raise SystemExit(f"App data check failed: {rel} missing {needle!r}")


def main():
    verify_app_data()
    if not OUT.parent.is_dir():
        raise SystemExit(f"Expected output parent directory is missing: {OUT.parent}")
    OUT.mkdir(parents=True, exist_ok=True)
    manifest = {
        "brand": "PADHLE BHAI",
        "generated": "2026-11-28",
        "description": "Free study-pack PDFs generated for students under 18. No ranks, leaderboards, fake urgency, secrets or paid sources.",
        "source_policy": "Official and free sources only. No paid coaching, eBook or paid PYQ source is used or implied. Generated questions are labelled PYQ-style practice, not actual PYQs.",
        "packs": [],
    }
    for pack in PACKS:
        path = OUT / pack["filename"]
        doc = SimpleDocTemplate(
            str(path),
            pagesize=A4,
            leftMargin=18 * mm,
            rightMargin=18 * mm,
            topMargin=20 * mm,
            bottomMargin=20 * mm,
            title=pack["title"],
            author="PADHLE BHAI",
            subject=pack["subject"],
        )
        story = pack["builder"]()
        doc.build(story, onFirstPage=partial(decorate, short=pack["short"]), onLaterPages=partial(decorate, short=pack["short"]))
        header = path.open("rb").read(5)
        size = path.stat().st_size
        if header != b"%PDF-" or size < 20000:
            raise SystemExit(f"PDF verification failed for {path}: header={header!r}, bytes={size}")
        manifest["packs"].append({
            "filename": pack["filename"],
            "title": pack["title"],
            "exam": pack["exam"],
            "subject": pack["subject"],
            "source_basis": pack["basis"],
            "official_free_urls": pack["links"],
            "questions_label": pack["label"],
            "bytes": size,
            "sha256": sha256(path.read_bytes()).hexdigest(),
            "verified": "PDF header %PDF- and non-trivial size checked at generation time",
        })
        print(f"OK {path.name} {size} bytes")
    manifest_path = OUT / "manifest.json"
    manifest_path.write_text(__import__("json").dumps(manifest, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"OK {manifest_path.name} {manifest_path.stat().st_size} bytes")


if __name__ == "__main__":
    main()
