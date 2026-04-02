import { useState, useMemo } from "react";
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";

// ─── PALETTE ─────────────────────────────────────────────────────────────────
const P = {
  bg: "#080816", surface: "#0d0d22", card: "#11112a", cardHov: "#171733",
  border: "rgba(140,140,220,0.09)", borderStrong: "rgba(140,140,220,0.22)",
  gold: "#f5c842", goldFade: "rgba(245,200,66,0.13)",
  mint: "#00e5a0", mintFade: "rgba(0,229,160,0.1)",
  coral: "#ff6b78", coralFade: "rgba(255,107,120,0.1)",
  purple: "#b388ff", purpleFade: "rgba(179,136,255,0.1)",
  text: "#e2e2ff", muted: "#6e6e9e", dim: "#2a2a48",
};

const CAT = {
  "Food & Dining": "#f5c842", "Transport": "#60a5fa", "Shopping": "#c084fc",
  "Entertainment": "#fb923c", "Utilities": "#38bdf8", "Healthcare": "#34d399",
  "Salary": "#00e5a0", "Freelance": "#a78bfa", "Investment": "#f472b6",
};
const CATS = Object.keys(CAT);

// ─── MOCK DATA ────────────────────────────────────────────────────────────────
const INIT = [
  { id:1,  date:"2026-03-01", desc:"Monthly Salary — TechCorp",       amount:85000, cat:"Salary",        type:"income"  },
  { id:2,  date:"2026-03-03", desc:"Swiggy Order",                    amount:640,   cat:"Food & Dining", type:"expense" },
  { id:3,  date:"2026-03-05", desc:"Metro Card Recharge",             amount:500,   cat:"Transport",     type:"expense" },
  { id:4,  date:"2026-03-07", desc:"Amazon Haul",                     amount:3200,  cat:"Shopping",      type:"expense" },
  { id:5,  date:"2026-03-08", desc:"Electricity Bill",                amount:1850,  cat:"Utilities",     type:"expense" },
  { id:6,  date:"2026-03-10", desc:"Freelance — UI Design Project",   amount:25000, cat:"Freelance",     type:"income"  },
  { id:7,  date:"2026-03-12", desc:"Zepto Grocery Run",               amount:1240,  cat:"Food & Dining", type:"expense" },
  { id:8,  date:"2026-03-14", desc:"Netflix Subscription",            amount:649,   cat:"Entertainment", type:"expense" },
  { id:9,  date:"2026-03-15", desc:"Uber Cab to Airport",             amount:420,   cat:"Transport",     type:"expense" },
  { id:10, date:"2026-03-18", desc:"Apollo Pharmacy",                 amount:890,   cat:"Healthcare",    type:"expense" },
  { id:11, date:"2026-03-20", desc:"SIP — Nifty 50 Index Fund",       amount:10000, cat:"Investment",    type:"expense" },
  { id:12, date:"2026-03-22", desc:"Zomato Gold Dinner",              amount:1800,  cat:"Food & Dining", type:"expense" },
  { id:13, date:"2026-03-25", desc:"Freelance — Logo Design",         amount:8000,  cat:"Freelance",     type:"income"  },
  { id:14, date:"2026-03-27", desc:"Myntra Fashion Haul",             amount:2600,  cat:"Shopping",      type:"expense" },
  { id:15, date:"2026-03-29", desc:"Spotify Premium",                 amount:119,   cat:"Entertainment", type:"expense" },
  { id:16, date:"2026-02-01", desc:"Monthly Salary — TechCorp",       amount:85000, cat:"Salary",        type:"income"  },
  { id:17, date:"2026-02-04", desc:"BigBasket Weekly Order",          amount:2100,  cat:"Food & Dining", type:"expense" },
  { id:18, date:"2026-02-08", desc:"Rapido Rides",                    amount:380,   cat:"Transport",     type:"expense" },
  { id:19, date:"2026-02-12", desc:"Movie Tickets — PVR",             amount:960,   cat:"Entertainment", type:"expense" },
  { id:20, date:"2026-02-15", desc:"Jio Fiber Bill",                  amount:999,   cat:"Utilities",     type:"expense" },
  { id:21, date:"2026-02-18", desc:"Freelance — Web Dev Project",     amount:35000, cat:"Freelance",     type:"income"  },
  { id:22, date:"2026-02-20", desc:"SIP — Nifty 50 Index Fund",       amount:10000, cat:"Investment",    type:"expense" },
  { id:23, date:"2026-02-25", desc:"Cult Fit Membership",             amount:2500,  cat:"Healthcare",    type:"expense" },
  { id:24, date:"2026-01-01", desc:"Monthly Salary — TechCorp",       amount:82000, cat:"Salary",        type:"income"  },
  { id:25, date:"2026-01-06", desc:"Swiggy Instamart",                amount:1500,  cat:"Food & Dining", type:"expense" },
  { id:26, date:"2026-01-10", desc:"Ola Electric Ride",               amount:220,   cat:"Transport",     type:"expense" },
  { id:27, date:"2026-01-15", desc:"Kindle — Tech Book",              amount:499,   cat:"Shopping",      type:"expense" },
  { id:28, date:"2026-01-20", desc:"SIP — Nifty 50 Index Fund",       amount:10000, cat:"Investment",    type:"expense" },
  { id:29, date:"2026-01-22", desc:"Freelance — Data Analysis",       amount:15000, cat:"Freelance",     type:"income"  },
  { id:30, date:"2026-01-28", desc:"Water & Gas Bill",                amount:650,   cat:"Utilities",     type:"expense" },
];

// ─── HELPERS ──────────────────────────────────────────────────────────────────
const fmt  = n => "₹" + n.toLocaleString("en-IN");
const fmtS = n => n >= 100000 ? `₹${(n/100000).toFixed(1)}L` : n >= 1000 ? `₹${(n/1000).toFixed(1)}K` : `₹${n}`;

// ─── SUB-COMPONENTS ───────────────────────────────────────────────────────────
function CTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div style={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8, padding: "10px 14px" }}>
      <div style={{ color: P.muted, fontSize: 11, marginBottom: 6 }}>{label}</div>
      {payload.map((p, i) => (
        <div key={i} style={{ color: p.color, fontSize: 12, fontFamily: "IBM Plex Mono" }}>
          {p.name}: {fmtS(p.value)}
        </div>
      ))}
    </div>
  );
}

function Badge({ cat }) {
  const c = CAT[cat] || P.muted;
  return (
    <span style={{
      background: c + "22", color: c, border: `1px solid ${c}44`,
      borderRadius: 5, padding: "2px 7px", fontSize: 10,
      fontFamily: "DM Sans", fontWeight: 500, whiteSpace: "nowrap",
    }}>{cat}</span>
  );
}

function StatCard({ label, value, sub, color, icon, delay }) {
  return (
    <div style={{
      animationDelay: `${delay}s`,
      background: P.card, border: `1px solid ${P.border}`,
      borderTop: `2px solid ${color}`, borderRadius: 12,
      padding: "18px 22px", flex: 1, minWidth: 0, position: "relative", overflow: "hidden",
      animation: "fadeUp 0.4s ease both",
    }}>
      <div style={{ position: "absolute", top: 14, right: 16, fontSize: 18, opacity: 0.18, color }}>{icon}</div>
      <div style={{ fontSize: 10, color: P.muted, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 7 }}>{label}</div>
      <div style={{ fontSize: 24, fontFamily: "IBM Plex Mono", fontWeight: 600, color: P.text, marginBottom: 3 }}>{value}</div>
      <div style={{ fontSize: 11, color }}>{sub}</div>
    </div>
  );
}

// ─── MAIN APP ─────────────────────────────────────────────────────────────────
export default function App() {
  const [txns, setTxns]       = useState(INIT);
  const [role, setRole]       = useState("admin");
  const [tab,  setTab]        = useState("dashboard");
  const [filters, setFilters] = useState({ search: "", cat: "All", type: "All" });
  const [sort, setSort]       = useState({ field: "date", dir: "desc" });
  const [modal, setModal]     = useState(false);
  const [editId, setEditId]   = useState(null);
  const [form, setForm]       = useState({ desc: "", amount: "", cat: "Food & Dining", type: "expense", date: "2026-04-02" });

  // ── Derived stats ─────────────────────────────────────────────────────────
  const income   = useMemo(() => txns.filter(t => t.type === "income").reduce((s, t) => s + t.amount, 0), [txns]);
  const expenses = useMemo(() => txns.filter(t => t.type === "expense").reduce((s, t) => s + t.amount, 0), [txns]);
  const balance  = income - expenses;
  const savRate  = income > 0 ? ((balance / income) * 100).toFixed(1) : 0;

  const filtered = useMemo(() => {
    let r = [...txns];
    if (filters.search) r = r.filter(t => t.desc.toLowerCase().includes(filters.search.toLowerCase()) || t.cat.toLowerCase().includes(filters.search.toLowerCase()));
    if (filters.cat  !== "All") r = r.filter(t => t.cat  === filters.cat);
    if (filters.type !== "All") r = r.filter(t => t.type === filters.type);
    r.sort((a, b) => {
      if (sort.field === "date")   return sort.dir === "desc" ? new Date(b.date) - new Date(a.date) : new Date(a.date) - new Date(b.date);
      if (sort.field === "amount") return sort.dir === "desc" ? b.amount - a.amount : a.amount - b.amount;
      return 0;
    });
    return r;
  }, [txns, filters, sort]);

  const monthly = useMemo(() => {
    const m = {};
    txns.forEach(t => {
      const k = t.date.slice(0, 7);
      if (!m[k]) m[k] = { i: 0, e: 0 };
      m[k][t.type === "income" ? "i" : "e"] += t.amount;
    });
    return Object.entries(m).sort(([a], [b]) => a.localeCompare(b)).map(([k, d]) => ({
      month:    new Date(k + "-01").toLocaleString("default", { month: "short", year: "2-digit" }),
      Income:   d.i,
      Expenses: d.e,
      Balance:  d.i - d.e,
    }));
  }, [txns]);

  const catData = useMemo(() => {
    const c = {};
    txns.filter(t => t.type === "expense").forEach(t => { c[t.cat] = (c[t.cat] || 0) + t.amount; });
    return Object.entries(c).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  }, [txns]);

  const topCat = catData[0];
  const prevM  = monthly[monthly.length - 2];
  const currM  = monthly[monthly.length - 1];
  const expChg = prevM && currM ? ((currM.Expenses - prevM.Expenses) / prevM.Expenses * 100).toFixed(1) : null;

  // ── Actions ───────────────────────────────────────────────────────────────
  const submitForm = () => {
    if (!form.desc.trim() || !form.amount) return;
    if (editId) {
      setTxns(p => p.map(t => t.id === editId ? { ...t, ...form, amount: Number(form.amount) } : t));
      setEditId(null);
    } else {
      setTxns(p => [{ id: Date.now(), ...form, amount: Number(form.amount) }, ...p]);
    }
    setModal(false);
    setForm({ desc: "", amount: "", cat: "Food & Dining", type: "expense", date: "2026-04-02" });
  };

  const openEdit = t => {
    setEditId(t.id);
    setForm({ desc: t.desc, amount: String(t.amount), cat: t.cat, type: t.type, date: t.date });
    setModal(true);
  };

  const delTxn  = id => setTxns(p => p.filter(t => t.id !== id));
  const togSort = f  => setSort(s => ({ field: f, dir: s.field === f && s.dir === "desc" ? "asc" : "desc" }));

  const exportCSV = () => {
    const rows = ["Date,Description,Amount,Category,Type", ...filtered.map(t => `${t.date},"${t.desc}",${t.amount},${t.cat},${t.type}`)].join("\n");
    const a = document.createElement("a");
    a.href = `data:text/csv;charset=utf-8,${encodeURIComponent(rows)}`;
    a.download = "vault_transactions.csv";
    a.click();
  };

  const NAV = [
    { id: "dashboard",    label: "Dashboard",    icon: "⬡" },
    { id: "transactions", label: "Transactions", icon: "⇌" },
    { id: "insights",     label: "Insights",     icon: "◈" },
  ];

  return (
    <div style={{ display: "flex", height: "100vh", background: P.bg, fontFamily: "DM Sans, sans-serif", color: P.text, overflow: "hidden", fontSize: 14 }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=IBM+Plex+Mono:wght@400;500;600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:#2a2a48;border-radius:2px}
        input,select{outline:none;font-family:inherit}
        @keyframes fadeUp{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:translateY(0)}}
        @keyframes fadeIn{from{opacity:0}to{opacity:1}}
        .fade-up{animation:fadeUp 0.4s ease both}
        .fade-in{animation:fadeIn 0.25s ease both}
        .nav-item{transition:all 0.15s;cursor:pointer;border-left:2px solid transparent}
        .nav-item:hover{background:rgba(245,200,66,0.05)!important}
        .card-h{transition:transform 0.15s}
        .card-h:hover{transform:translateY(-1px)}
        .btn-g{transition:all 0.15s;cursor:pointer}
        .btn-g:hover{opacity:0.85;transform:translateY(-1px)}
        .txn-row{transition:background 0.1s}
        .txn-row:hover{background:rgba(140,140,220,0.04)!important}
        .sort-h{cursor:pointer;user-select:none;transition:color 0.1s}
        .sort-h:hover{color:#e2e2ff!important}
        .del-btn{transition:all 0.1s;cursor:pointer}
        .del-btn:hover{background:rgba(255,107,120,0.15)!important;color:#ff6b78!important}
        .edt-btn{transition:all 0.1s;cursor:pointer}
        .edt-btn:hover{background:rgba(245,200,66,0.15)!important;color:#f5c842!important}
        .ins-card{transition:transform 0.15s}
        .ins-card:hover{transform:translateY(-2px)}
        .progress-bar{transition:width 0.9s cubic-bezier(0.16,1,0.3,1)}
      `}</style>

      {/* ── Rainbow accent line ──────────────────────────────────────────── */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg,${P.gold},${P.mint},${P.purple},${P.coral})`, zIndex: 999 }} />

      {/* ══ SIDEBAR ══════════════════════════════════════════════════════════ */}
      <aside style={{ width: 220, background: P.surface, borderRight: `1px solid ${P.border}`, display: "flex", flexDirection: "column", paddingTop: 18, flexShrink: 0 }}>
        {/* Brand */}
        <div className="fade-up" style={{ padding: "0 18px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, background: `linear-gradient(135deg,${P.gold},${P.mint})`, borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: P.bg }}>◈</div>
            <div>
              <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 16, fontWeight: 800, color: P.text, letterSpacing: "-0.02em" }}>VAULT</div>
              <div style={{ fontSize: 9, color: P.muted, letterSpacing: "0.15em" }}>FINANCE OS</div>
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "0 10px" }}>
          {NAV.map((item, i) => (
            <div key={item.id} className="nav-item fade-up" onClick={() => setTab(item.id)}
              style={{
                animationDelay: `${i * 0.06}s`,
                display: "flex", alignItems: "center", gap: 10,
                padding: "9px 12px", borderRadius: "0 8px 8px 0", marginBottom: 3,
                background: tab === item.id ? P.goldFade : "transparent",
                color: tab === item.id ? P.gold : P.muted,
                borderLeft: tab === item.id ? `2px solid ${P.gold}` : "2px solid transparent",
                fontWeight: 500, fontSize: 13,
              }}>
              <span style={{ fontSize: 16 }}>{item.icon}</span>
              <span>{item.label}</span>
            </div>
          ))}
        </nav>

        {/* Role + User */}
        <div style={{ padding: "14px 18px", borderTop: `1px solid ${P.border}` }}>
          <div style={{ fontSize: 9, color: P.muted, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 7 }}>Access Role</div>
          <div style={{ display: "flex", background: P.card, borderRadius: 8, padding: 3, border: `1px solid ${P.border}`, marginBottom: 14 }}>
            {["viewer", "admin"].map(r => (
              <div key={r} onClick={() => setRole(r)} style={{
                flex: 1, padding: "6px 0", textAlign: "center", fontSize: 11, fontWeight: 600,
                borderRadius: 6, cursor: "pointer", textTransform: "capitalize", transition: "all 0.2s",
                background: role === r ? (r === "admin" ? P.gold : P.mint) : "transparent",
                color: role === r ? P.bg : P.muted,
              }}>{r}</div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: "50%", background: `linear-gradient(135deg,${P.purple},${P.gold})`, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, color: P.bg }}>S</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 500, color: P.text }}>Sougata</div>
              <div style={{ fontSize: 10, color: role === "admin" ? P.gold : P.mint, display: "flex", alignItems: "center", gap: 4 }}>
                <span style={{ width: 5, height: 5, borderRadius: "50%", background: role === "admin" ? P.gold : P.mint, display: "inline-block" }} />
                {role === "admin" ? "Admin Access" : "View Only"}
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* ══ MAIN ═════════════════════════════════════════════════════════════ */}
      <main style={{ flex: 1, overflow: "auto", display: "flex", flexDirection: "column", minWidth: 0 }}>
        {/* Header */}
        <header style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 26px", borderBottom: `1px solid ${P.border}`, background: P.surface, position: "sticky", top: 0, zIndex: 10, flexShrink: 0 }}>
          <div>
            <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 20, fontWeight: 800, color: P.text, letterSpacing: "-0.02em" }}>
              {{ dashboard: "Overview", transactions: "Transactions", insights: "Insights" }[tab]}
            </div>
            <div style={{ fontSize: 11, color: P.muted, marginTop: 1 }}>
              {tab === "dashboard"    && `Jan — Mar 2026 · ${txns.length} transactions`}
              {tab === "transactions" && `${filtered.length} records`}
              {tab === "insights"     && "Spending intelligence & patterns"}
            </div>
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <button onClick={exportCSV} style={{ background: "transparent", border: `1px solid ${P.border}`, color: P.muted, padding: "7px 14px", borderRadius: 8, fontSize: 11, cursor: "pointer" }}>↓ Export CSV</button>
            {role === "admin" && (
              <button className="btn-g" onClick={() => { setEditId(null); setForm({ desc: "", amount: "", cat: "Food & Dining", type: "expense", date: "2026-04-02" }); setModal(true); }}
                style={{ background: P.gold, color: P.bg, border: "none", padding: "7px 16px", borderRadius: 8, fontSize: 11, fontWeight: 700, cursor: "pointer" }}>
                + Add Transaction
              </button>
            )}
          </div>
        </header>

        {/* Content */}
        <div style={{ padding: "22px 26px", flex: 1 }}>

          {/* ══ DASHBOARD TAB ══════════════════════════════════════════════ */}
          {tab === "dashboard" && (
            <div>
              {/* Stat Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
                {[
                  { label: "Net Balance",   value: fmt(balance),    sub: balance >= 0 ? "▲ Healthy surplus" : "▼ In deficit",    color: balance >= 0 ? P.mint : P.coral, icon: "◈", delay: 0     },
                  { label: "Total Income",  value: fmt(income),     sub: "▲ +12.4% vs last period",                               color: P.gold,                          icon: "↑", delay: 0.07  },
                  { label: "Total Expenses",value: fmt(expenses),   sub: "▲ +4.1% vs last period",                                color: P.coral,                         icon: "↓", delay: 0.14  },
                  { label: "Savings Rate",  value: savRate + "%",   sub: Number(savRate) > 20 ? "✦ Great discipline!" : "Save more", color: P.purple,                     icon: "%", delay: 0.21  },
                ].map((c, i) => <StatCard key={i} {...c} />)}
              </div>

              {/* Charts row */}
              <div style={{ display: "grid", gridTemplateColumns: "1.85fr 1fr", gap: 14, marginBottom: 14 }}>
                {/* Area chart */}
                <div className="fade-up" style={{ animationDelay: "0.28s", background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: "18px 22px" }}>
                  <div style={{ marginBottom: 14 }}>
                    <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 14, fontWeight: 800, color: P.text }}>Balance Trend</div>
                    <div style={{ fontSize: 10, color: P.muted, marginTop: 2 }}>Monthly income vs expenses</div>
                  </div>
                  <ResponsiveContainer width="100%" height={195}>
                    <AreaChart data={monthly} margin={{ top: 5, right: 10, bottom: 0, left: -10 }}>
                      <defs>
                        <linearGradient id="ig" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor={P.mint}  stopOpacity={0.35} />
                          <stop offset="95%" stopColor={P.mint}  stopOpacity={0}    />
                        </linearGradient>
                        <linearGradient id="eg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%"  stopColor={P.coral} stopOpacity={0.3} />
                          <stop offset="95%" stopColor={P.coral} stopOpacity={0}   />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={P.border} />
                      <XAxis dataKey="month" tick={{ fill: P.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={fmtS} tick={{ fill: P.muted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CTooltip />} />
                      <Area type="monotone" dataKey="Income"   stroke={P.mint}  strokeWidth={2} fill="url(#ig)" dot={{ fill: P.mint,  r: 3, strokeWidth: 0 }} />
                      <Area type="monotone" dataKey="Expenses" stroke={P.coral} strokeWidth={2} fill="url(#eg)" dot={{ fill: P.coral, r: 3, strokeWidth: 0 }} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                {/* Pie chart */}
                <div className="fade-up" style={{ animationDelay: "0.33s", background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: "18px 22px" }}>
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 14, fontWeight: 800, color: P.text }}>Spending Breakdown</div>
                    <div style={{ fontSize: 10, color: P.muted, marginTop: 2 }}>By category</div>
                  </div>
                  <ResponsiveContainer width="100%" height={140}>
                    <PieChart>
                      <Pie data={catData} cx="50%" cy="50%" innerRadius={40} outerRadius={65} paddingAngle={3} dataKey="value">
                        {catData.map((e, i) => <Cell key={i} fill={CAT[e.name] || P.muted} />)}
                      </Pie>
                      <Tooltip formatter={v => fmt(v)} contentStyle={{ background: P.surface, border: `1px solid ${P.border}`, borderRadius: 8, fontSize: 11 }} />
                    </PieChart>
                  </ResponsiveContainer>
                  <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
                    {catData.slice(0, 4).map((c, i) => (
                      <div key={i} style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                          <div style={{ width: 5, height: 5, borderRadius: "50%", background: CAT[c.name] || P.muted }} />
                          <span style={{ fontSize: 10, color: P.muted }}>{c.name}</span>
                        </div>
                        <span style={{ fontSize: 10, fontFamily: "IBM Plex Mono", color: P.text }}>{fmtS(c.value)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Monthly balance bar */}
              <div className="fade-up" style={{ animationDelay: "0.38s", background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: "18px 22px" }}>
                <div style={{ marginBottom: 12 }}>
                  <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 14, fontWeight: 800, color: P.text }}>Monthly Net Balance</div>
                  <div style={{ fontSize: 10, color: P.muted, marginTop: 2 }}>Surplus per month</div>
                </div>
                <ResponsiveContainer width="100%" height={130}>
                  <BarChart data={monthly} margin={{ top: 5, right: 10, bottom: 0, left: -10 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke={P.border} vertical={false} />
                    <XAxis dataKey="month" tick={{ fill: P.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                    <YAxis tickFormatter={fmtS} tick={{ fill: P.muted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                    <Tooltip content={<CTooltip />} />
                    <Bar dataKey="Balance" radius={[4, 4, 0, 0]}>
                      {monthly.map((e, i) => <Cell key={i} fill={e.Balance >= 0 ? P.mint : P.coral} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          )}

          {/* ══ TRANSACTIONS TAB ═══════════════════════════════════════════ */}
          {tab === "transactions" && (
            <div className="fade-in">
              {/* Filter Bar */}
              <div style={{ display: "flex", gap: 10, marginBottom: 14, flexWrap: "wrap" }}>
                <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))}
                  placeholder="Search transactions..."
                  style={{ flex: 1, minWidth: 180, background: P.card, border: `1px solid ${P.border}`, borderRadius: 8, padding: "8px 14px", color: P.text, fontSize: 12 }} />
                <select value={filters.cat} onChange={e => setFilters(f => ({ ...f, cat: e.target.value }))}
                  style={{ background: P.card, border: `1px solid ${P.border}`, color: filters.cat === "All" ? P.muted : P.text, borderRadius: 8, padding: "8px 12px", fontSize: 12, cursor: "pointer" }}>
                  <option value="All">All Categories</option>
                  {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <select value={filters.type} onChange={e => setFilters(f => ({ ...f, type: e.target.value }))}
                  style={{ background: P.card, border: `1px solid ${P.border}`, color: filters.type === "All" ? P.muted : P.text, borderRadius: 8, padding: "8px 12px", fontSize: 12, cursor: "pointer" }}>
                  <option value="All">All Types</option>
                  <option value="income">Income</option>
                  <option value="expense">Expense</option>
                </select>
                {(filters.search || filters.cat !== "All" || filters.type !== "All") && (
                  <button onClick={() => setFilters({ search: "", cat: "All", type: "All" })}
                    style={{ background: "transparent", border: `1px solid ${P.border}`, color: P.muted, borderRadius: 8, padding: "8px 14px", fontSize: 11, cursor: "pointer" }}>
                    ✕ Clear
                  </button>
                )}
              </div>

              {/* Table */}
              <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, overflow: "hidden" }}>
                {/* Table Head */}
                <div style={{ display: "grid", gridTemplateColumns: "110px 1fr 115px 135px 78px 72px", padding: "10px 18px", borderBottom: `1px solid ${P.border}`, background: P.surface }}>
                  {[["Date","date"],["Description",null],["Amount","amount"],["Category",null],["Type",null],["",null]].map(([label, field], i) => (
                    <div key={i} className={field ? "sort-h" : ""} onClick={field ? () => togSort(field) : undefined}
                      style={{ fontSize: 9, color: sort.field === field ? P.gold : P.muted, textTransform: "uppercase", letterSpacing: "0.1em", display: "flex", alignItems: "center", gap: 3 }}>
                      {label}{field && <span style={{ fontSize: 9 }}>{sort.field === field ? (sort.dir === "desc" ? "↓" : "↑") : "⇅"}</span>}
                    </div>
                  ))}
                </div>
                {/* Rows */}
                {filtered.length === 0 ? (
                  <div style={{ padding: "44px 20px", textAlign: "center", color: P.muted }}>
                    <div style={{ fontSize: 28, marginBottom: 10 }}>◈</div>
                    <div style={{ fontSize: 13 }}>No transactions found</div>
                  </div>
                ) : filtered.map((t, i) => (
                  <div key={t.id} className="txn-row" style={{ display: "grid", gridTemplateColumns: "110px 1fr 115px 135px 78px 72px", padding: "11px 18px", borderBottom: i < filtered.length - 1 ? `1px solid ${P.border}` : "none", alignItems: "center" }}>
                    <div style={{ fontSize: 11, fontFamily: "IBM Plex Mono", color: P.muted }}>{t.date}</div>
                    <div style={{ fontSize: 12, color: P.text, paddingRight: 14, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.desc}</div>
                    <div style={{ fontSize: 12, fontFamily: "IBM Plex Mono", fontWeight: 500, color: t.type === "income" ? P.mint : P.coral }}>{t.type === "income" ? "+" : "−"}{fmt(t.amount)}</div>
                    <div><Badge cat={t.cat} /></div>
                    <div><span style={{ fontSize: 10, padding: "2px 7px", borderRadius: 4, background: t.type === "income" ? P.mintFade : P.coralFade, color: t.type === "income" ? P.mint : P.coral, fontWeight: 500, textTransform: "capitalize" }}>{t.type}</span></div>
                    <div style={{ display: "flex", gap: 5, justifyContent: "flex-end" }}>
                      {role === "admin" && <>
                        <button className="edt-btn" onClick={() => openEdit(t)} style={{ background: "transparent", border: `1px solid ${P.border}`, color: P.muted, borderRadius: 5, padding: "3px 8px", fontSize: 11 }}>✎</button>
                        <button className="del-btn" onClick={() => delTxn(t.id)}  style={{ background: "transparent", border: `1px solid ${P.border}`, color: P.muted, borderRadius: 5, padding: "3px 8px", fontSize: 11 }}>✕</button>
                      </>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ══ INSIGHTS TAB ═══════════════════════════════════════════════ */}
          {tab === "insights" && (
            <div className="fade-in">
              {/* KPI Cards */}
              <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 18 }}>
                {[
                  { bc: P.gold,   label: "Top Spending Category",   val: topCat?.name || "—",            vc: CAT[topCat?.name] || P.text, sub: topCat ? `${fmt(topCat.value)} — ${((topCat.value / expenses) * 100).toFixed(1)}% of expenses` : "" },
                  { bc: expChg > 0 ? P.coral : P.mint, label: "Expense Change (MoM)", val: expChg ? `${expChg > 0 ? "+" : ""}${expChg}%` : "N/A", vc: expChg > 0 ? P.coral : P.mint, sub: currM ? `${fmt(currM.Expenses)} this month` : "" },
                  { bc: P.purple, label: "Avg Monthly Savings",     val: fmt(Math.round(balance / Math.max(monthly.length, 1))), vc: P.purple, sub: `${savRate}% savings rate` },
                ].map((c, i) => (
                  <div key={i} className="ins-card fade-up" style={{ animationDelay: `${i * 0.08}s`, background: P.card, border: `1px solid ${P.border}`, borderLeft: `3px solid ${c.bc}`, borderRadius: 12, padding: "18px 22px" }}>
                    <div style={{ fontSize: 9, color: P.muted, textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 7 }}>{c.label}</div>
                    <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 22, fontWeight: 800, color: c.vc, marginBottom: 5 }}>{c.val}</div>
                    <div style={{ fontSize: 11, color: P.muted }}>{c.sub}</div>
                  </div>
                ))}
              </div>

              {/* Breakdown + Bar */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
                {/* Progress bars */}
                <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: "18px 22px" }}>
                  <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 14, fontWeight: 800, color: P.text, marginBottom: 16 }}>Category Breakdown</div>
                  {catData.map((c, i) => {
                    const pct = expenses > 0 ? ((c.value / expenses) * 100).toFixed(1) : 0;
                    return (
                      <div key={i} style={{ marginBottom: 11 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                          <span style={{ fontSize: 11, color: P.text }}>{c.name}</span>
                          <span style={{ fontSize: 11, fontFamily: "IBM Plex Mono", color: CAT[c.name] || P.text }}>{fmt(c.value)}</span>
                        </div>
                        <div style={{ height: 3, background: P.dim, borderRadius: 2 }}>
                          <div className="progress-bar" style={{ height: "100%", borderRadius: 2, background: CAT[c.name] || P.muted, width: `${pct}%` }} />
                        </div>
                        <div style={{ fontSize: 9, color: P.muted, marginTop: 2 }}>{pct}%</div>
                      </div>
                    );
                  })}
                </div>
                {/* Monthly comparison bar */}
                <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: "18px 22px" }}>
                  <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 14, fontWeight: 800, color: P.text, marginBottom: 16 }}>Monthly Comparison</div>
                  <ResponsiveContainer width="100%" height={240}>
                    <BarChart data={monthly} margin={{ top: 5, right: 10, bottom: 0, left: -10 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke={P.border} vertical={false} />
                      <XAxis dataKey="month" tick={{ fill: P.muted, fontSize: 10 }} axisLine={false} tickLine={false} />
                      <YAxis tickFormatter={fmtS} tick={{ fill: P.muted, fontSize: 10, fontFamily: "IBM Plex Mono" }} axisLine={false} tickLine={false} />
                      <Tooltip content={<CTooltip />} />
                      <Bar dataKey="Income"   fill={P.mint}  radius={[3, 3, 0, 0]} opacity={0.9} />
                      <Bar dataKey="Expenses" fill={P.coral} radius={[3, 3, 0, 0]} opacity={0.9} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Smart observations */}
              <div style={{ background: P.card, border: `1px solid ${P.border}`, borderRadius: 12, padding: "18px 22px" }}>
                <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 14, fontWeight: 800, color: P.text, marginBottom: 14 }}>Smart Observations</div>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12 }}>
                  {[
                    { icon: "↑", color: P.mint,   title: "Freelance Income Growing",  desc: `You earned ${fmt(txns.filter(t => t.cat === "Freelance").reduce((s,t) => s + t.amount, 0))} from freelance — a strong secondary income stream to nurture.` },
                    { icon: "◈", color: P.gold,   title: "SIP Streak Consistent",     desc: `Invested ${fmt(txns.filter(t => t.cat === "Investment").reduce((s,t) => s + t.amount, 0))} via SIP. Compounding starts now — keep the streak going.` },
                    { icon: "!", color: P.coral,  title: `${topCat?.name} Alert`,      desc: `${topCat?.name} is your top spend at ${topCat ? ((topCat.value / expenses) * 100).toFixed(1) : 0}% of expenses. Small cutbacks here compound big over months.` },
                  ].map((o, i) => (
                    <div key={i} style={{ background: P.surface, borderRadius: 10, padding: "14px 16px", border: `1px solid ${P.border}` }}>
                      <div style={{ width: 28, height: 28, borderRadius: 7, background: o.color + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, color: o.color, marginBottom: 10, fontWeight: 700 }}>{o.icon}</div>
                      <div style={{ fontSize: 12, fontWeight: 600, color: P.text, marginBottom: 6 }}>{o.title}</div>
                      <div style={{ fontSize: 11, color: P.muted, lineHeight: 1.6 }}>{o.desc}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* ══ ADD / EDIT MODAL ════════════════════════════════════════════════ */}
      {modal && (
        <div className="fade-in" onClick={e => { if (e.target === e.currentTarget) { setModal(false); setEditId(null); } }}
          style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.75)", backdropFilter: "blur(6px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200 }}>
          <div className="fade-up" style={{ background: P.surface, border: `1px solid ${P.borderStrong}`, borderRadius: 16, padding: 26, width: 420, maxHeight: "90vh", overflowY: "auto" }}>
            <div style={{ fontFamily: "Bricolage Grotesque", fontSize: 17, fontWeight: 800, color: P.text, marginBottom: 20 }}>
              {editId ? "Edit Transaction" : "New Transaction"}
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 13 }}>
              {[["Description","desc","text","e.g. Swiggy Order"],["Amount (₹)","amount","number","e.g. 500"],["Date","date","date",""]].map(([label, key, type, ph]) => (
                <div key={key}>
                  <div style={{ fontSize: 9, color: P.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.1em" }}>{label}</div>
                  <input type={type} value={form[key]} placeholder={ph} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                    style={{ width: "100%", background: P.card, border: `1px solid ${P.border}`, borderRadius: 8, padding: "9px 13px", color: P.text, fontSize: 12 }} />
                </div>
              ))}
              <div>
                <div style={{ fontSize: 9, color: P.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.1em" }}>Category</div>
                <select value={form.cat} onChange={e => setForm(f => ({ ...f, cat: e.target.value }))}
                  style={{ width: "100%", background: P.card, border: `1px solid ${P.border}`, borderRadius: 8, padding: "9px 13px", color: P.text, fontSize: 12, cursor: "pointer" }}>
                  {CATS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <div style={{ fontSize: 9, color: P.muted, marginBottom: 5, textTransform: "uppercase", letterSpacing: "0.1em" }}>Type</div>
                <div style={{ display: "flex", gap: 8 }}>
                  {["expense", "income"].map(t => (
                    <div key={t} onClick={() => setForm(f => ({ ...f, type: t }))}
                      style={{ flex: 1, padding: "9px 0", textAlign: "center", borderRadius: 8, cursor: "pointer", textTransform: "capitalize", fontSize: 12, fontWeight: 500, transition: "all 0.15s",
                        border: `1px solid ${form.type === t ? (t === "income" ? P.mint : P.coral) : P.border}`,
                        background: form.type === t ? (t === "income" ? P.mintFade : P.coralFade) : "transparent",
                        color: form.type === t ? (t === "income" ? P.mint : P.coral) : P.muted,
                      }}>{t}</div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 18 }}>
              <button onClick={() => { setModal(false); setEditId(null); }}
                style={{ flex: 1, background: "transparent", border: `1px solid ${P.border}`, color: P.muted, borderRadius: 8, padding: "9px 0", fontSize: 12, cursor: "pointer" }}>
                Cancel
              </button>
              <button className="btn-g" onClick={submitForm}
                style={{ flex: 2, background: P.gold, color: P.bg, border: "none", borderRadius: 8, padding: "9px 0", fontSize: 12, fontWeight: 700, cursor: "pointer" }}>
                {editId ? "Save Changes" : "Add Transaction"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
