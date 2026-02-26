import { useState, useEffect, useRef } from "react";

// ── DATA ──────────────────────────────────────────────────────────────────────

const METRICS = [
  // Finance
  { id: 1,  name: "EBITDA Margin",                  domain: "Finance",            level: "Hotel Operations",    importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "15–20%",   explanation: "Core profitability measure. Reflects the combined effect of revenue growth, cost control, and operational efficiency." },
  { id: 2,  name: "Revenue per Occupied Bed / Day",  domain: "Finance",            level: "Hotel Operations",    importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "₹18,000–₹25,000", explanation: "Measures yield from existing capacity. Low values indicate either poor payer mix, underpricing, or low-acuity case mix." },
  { id: 3,  name: "Staff Cost as % of Revenue",      domain: "Finance",            level: "Hotel Operations",    importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "35–42%",   explanation: "Primary cost driver. Sustained pressure above benchmark erodes margin rapidly." },
  { id: 4,  name: "Net Collection Ratio",            domain: "Finance",            level: "Hotel Operations",    importance: "Medium", leverage: "Medium", type: "Lagging",  benchmark: ">96%",     explanation: "Revenue billed vs revenue actually collected. Gaps indicate billing leakage or payer disputes." },
  { id: 5,  name: "Accounts Receivable Days",        domain: "Finance",            level: "Hotel Operations",    importance: "Medium", leverage: "Medium", type: "Lagging",  benchmark: "<45 days", explanation: "Speed of cash collection. High AR days stress working capital and may signal billing inefficiency." },

  // Growth / Revenue Funnel
  { id: 6,  name: "OPD Conversion Rate",             domain: "Growth",             level: "Clinical Support",    importance: "High",   leverage: "High",   type: "Leading",  benchmark: "8–15%",    explanation: "% of OPD patients admitted. The single most important revenue funnel metric — distinguishes acquisition problems from clinical recommendation problems." },
  { id: 7,  name: "OPD Footfall",                    domain: "Growth",             level: "Hotel Operations",    importance: "High",   leverage: "High",   type: "Leading",  benchmark: "Varies",   explanation: "Total new and follow-up OPD visits. Upstream leading indicator of all downstream revenue." },
  { id: 8,  name: "Referral Source Mix",             domain: "Growth",             level: "Hotel Operations",    importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: "N/A",      explanation: "Tracks what proportion of new patients come from GPs, self-referral, corporate, or other sources. Informs growth strategy." },
  { id: 9,  name: "New Patient Registration Rate",   domain: "Growth",             level: "Hotel Operations",    importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: "30–40% of OPD", explanation: "Proportion of OPD visits that are new patients. Leading indicator of market penetration." },

  // Operations
  { id: 10, name: "Bed Occupancy Rate",              domain: "Operations",         level: "Hotel Operations",    importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "75–85%",   explanation: "Primary capacity utilisation metric. Below 70% indicates underutilisation; above 90% strains operations." },
  { id: 11, name: "Average Length of Stay (ALOS)",   domain: "Operations",         level: "Clinical Support",    importance: "High",   leverage: "High",   type: "Leading",  benchmark: "3.5–5 days", explanation: "Dual driver: capacity and revenue. Excessive ALOS wastes beds; too short may indicate premature discharge." },
  { id: 12, name: "OT Utilisation Rate",             domain: "Operations",         level: "Clinical Support",    importance: "High",   leverage: "High",   type: "Leading",  benchmark: ">80%",     explanation: "OT generates 40–60% of hospital revenue. Idle OT time is the most expensive operational waste." },
  { id: 13, name: "OPD Waiting Time",                domain: "Operations",         level: "Hotel Operations",    importance: "High",   leverage: "Medium", type: "Leading",  benchmark: "<30 min",  explanation: "Patient experience of time from arrival to doctor. Directly correlated with satisfaction and conversion." },
  { id: 14, name: "Discharge Processing Time",       domain: "Operations",         level: "Hotel Operations",    importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: "<3 hours", explanation: "Time from discharge decision to patient leaving. Delays block bed availability and affect next admission." },
  { id: 15, name: "Emergency Response Time",         domain: "Operations",         level: "Clinical Support",    importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: "<10 min",  explanation: "Time from emergency arrival to first clinical intervention. Safety and regulatory metric." },

  // Patient Experience
  { id: 16, name: "Patient Satisfaction Score",      domain: "Patient Experience", level: "Hotel Operations",    importance: "High",   leverage: "Medium", type: "Lagging",  benchmark: ">4.2 / 5", explanation: "Composite satisfaction rating. Lags actual experience by weeks — cannot be used to prevent problems." },
  { id: 17, name: "Net Promoter Score (NPS)",        domain: "Patient Experience", level: "Hotel Operations",    importance: "Medium", leverage: "Medium", type: "Lagging",  benchmark: ">40",      explanation: "Likelihood to recommend. Better predictor of growth than satisfaction alone." },
  { id: 18, name: "Complaint Resolution Rate",       domain: "Patient Experience", level: "Hotel Operations",    importance: "Medium", leverage: "Low",    type: "Lagging",  benchmark: ">90% in 48h", explanation: "Speed of complaint closure. Indicator of service recovery capability." },
  { id: 19, name: "Readmission Rate (30-day)",       domain: "Patient Experience", level: "Evidence-Based & AI", importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "<5%",      explanation: "% of patients readmitted within 30 days. Reflects care quality, discharge planning, and post-discharge support." },
  { id: 20, name: "Patient Food & Room Rating",      domain: "Patient Experience", level: "Hotel Operations",    importance: "Low",    leverage: "Low",    type: "Lagging",  benchmark: ">4 / 5",   explanation: "Comfort and amenity satisfaction. Hotel-layer metric. Important for premium positioning but limited operational leverage." },

  // Workforce
  { id: 21, name: "Doctor Productivity (OPD/day)",   domain: "Workforce",          level: "Clinical Support",    importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "40–60 OPD/day", explanation: "Revenue output per doctor. Primary driver of OPD throughput capacity." },
  { id: 22, name: "Staff Attrition Rate",            domain: "Workforce",          level: "Hotel Operations",    importance: "High",   leverage: "Medium", type: "Leading",  benchmark: "<15%/yr",  explanation: "Annual staff turnover. High attrition raises recruitment cost and disrupts continuity of care." },
  { id: 23, name: "Nurse-to-Patient Ratio",          domain: "Workforce",          level: "Clinical Support",    importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: "1:6 general", explanation: "Staffing adequacy metric. Below benchmark increases adverse event risk and staff burnout." },
  { id: 24, name: "Doctor Availability Rate",        domain: "Workforce",          level: "Clinical Support",    importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: ">90%",     explanation: "% of scheduled doctor slots actually filled. Gaps directly reduce OPD capacity." },

  // Clinical Quality
  { id: 25, name: "Protocol Adherence Rate",         domain: "Clinical Quality",   level: "Evidence-Based & AI", importance: "High",   leverage: "High",   type: "Leading",  benchmark: ">85%",     explanation: "% of clinical decisions following evidence-based protocols. Core clinical governance metric." },
  { id: 26, name: "Surgical Site Infection Rate",    domain: "Clinical Quality",   level: "Evidence-Based & AI", importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "<2%",      explanation: "Post-surgical infection rate. Reflects sterile technique, antibiotic prophylaxis, and nursing care quality." },
  { id: 27, name: "Sepsis Identification Rate",      domain: "Clinical Quality",   level: "Evidence-Based & AI", importance: "High",   leverage: "High",   type: "Leading",  benchmark: ">90% within 1hr", explanation: "Speed of sepsis recognition and bundle initiation. AI-assisted screening significantly improves this." },
  { id: 28, name: "Clinical Outcome Variance",       domain: "Clinical Quality",   level: "Evidence-Based & AI", importance: "High",   leverage: "High",   type: "Lagging",  benchmark: "Benchmark vs specialty norms", explanation: "Deviation from expected outcomes by specialty and procedure. Identifies outlier performance requiring investigation." },
  { id: 29, name: "Antibiotic Stewardship Score",    domain: "Clinical Quality",   level: "Evidence-Based & AI", importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: ">80%",     explanation: "Appropriate antibiotic selection and duration. Regulatory and resistance-management metric." },
  { id: 30, name: "AI Diagnostic Alert Response",   domain: "Clinical Quality",   level: "Evidence-Based & AI", importance: "Medium", leverage: "Medium", type: "Leading",  benchmark: ">95% actioned", explanation: "% of AI-generated clinical alerts reviewed and acted upon within protocol timeframe. Measures AI adoption effectiveness." },
];

const DOMAINS = ["Finance", "Growth", "Operations", "Patient Experience", "Workforce", "Clinical Quality"];
const LEVELS = ["Hotel Operations", "Clinical Support", "Evidence-Based & AI"];

const LEVEL_COLORS = {
  "Hotel Operations":    { bg: "#1F4E79", accent: "#BDD7EE", label: "L1" },
  "Clinical Support":    { bg: "#2E75B6", accent: "#D6E4F0", label: "L2" },
  "Evidence-Based & AI": { bg: "#C55A11", accent: "#FFE0C0", label: "L3" },
};

const DOMAIN_COLORS = {
  "Finance":            "#10472A",
  "Growth":             "#1F4E79",
  "Operations":         "#2E75B6",
  "Patient Experience": "#7B2D8B",
  "Workforce":          "#C55A11",
  "Clinical Quality":   "#8B1A1A",
};

// ── SCORING ENGINE ─────────────────────────────────────────────────────────────

function scoreSelection(selected) {
  let score = 0;
  const metrics = selected.map(id => METRICS.find(m => m.id === id));

  // Per-metric
  metrics.forEach(m => {
    score += m.importance === "High" ? 10 : m.importance === "Medium" ? 6 : 2;
    score += m.leverage === "High" ? 8 : m.leverage === "Medium" ? 4 : 1;
    score += m.type === "Leading" ? 5 : 1;
  });

  // Portfolio bonuses
  const domains = metrics.map(m => m.domain);
  const levels = metrics.map(m => m.level);
  const leadingCount = metrics.filter(m => m.type === "Leading").length;
  const leadingPct = selected.length > 0 ? leadingCount / selected.length : 0;

  if (domains.filter(d => d === "Finance" || d === "Growth").length >= 2) score += 10;
  if (domains.filter(d => d === "Operations").length >= 2) score += 10;
  if (domains.filter(d => d === "Patient Experience").length >= 2) score += 10;
  if (leadingPct >= 0.4) score += 10;

  const allLevels = LEVELS.every(l => levels.includes(l));
  if (allLevels) score += 15;

  // Penalties
  if (selected.length > 14) score -= 20;
  const domainCounts = {};
  domains.forEach(d => { domainCounts[d] = (domainCounts[d] || 0) + 1; });
  if (Math.max(...Object.values(domainCounts)) / selected.length > 0.5) score -= 10;
  if (metrics.filter(m => m.importance === "Low").length > 4) score -= 8;
  if (leadingPct < 0.2) score -= 10;

  const levelCounts = {};
  levels.forEach(l => { levelCounts[l] = (levelCounts[l] || 0) + 1; });
  const uniqueLevels = Object.keys(levelCounts).length;
  if (uniqueLevels === 1) score -= 15;
  if (!levels.includes("Evidence-Based & AI")) score -= 8;
  if (Math.max(...Object.values(levelCounts)) / selected.length > 0.7) score -= 10;

  // Normalise
  const maxPossible = 280;
  const pct = Math.max(0, Math.min(100, Math.round((score / maxPossible) * 100)));

  return {
    raw: score,
    pct,
    confidence: pct >= 75 ? "High" : pct >= 50 ? "Moderate" : "Low",
    metrics,
    levels: levelCounts,
    domains: domainCounts,
    leadingPct,
    allLevels,
    missingLevels: LEVELS.filter(l => !levels.includes(l)),
    missedImportant: METRICS.filter(m => m.importance === "High" && !selected.includes(m.id)),
    strategic: Math.round((metrics.filter(m => m.importance === "High").length / Math.max(metrics.length, 1)) * 10),
    financial: Math.round((metrics.filter(m => m.leverage === "High").length / Math.max(metrics.length, 1)) * 10),
    earlyWarning: Math.round(leadingPct * 10),
    operational: Math.round((metrics.filter(m => m.domain === "Operations" || m.domain === "Clinical Quality").length / Math.max(metrics.length, 1)) * 10),
  };
}

// ── DILEMMA DATA ──────────────────────────────────────────────────────────────

const DILEMMAS = [
  {
    id: 1,
    situation: "EBITDA has fallen from 18% to 11% in 18 months. You have budget to add one new data stream to your monthly review.",
    question: "What do you track first?",
    options: [
      { label: "OPD-to-Admission Conversion Rate", signal: "Revenue funnel focus — understanding where admitted patients are being lost" },
      { label: "Staff Cost as % of Revenue", signal: "Cost control focus — understanding where margin is consumed" },
      { label: "Average Length of Stay", signal: "Throughput focus — understanding whether beds are freed efficiently" },
      { label: "Net Revenue per Occupied Bed", signal: "Yield focus — understanding revenue quality, not just volume" },
    ]
  },
  {
    id: 2,
    situation: "Patient complaints about delays have increased 40% this quarter. Your COO blames OPD. Your CMO blames discharge. Your CFO blames billing.",
    question: "Which single metric tells you who is right?",
    options: [
      { label: "OPD Waiting Time (door to doctor)", signal: "Tests whether the bottleneck is at the entry point of care" },
      { label: "Discharge Processing Time", signal: "Tests whether patients are held after clinical decisions are made" },
      { label: "Billing Cycle Time", signal: "Tests whether financial processes are creating operational backup" },
      { label: "Doctor Availability Rate", signal: "Tests whether physician scheduling is the upstream constraint" },
    ]
  },
  {
    id: 3,
    situation: "OPD visits have grown 22% year-on-year. Inpatient admissions have grown 3%. The Board wants to understand the gap.",
    question: "Which two metrics would you present to the Board?",
    multi: true,
    options: [
      { label: "OPD Conversion Rate", signal: "Measures what % of OPD patients are actually admitted" },
      { label: "Specialty Mix of OPD Visits", signal: "Reveals if growth is in low-admission specialties" },
      { label: "Doctor Recommendation Rate", signal: "Captures whether doctors are recommending admission" },
      { label: "Referral Source Analysis", signal: "Shows whether referral quality is declining" },
      { label: "Diagnostic Package Take-up Rate", signal: "Indicates whether patients are engaging beyond consultation" },
    ]
  },
];

const CONSEQUENCES = {
  missingConversion: {
    title: "The Funnel Was Invisible",
    narrative: "Inpatient admissions grew 4% against a sector benchmark of 14%. OPD volumes continued to rise. The gap remained unexplained for four months.",
    blind: "60% of surgical OPD patients were leaving without an admission recommendation. This was detectable — and correctable — from month one.",
    board: "A dashboard that cannot see the patient funnel cannot protect revenue."
  },
  missingCapacity: {
    title: "The Capacity Crisis Arrived Without Warning",
    narrative: "Bed occupancy reached 94%. The CEO attributed this to demand growth and began a capital planning exercise.",
    blind: "In fact, discharge delays were consuming 18% of bed capacity. Three elective surgical programmes were suspended before the true cause was identified.",
    board: "A dashboard without capacity visibility confuses demand problems with operational problems."
  },
  missingLevel3: {
    title: "Clinical Intelligence Was a Blind Spot",
    narrative: "A competitor hospital introduced AI-assisted sepsis screening and reduced ICU transfers by 22%. The story reached the Board through a physician survey.",
    blind: "The CEO had no data on protocol adherence or clinical outcome variance. The gap between aspiration and actual clinical practice was invisible.",
    board: "What you do not measure, you cannot improve. Clinical excellence requires clinical metrics."
  },
  hotelOnly: {
    title: "The Dashboard Measured Comfort, Not Care",
    narrative: "NABH re-accreditation review flagged the absence of clinical outcome measurement and protocol compliance data.",
    blind: "The CEO had strong visibility into patient satisfaction with food and room cleanliness, but no data on whether clinical care was improving. The Board was unprepared for the audit findings.",
    board: "A dashboard concentrated at the hotel layer cannot distinguish a comfortable hospital from a clinically excellent one."
  },
  strong: {
    title: "Early Visibility Changed the Outcome",
    narrative: "The CEO identified the OPD conversion gap in month two and implemented a structured follow-up protocol by month three.",
    blind: null,
    board: "By month six, surgical admissions had increased 18%, and protocol compliance data had flagged a variance in one department before it affected patient outcomes. The Board commended the early warning capability."
  }
};

// ── MAIN COMPONENT ────────────────────────────────────────────────────────────

export default function CEODashboardSim() {
  const [screen, setScreen] = useState("opening");
  const [dilemmaIndex, setDilemmaIndex] = useState(0);
  const [dilemmaAnswers, setDilemmaAnswers] = useState([]);
  const [currentDilemmaChoice, setCurrentDilemmaChoice] = useState([]);
  const [selected, setSelected] = useState([]);
  const [justification, setJustification] = useState("");
  const [filterDomain, setFilterDomain] = useState("All");
  const [filterLevel, setFilterLevel] = useState("All");
  const [results, setResults] = useState(null);
  const [revealedMissed, setRevealedMissed] = useState([]);
  const topRef = useRef(null);

  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [screen]);

  const currentDilemma = DILEMMAS[dilemmaIndex];

  function handleDilemmaNext() {
    setDilemmaAnswers([...dilemmaAnswers, currentDilemmaChoice]);
    setCurrentDilemmaChoice([]);
    if (dilemmaIndex < DILEMMAS.length - 1) {
      setDilemmaIndex(dilemmaIndex + 1);
    } else {
      setScreen("selection");
    }
  }

  function toggleMetric(id) {
    if (selected.includes(id)) {
      setSelected(selected.filter(s => s !== id));
    } else {
      if (selected.length >= 14) return;
      setSelected([...selected, id]);
    }
  }

  function submitDashboard() {
    const r = scoreSelection(selected);
    setResults(r);
    setScreen("boardreview");
  }

  const filteredMetrics = METRICS.filter(m => {
    if (filterDomain !== "All" && m.domain !== filterDomain) return false;
    if (filterLevel !== "All" && m.level !== filterLevel) return false;
    return true;
  });

  // ── SCREENS ────────────────────────────────────────────────────────────────

  return (
    <div ref={topRef} style={{
      minHeight: "100vh",
      background: "#0A0E1A",
      fontFamily: "'Georgia', serif",
      color: "#E8E4DC",
      overflowX: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;600;700;900&family=Source+Sans+3:wght@300;400;500;600&display=swap');

        * { box-sizing: border-box; }

        body { margin: 0; }

        .sim-title { font-family: 'Playfair Display', serif; }
        .sim-body  { font-family: 'Source Sans 3', sans-serif; }

        .fade-in {
          animation: fadeIn 0.6s ease forwards;
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .btn-primary {
          background: #C8A84B;
          color: #0A0E1A;
          border: none;
          padding: 14px 36px;
          font-family: 'Source Sans 3', sans-serif;
          font-size: 15px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-primary:hover { background: #E2C46A; transform: translateY(-1px); }
        .btn-primary:disabled { background: #3A3A3A; color: #666; cursor: not-allowed; transform: none; }

        .btn-ghost {
          background: transparent;
          color: #C8A84B;
          border: 1px solid #C8A84B;
          padding: 10px 28px;
          font-family: 'Source Sans 3', sans-serif;
          font-size: 14px;
          font-weight: 500;
          letter-spacing: 0.06em;
          cursor: pointer;
          transition: all 0.2s;
        }
        .btn-ghost:hover { background: rgba(200,168,75,0.1); }

        .metric-card {
          background: #111827;
          border: 1px solid #1F2937;
          padding: 18px 20px;
          cursor: pointer;
          transition: all 0.2s;
          position: relative;
        }
        .metric-card:hover { border-color: #C8A84B; background: #141D2B; }
        .metric-card.selected { border-color: #C8A84B; background: #1A2235; }
        .metric-card.selected::after {
          content: '✓';
          position: absolute;
          top: 12px; right: 14px;
          color: #C8A84B;
          font-size: 16px;
          font-weight: 700;
        }

        .score-bar-track {
          height: 6px;
          background: #1F2937;
          border-radius: 3px;
          overflow: hidden;
          margin-top: 8px;
        }
        .score-bar-fill {
          height: 100%;
          background: linear-gradient(90deg, #C8A84B, #E2C46A);
          border-radius: 3px;
          transition: width 1s ease;
        }

        .dilemma-option {
          background: #111827;
          border: 1px solid #1F2937;
          padding: 16px 20px;
          cursor: pointer;
          transition: all 0.2s;
          margin-bottom: 10px;
        }
        .dilemma-option:hover { border-color: #4A6FA5; background: #141D2B; }
        .dilemma-option.chosen { border-color: #C8A84B; background: #1A2235; }

        .level-badge {
          display: inline-block;
          padding: 3px 9px;
          font-family: 'Source Sans 3', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.08em;
          text-transform: uppercase;
        }

        .concern-block {
          border-left: 3px solid #C55A11;
          padding: 14px 18px;
          background: rgba(197,90,17,0.08);
          margin-bottom: 12px;
        }

        .strength-block {
          border-left: 3px solid #2E7D32;
          padding: 14px 18px;
          background: rgba(46,125,50,0.08);
          margin-bottom: 12px;
        }

        .missed-card {
          border: 1px solid #2A1A0A;
          background: #140E06;
          padding: 18px 20px;
          margin-bottom: 12px;
        }

        .section-label {
          font-family: 'Source Sans 3', sans-serif;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.14em;
          text-transform: uppercase;
          color: #C8A84B;
          margin-bottom: 8px;
        }

        .board-quote {
          border-left: 3px solid #C8A84B;
          padding: 16px 20px;
          background: rgba(200,168,75,0.05);
          font-family: 'Playfair Display', serif;
          font-style: italic;
          font-size: 17px;
          line-height: 1.7;
          color: #D4CFC4;
          margin: 20px 0;
        }

        .filter-btn {
          background: transparent;
          border: 1px solid #1F2937;
          color: #9CA3AF;
          padding: 6px 14px;
          font-family: 'Source Sans 3', sans-serif;
          font-size: 12px;
          cursor: pointer;
          transition: all 0.15s;
          letter-spacing: 0.04em;
        }
        .filter-btn.active { border-color: #C8A84B; color: #C8A84B; background: rgba(200,168,75,0.06); }
        .filter-btn:hover { border-color: #4A6FA5; color: #E8E4DC; }

        .progress-dots { display: flex; gap: 8px; align-items: center; }
        .progress-dot {
          width: 8px; height: 8px; border-radius: 50%;
          background: #1F2937;
          transition: all 0.3s;
        }
        .progress-dot.active { background: #C8A84B; transform: scale(1.3); }
        .progress-dot.done { background: #4A6FA5; }

        textarea {
          width: 100%;
          background: #111827;
          border: 1px solid #1F2937;
          color: #E8E4DC;
          padding: 14px 16px;
          font-family: 'Source Sans 3', sans-serif;
          font-size: 15px;
          line-height: 1.6;
          resize: vertical;
          min-height: 100px;
          outline: none;
          transition: border-color 0.2s;
        }
        textarea:focus { border-color: #C8A84B; }
        textarea::placeholder { color: #4B5563; }

        .verdict-high   { color: #4ADE80; }
        .verdict-moderate { color: #FCD34D; }
        .verdict-low    { color: #F87171; }

        .dim-score {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 10px 0;
          border-bottom: 1px solid #1F2937;
        }

        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #0A0E1A; }
        ::-webkit-scrollbar-thumb { background: #1F2937; border-radius: 3px; }

        .tag {
          display: inline-block;
          padding: 2px 8px;
          font-family: 'Source Sans 3', sans-serif;
          font-size: 11px;
          font-weight: 500;
          letter-spacing: 0.05em;
          border-radius: 2px;
          margin-right: 6px;
        }
      `}</style>

      {/* ── OPENING SCREEN ── */}
      {screen === "opening" && (
        <div className="fade-in" style={{ maxWidth: 760, margin: "0 auto", padding: "80px 32px" }}>
          <div style={{ marginBottom: 16 }}>
            <span className="section-label">Board Briefing — Confidential</span>
          </div>
          <h1 className="sim-title" style={{ fontSize: "clamp(36px, 6vw, 62px)", fontWeight: 900, lineHeight: 1.1, color: "#F0EBE0", margin: "0 0 28px 0" }}>
            You Are the CEO.
          </h1>
          <div className="board-quote">
            "The Board has lost confidence in our ability to detect problems early. We need to know what the new CEO is watching — and whether those choices reflect a sophisticated understanding of this hospital."
            <div style={{ marginTop: 12, fontSize: 14, fontStyle: "normal", color: "#9CA3AF", fontFamily: "'Source Sans 3', sans-serif" }}>— Board Chairman</div>
          </div>

          <div className="sim-body" style={{ marginBottom: 40 }}>
            <p style={{ color: "#9CA3AF", fontSize: 15, lineHeight: 1.8, marginBottom: 28 }}>
              You have taken charge as CEO of a 250-bed multi-specialty hospital.
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 32 }}>
              {[
                ["EBITDA", "Declined from 18% → 11% over 18 months"],
                ["Admissions", "OPD volumes growing; inpatient admissions lagging"],
                ["Patient Complaints", "Up 40% this quarter — delays cited"],
                ["Workforce", "Senior doctors reporting workload pressure"],
              ].map(([k, v]) => (
                <div key={k} style={{ background: "#111827", border: "1px solid #1F2937", padding: "14px 16px" }}>
                  <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: "0.1em", textTransform: "uppercase", color: "#C8A84B", marginBottom: 4 }}>{k}</div>
                  <div style={{ fontSize: 14, color: "#D1D5DB" }}>{v}</div>
                </div>
              ))}
            </div>
            <p style={{ color: "#6B7280", fontSize: 14, lineHeight: 1.8 }}>
              You may select <strong style={{ color: "#E8E4DC" }}>8–12 metrics</strong> to review every month.
              Your choices will be reviewed by the Board.
            </p>
          </div>

          <button className="btn-primary" onClick={() => setScreen("dilemma")}>
            Begin Dashboard Design →
          </button>
        </div>
      )}

      {/* ── DILEMMA SCREENS ── */}
      {screen === "dilemma" && (
        <div className="fade-in" style={{ maxWidth: 760, margin: "0 auto", padding: "60px 32px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 48 }}>
            <span className="section-label">Strategic Dilemma {dilemmaIndex + 1} of {DILEMMAS.length}</span>
            <div className="progress-dots">
              {DILEMMAS.map((_, i) => (
                <div key={i} className={`progress-dot ${i < dilemmaIndex ? "done" : i === dilemmaIndex ? "active" : ""}`} />
              ))}
            </div>
          </div>

          <div style={{ background: "#111827", border: "1px solid #1F2937", padding: "28px 28px", marginBottom: 32 }}>
            <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 16, lineHeight: 1.8, margin: 0 }}>
              {currentDilemma.situation}
            </p>
          </div>

          <h2 className="sim-title" style={{ fontSize: 24, fontWeight: 700, color: "#F0EBE0", marginBottom: 28 }}>
            {currentDilemma.question}
          </h2>

          {currentDilemma.multi && (
            <p className="sim-body" style={{ color: "#6B7280", fontSize: 13, marginBottom: 16 }}>Select two options</p>
          )}

          {currentDilemma.options.map((opt, i) => {
            const isChosen = currentDilemma.multi
              ? currentDilemmaChoice.includes(i)
              : currentDilemmaChoice[0] === i;
            return (
              <div
                key={i}
                className={`dilemma-option ${isChosen ? "chosen" : ""}`}
                onClick={() => {
                  if (currentDilemma.multi) {
                    if (isChosen) setCurrentDilemmaChoice(currentDilemmaChoice.filter(c => c !== i));
                    else if (currentDilemmaChoice.length < 2) setCurrentDilemmaChoice([...currentDilemmaChoice, i]);
                  } else {
                    setCurrentDilemmaChoice([i]);
                  }
                }}
              >
                <div className="sim-body" style={{ fontWeight: 500, fontSize: 15, color: "#E8E4DC", marginBottom: 4 }}>
                  {isChosen && <span style={{ color: "#C8A84B", marginRight: 8 }}>✓</span>}
                  {opt.label}
                </div>
                <div className="sim-body" style={{ fontSize: 13, color: "#6B7280" }}>{opt.signal}</div>
              </div>
            );
          })}

          <div style={{ marginTop: 36 }}>
            <button
              className="btn-primary"
              disabled={currentDilemma.multi ? currentDilemmaChoice.length < 2 : currentDilemmaChoice.length === 0}
              onClick={handleDilemmaNext}
            >
              {dilemmaIndex < DILEMMAS.length - 1 ? "Next Dilemma →" : "Build My Dashboard →"}
            </button>
          </div>
        </div>
      )}

      {/* ── SELECTION SCREEN ── */}
      {screen === "selection" && (
        <div className="fade-in" style={{ maxWidth: 1100, margin: "0 auto", padding: "48px 32px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 16, marginBottom: 40 }}>
            <div>
              <span className="section-label">Dashboard Construction</span>
              <h2 className="sim-title" style={{ fontSize: 32, fontWeight: 700, color: "#F0EBE0", margin: "8px 0 0" }}>
                Select Your Metrics
              </h2>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, color: "#6B7280", marginBottom: 4 }}>Selected</div>
              <div style={{ fontSize: 36, fontWeight: 700, color: selected.length >= 8 ? "#C8A84B" : "#F87171", lineHeight: 1 }}>
                {selected.length}
                <span style={{ fontSize: 18, color: "#6B7280" }}>/14</span>
              </div>
            </div>
          </div>

          {/* Level legend */}
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 20 }}>
            {LEVELS.map(l => (
              <div key={l} style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <span className="level-badge" style={{ background: LEVEL_COLORS[l].bg, color: LEVEL_COLORS[l].accent }}>
                  {LEVEL_COLORS[l].label}
                </span>
                <span className="sim-body" style={{ fontSize: 12, color: "#6B7280" }}>{l}</span>
              </div>
            ))}
            <span className="sim-body" style={{ fontSize: 12, color: "#4B5563", marginLeft: 8, alignSelf: "center" }}>
              — Visible during selection. All other data revealed after submission.
            </span>
          </div>

          {/* Filters */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 12 }}>
            <button className={`filter-btn ${filterDomain === "All" ? "active" : ""}`} onClick={() => setFilterDomain("All")}>All Domains</button>
            {DOMAINS.map(d => (
              <button key={d} className={`filter-btn ${filterDomain === d ? "active" : ""}`} onClick={() => setFilterDomain(d)}>{d}</button>
            ))}
          </div>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 28 }}>
            <button className={`filter-btn ${filterLevel === "All" ? "active" : ""}`} onClick={() => setFilterLevel("All")}>All Levels</button>
            {LEVELS.map(l => (
              <button key={l} className={`filter-btn ${filterLevel === l ? "active" : ""}`} onClick={() => setFilterLevel(l)}>{l}</button>
            ))}
          </div>

          {selected.length >= 12 && selected.length < 14 && (
            <div style={{ background: "rgba(197,90,17,0.12)", border: "1px solid rgba(197,90,17,0.3)", padding: "12px 16px", marginBottom: 20 }}>
              <span className="sim-body" style={{ fontSize: 13, color: "#FDBA74" }}>
                Effective CEO dashboards require brutal focus. Consider what you would cut.
              </span>
            </div>
          )}

          {/* Cards grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))", gap: 10, marginBottom: 40 }}>
            {filteredMetrics.map(m => {
              const isSelected = selected.includes(m.id);
              const lc = LEVEL_COLORS[m.level];
              const dc = DOMAIN_COLORS[m.domain];
              return (
                <div
                  key={m.id}
                  className={`metric-card ${isSelected ? "selected" : ""}`}
                  onClick={() => toggleMetric(m.id)}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <span className="level-badge" style={{ background: lc.bg, color: lc.accent }}>{lc.label}</span>
                    <span className="tag" style={{ background: `${dc}22`, color: dc, border: `1px solid ${dc}44` }}>{m.domain}</span>
                  </div>
                  <div className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: isSelected ? "#E2C46A" : "#E8E4DC", lineHeight: 1.3 }}>
                    {m.name}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Justification */}
          {selected.length >= 6 && (
            <div style={{ marginBottom: 32 }}>
              <div className="section-label" style={{ marginBottom: 12 }}>Board Justification Required</div>
              <p className="sim-body" style={{ color: "#6B7280", fontSize: 14, marginBottom: 12 }}>
                In one or two sentences: what is the primary performance gap this dashboard is designed to detect?
              </p>
              <textarea
                value={justification}
                onChange={e => setJustification(e.target.value)}
                placeholder="The dashboard is designed to detect..."
              />
            </div>
          )}

          <button
            className="btn-primary"
            disabled={selected.length < 6 || justification.trim().length < 20}
            onClick={submitDashboard}
          >
            Submit to Board →
          </button>
          {selected.length < 6 && (
            <span className="sim-body" style={{ marginLeft: 16, fontSize: 13, color: "#6B7280" }}>Select at least 6 metrics to continue</span>
          )}
        </div>
      )}

      {/* ── BOARD REVIEW ── */}
      {screen === "boardreview" && results && (
        <div className="fade-in" style={{ maxWidth: 820, margin: "0 auto", padding: "60px 32px" }}>
          <div className="section-label" style={{ marginBottom: 12 }}>Board of Directors — Evaluation</div>
          <h1 className="sim-title" style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 900, color: "#F0EBE0", margin: "0 0 8px 0", lineHeight: 1.1 }}>
            Board Review Report
          </h1>
          <div className="board-quote">
            "The Board has reviewed the dashboard proposed by the CEO. The selection reflects the CEO's current understanding of what drives hospital performance."
          </div>

          {/* Confidence verdict */}
          <div style={{ background: "#111827", border: "1px solid #1F2937", padding: "24px 28px", marginBottom: 32 }}>
            <div className="section-label" style={{ marginBottom: 12 }}>Overall Board Confidence</div>
            <div className={`sim-title verdict-${results.confidence.toLowerCase()}`} style={{ fontSize: 36, fontWeight: 900 }}>
              {results.confidence}
            </div>
            <div className="sim-body" style={{ color: "#6B7280", fontSize: 13, marginTop: 4 }}>
              {results.confidence === "High" && "The Board has confidence in the CEO's understanding of the hospital."}
              {results.confidence === "Moderate" && "The dashboard is a reasonable start. Refinement required before it can serve as a reliable oversight instrument."}
              {results.confidence === "Low" && "The Board has significant concerns about the current metrics thinking."}
            </div>
          </div>

          {/* Dimension scores */}
          <div className="section-label" style={{ marginBottom: 16 }}>Dimensional Assessment</div>
          <div style={{ marginBottom: 32 }}>
            {[
              { label: "Strategic Adequacy", val: results.strategic, desc: "Proportion of high-importance metrics" },
              { label: "Financial Insight",  val: results.financial,  desc: "Coverage of high-leverage metrics" },
              { label: "Early Warning",      val: results.earlyWarning, desc: "Leading indicator proportion" },
              { label: "Operational Visibility", val: results.operational, desc: "Operations and clinical quality coverage" },
              { label: "Level Coverage", val: results.allLevels ? 10 : results.missingLevels.length === 1 ? 6 : 3, desc: `Levels covered: ${Object.keys(results.levels).join(", ")}` },
            ].map(({ label, val, desc }) => (
              <div key={label} className="dim-score">
                <div style={{ flex: 1 }}>
                  <div className="sim-body" style={{ fontSize: 14, fontWeight: 500, color: "#E8E4DC" }}>{label}</div>
                  <div className="sim-body" style={{ fontSize: 12, color: "#4B5563" }}>{desc}</div>
                </div>
                <div style={{ width: 160 }}>
                  <div className="score-bar-track">
                    <div className="score-bar-fill" style={{ width: `${val * 10}%` }} />
                  </div>
                </div>
                <div className="sim-body" style={{ width: 40, textAlign: "right", fontSize: 14, color: val >= 7 ? "#4ADE80" : val >= 5 ? "#FCD34D" : "#F87171" }}>
                  {val}/10
                </div>
              </div>
            ))}
          </div>

          {/* Strengths */}
          {results.metrics.filter(m => m.importance === "High").length >= 2 && (
            <>
              <div className="section-label" style={{ marginBottom: 12 }}>Board Notes — Positively</div>
              <div className="strength-block" style={{ marginBottom: 28 }}>
                <p className="sim-body" style={{ color: "#D1FAE5", fontSize: 15, lineHeight: 1.7, margin: 0 }}>
                  The Board recognises that the CEO has included {results.metrics.filter(m => m.importance === "High").map(m => m.name).slice(0, 3).join(", ")}.
                  {" "}These selections provide meaningful early visibility into performance.
                </p>
              </div>
            </>
          )}

          {/* Concerns */}
          <div className="section-label" style={{ marginBottom: 12 }}>Board Concerns</div>
          <div style={{ marginBottom: 32 }}>
            {results.leadingPct < 0.4 && (
              <div className="concern-block">
                <div className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: "#FCA5A5", marginBottom: 6 }}>Outcome-Heavy Dashboard</div>
                <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  The Board is concerned that this dashboard emphasises outcomes rather than drivers. Problems may be detected only after they have become difficult to reverse.
                </p>
              </div>
            )}
            {results.metrics.filter(m => m.leverage === "High").length < 3 && (
              <div className="concern-block">
                <div className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: "#FCA5A5", marginBottom: 6 }}>Limited Financial Leverage Visibility</div>
                <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  The Board notes limited visibility into key financial drivers. The dashboard may not provide adequate early warning of revenue risk.
                </p>
              </div>
            )}
            {results.missingLevels.length > 0 && (
              <div className="concern-block">
                <div className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: "#FCA5A5", marginBottom: 6 }}>
                  Operational Level Gap — {results.missingLevels.join(", ")} Not Represented
                </div>
                <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  {results.missingLevels.includes("Evidence-Based & AI")
                    ? "The Board observes that no metrics reflect evidence-based protocols, outcome measurement, or AI-assisted clinical tools. In a competitive market, clinical intelligence is a strategic differentiator. Its absence from CEO oversight suggests it may not be an organisational priority."
                    : `The dashboard is missing the ${results.missingLevels.join(" and ")} layer${results.missingLevels.length > 1 ? "s" : ""}. A CEO dashboard should span all three operational levels of hospital performance.`
                  }
                </p>
              </div>
            )}
            {!results.missingLevels.includes("Evidence-Based & AI") && results.levels["Hotel Operations"] > 0 && !results.levels["Clinical Support"] && !results.levels["Evidence-Based & AI"] && (
              <div className="concern-block">
                <div className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: "#FCA5A5", marginBottom: 6 }}>Dashboard Concentrated at Hotel Layer</div>
                <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  Every operational metric in this dashboard relates to hotel-level performance. The Board is concerned this may reflect an organisation where improvement efforts focus on the visible and easily measured, rather than the clinically significant.
                </p>
              </div>
            )}
            {results.metrics.filter(m => m.importance === "Low").length > 4 && (
              <div className="concern-block">
                <div className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: "#FCA5A5", marginBottom: 6 }}>Low-Value Metrics Diluting the Dashboard</div>
                <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  Several metrics are more appropriate for departmental review than CEO oversight. A Board-level dashboard should focus on what only the CEO can act on.
                </p>
              </div>
            )}
            {results.metrics.filter(m => m.importance === "High").length < 3 && (
              <div className="concern-block">
                <div className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: "#FCA5A5", marginBottom: 6 }}>Strategic Metrics Underrepresented</div>
                <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                  The Board is concerned about limited coverage of high-importance strategic metrics. The dashboard may not capture what most needs CEO attention.
                </p>
              </div>
            )}
          </div>

          {/* Missed metrics */}
          {results.missedImportant.length > 0 && (
            <>
              <div className="section-label" style={{ marginBottom: 4 }}>Metrics the Board Expected to See</div>
              <p className="sim-body" style={{ color: "#4B5563", fontSize: 13, marginBottom: 16 }}>
                Click each to reveal the Board's comment.
              </p>
              <div style={{ marginBottom: 40 }}>
                {results.missedImportant.slice(0, 6).map(m => {
                  const isRevealed = revealedMissed.includes(m.id);
                  const lc = LEVEL_COLORS[m.level];
                  return (
                    <div
                      key={m.id}
                      className="missed-card"
                      style={{ cursor: "pointer" }}
                      onClick={() => !isRevealed && setRevealedMissed([...revealedMissed, m.id])}
                    >
                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                        <div>
                          <span className="level-badge" style={{ background: lc.bg, color: lc.accent, marginRight: 8 }}>{lc.label}</span>
                          <span className="sim-title" style={{ fontSize: 15, fontWeight: 600, color: "#FDBA74" }}>{m.name}</span>
                        </div>
                        {!isRevealed && <span className="sim-body" style={{ fontSize: 12, color: "#4B5563" }}>Tap to reveal ↓</span>}
                      </div>
                      {isRevealed && (
                        <div style={{ marginTop: 12, paddingTop: 12, borderTop: "1px solid #1F2937" }}>
                          <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 14, lineHeight: 1.7, margin: "0 0 8px 0" }}>
                            {m.explanation}
                          </p>
                          <div className="sim-body" style={{ fontSize: 12, color: "#6B7280" }}>
                            Benchmark: {m.benchmark} &nbsp;·&nbsp; {m.level} &nbsp;·&nbsp; Financial leverage: {m.leverage} &nbsp;·&nbsp; {m.type} indicator
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}

          <button className="btn-primary" onClick={() => setScreen("sixmonths")}>
            Six Months Later →
          </button>
        </div>
      )}

      {/* ── SIX MONTHS LATER ── */}
      {screen === "sixmonths" && results && (
        <div className="fade-in" style={{ maxWidth: 760, margin: "0 auto", padding: "60px 32px" }}>
          <div className="section-label" style={{ marginBottom: 12 }}>Consequence</div>
          <h1 className="sim-title" style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 900, color: "#F0EBE0", margin: "0 0 40px 0", lineHeight: 1.1 }}>
            Six Months Later.
          </h1>

          {(() => {
            const hasConversion = results.metrics.some(m => m.name.includes("Conversion"));
            const hasCapacity   = results.metrics.some(m => m.name === "Average Length of Stay" || m.name === "Bed Occupancy Rate");
            const hasLevel3     = results.levels["Evidence-Based & AI"] > 0;
            const isStrong      = results.confidence === "High";
            const hotelOnly     = Object.keys(results.levels).length === 1 && results.levels["Hotel Operations"] > 0;

            let scenario = hotelOnly ? CONSEQUENCES.hotelOnly
              : !hasLevel3 ? CONSEQUENCES.missingLevel3
              : !hasConversion ? CONSEQUENCES.missingConversion
              : !hasCapacity ? CONSEQUENCES.missingCapacity
              : CONSEQUENCES.strong;

            return (
              <>
                <div style={{ background: "#111827", border: "1px solid #1F2937", padding: "28px" }}>
                  <div className="sim-title" style={{ fontSize: 20, fontWeight: 700, color: isStrong ? "#4ADE80" : "#FCA5A5", marginBottom: 16 }}>
                    {scenario.title}
                  </div>
                  <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 16, lineHeight: 1.8, marginBottom: 20 }}>
                    {scenario.narrative}
                  </p>
                  {scenario.blind && (
                    <div style={{ borderLeft: "3px solid #F87171", paddingLeft: 16, marginBottom: 20 }}>
                      <div className="section-label" style={{ marginBottom: 6 }}>What the dashboard could not show</div>
                      <p className="sim-body" style={{ color: "#FECACA", fontSize: 14, lineHeight: 1.7, margin: 0 }}>
                        {scenario.blind}
                      </p>
                    </div>
                  )}
                  <div className="board-quote" style={{ margin: 0 }}>
                    "{scenario.board}"
                    <div style={{ marginTop: 8, fontSize: 13, fontStyle: "normal", color: "#6B7280", fontFamily: "'Source Sans 3', sans-serif" }}>— Board</div>
                  </div>
                </div>

                {/* Level coverage summary */}
                <div style={{ marginTop: 28, background: "#111827", border: "1px solid #1F2937", padding: "20px 24px" }}>
                  <div className="section-label" style={{ marginBottom: 12 }}>Operational Level Coverage</div>
                  <div style={{ display: "flex", gap: 10 }}>
                    {LEVELS.map(l => {
                      const covered = !!results.levels[l];
                      const lc = LEVEL_COLORS[l];
                      return (
                        <div key={l} style={{ flex: 1, background: covered ? `${lc.bg}33` : "#0A0E1A", border: `1px solid ${covered ? lc.bg : "#1F2937"}`, padding: "12px 14px" }}>
                          <span className="level-badge" style={{ background: lc.bg, color: lc.accent, opacity: covered ? 1 : 0.4 }}>{lc.label}</span>
                          <div className="sim-body" style={{ fontSize: 12, color: covered ? "#D1D5DB" : "#4B5563", marginTop: 6 }}>{l}</div>
                          <div style={{ fontSize: 11, color: covered ? "#4ADE80" : "#F87171", marginTop: 4, fontFamily: "'Source Sans 3', sans-serif", fontWeight: 600 }}>
                            {covered ? `${results.levels[l]} metric${results.levels[l] > 1 ? "s" : ""}` : "Not covered"}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </>
            );
          })()}

          <div style={{ marginTop: 36 }}>
            <button className="btn-primary" onClick={() => setScreen("development")}>
              View Development Plan →
            </button>
          </div>
        </div>
      )}

      {/* ── DEVELOPMENT PLAN ── */}
      {screen === "development" && results && (
        <div className="fade-in" style={{ maxWidth: 820, margin: "0 auto", padding: "60px 32px" }}>
          <div className="section-label" style={{ marginBottom: 12 }}>Board — Development Guidance</div>
          <h1 className="sim-title" style={{ fontSize: "clamp(28px, 4vw, 44px)", fontWeight: 900, color: "#F0EBE0", margin: "0 0 12px 0", lineHeight: 1.1 }}>
            Your Development Plan
          </h1>
          <p className="sim-body" style={{ color: "#6B7280", fontSize: 15, lineHeight: 1.7, marginBottom: 40 }}>
            Generated from your dashboard. Targeted to your specific gaps.
          </p>

          {/* Justification echo */}
          {justification && (
            <div style={{ background: "#111827", border: "1px solid #1F2937", padding: "20px 24px", marginBottom: 36 }}>
              <div className="section-label" style={{ marginBottom: 8 }}>Your Stated Focus</div>
              <p className="sim-body" style={{ color: "#D1D5DB", fontSize: 15, lineHeight: 1.7, margin: 0, fontStyle: "italic" }}>
                "{justification}"
              </p>
            </div>
          )}

          {[
            {
              trigger: !results.metrics.some(m => m.domain === "Growth" && m.type === "Leading"),
              area: "Understanding the Revenue Funnel",
              observation: "This dashboard does not track the journey from patient inquiry to admission. Revenue risk in this hospital is upstream of the ward.",
              examine: ["OPD queues at each touchpoint", "Specialty-by-specialty conversion differences", "Referral source quality and patterns"],
              learn: ["Patient funnel analysis", "Service marketing in healthcare", "Revenue driver frameworks"],
              question: "Which specialty has the lowest OPD conversion rate — and what is the primary reason?"
            },
            {
              trigger: !results.metrics.some(m => m.name === "Average Length of Stay" || m.name === "Bed Occupancy Rate" || m.name === "OT Utilisation Rate"),
              area: "Capacity and Throughput",
              observation: "Capacity metrics are absent. The CEO cannot distinguish between demand growth and operational constraint.",
              examine: ["Idle bed patterns by hour and day", "Discharge process timing", "OT start and turnaround gaps"],
              learn: ["Throughput management", "Fixed cost economics", "Bottleneck theory in service operations"],
              question: "What percentage of bed capacity was unavailable last month due to delayed discharge — not lack of demand?"
            },
            {
              trigger: results.leadingPct < 0.4,
              area: "Leading vs Lagging Indicators",
              observation: "This dashboard will tell the CEO what has happened. It will not tell the CEO what is about to happen.",
              examine: ["Which metrics in the current set are outcome measures", "Whether any selected metrics can detect a trend before it appears in revenue"],
              learn: ["Balanced Scorecard methodology", "Healthcare operational intelligence", "Systems thinking for executives"],
              question: "Which metric would first signal a decline in admissions — and by how many weeks would it lead the actual fall?"
            },
            {
              trigger: !results.levels["Evidence-Based & AI"],
              area: "Clinical Intelligence — Evidence-Based & AI",
              observation: "The CEO has no visibility into whether clinical practice is systematically improving. Service delivery metrics are present; clinical intelligence metrics are not.",
              examine: ["Protocol adherence rates by department", "Outcome variance across clinical teams", "Adoption of AI-assisted diagnostic tools", "Infection control and readmission trends"],
              learn: ["Clinical governance frameworks", "Evidence-based medicine for executives", "Healthcare AI — current applications", "Outcome measurement in hospitals"],
              question: "Which three clinical protocols have the highest adherence variance — and what is the CEO doing about the lowest-performing department?"
            },
            {
              trigger: Object.values(results.levels).some(v => v / results.metrics.length > 0.7),
              area: "Operational Level Balance",
              observation: "The CEO's dashboard is concentrated in a single operational layer. Hospital improvement requires simultaneous attention to hotel quality, clinical support, and evidence-based practice.",
              examine: ["How improvement initiatives are distributed across the three levels", "Whether each level has named ownership, a budget, and a CEO-level metric"],
              learn: ["Hospital operations as a layered system", "Clinical vs operational excellence", "Building a culture of evidence-based improvement"],
              question: "Does each of the three operational levels have a named owner, a budget, and a metric on the CEO's dashboard?"
            },
          ].filter(a => a.trigger).slice(0, 3).map((area, i) => (
            <div key={i} style={{ background: "#111827", border: "1px solid #1F2937", padding: "28px", marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
                <div style={{ width: 32, height: 32, background: "#C8A84B", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Playfair Display', serif", fontWeight: 700, color: "#0A0E1A", fontSize: 16, flexShrink: 0 }}>
                  {i + 1}
                </div>
                <h3 className="sim-title" style={{ fontSize: 19, fontWeight: 700, color: "#F0EBE0", margin: 0 }}>{area.area}</h3>
              </div>
              <div className="board-quote" style={{ marginTop: 0 }}>
                "{area.observation}"
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginTop: 16 }}>
                <div>
                  <div className="section-label" style={{ marginBottom: 8 }}>Examine Personally</div>
                  {area.examine.map((e, j) => (
                    <div key={j} className="sim-body" style={{ fontSize: 13, color: "#9CA3AF", paddingLeft: 12, borderLeft: "2px solid #1F2937", marginBottom: 6 }}>{e}</div>
                  ))}
                </div>
                <div>
                  <div className="section-label" style={{ marginBottom: 8 }}>Study</div>
                  {area.learn.map((e, j) => (
                    <div key={j} className="sim-body" style={{ fontSize: 13, color: "#9CA3AF", paddingLeft: 12, borderLeft: "2px solid #1F2937", marginBottom: 6 }}>{e}</div>
                  ))}
                </div>
              </div>
              <div style={{ marginTop: 20, background: "#0A0E1A", border: "1px solid #1F2937", padding: "12px 16px" }}>
                <div className="section-label" style={{ marginBottom: 4 }}>Board Question for Next Meeting</div>
                <p className="sim-body" style={{ color: "#C8A84B", fontSize: 14, lineHeight: 1.7, margin: 0, fontStyle: "italic" }}>{area.question}</p>
              </div>
            </div>
          ))}

          {/* Restart */}
          <div style={{ marginTop: 48, paddingTop: 32, borderTop: "1px solid #1F2937", display: "flex", gap: 16, flexWrap: "wrap" }}>
            <button className="btn-primary" onClick={() => {
              setScreen("opening");
              setSelected([]);
              setJustification("");
              setDilemmaIndex(0);
              setDilemmaAnswers([]);
              setCurrentDilemmaChoice([]);
              setResults(null);
              setRevealedMissed([]);
            }}>
              Restart Simulation ↺
            </button>
            <button className="btn-ghost" onClick={() => setScreen("boardreview")}>
              ← Back to Board Review
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
