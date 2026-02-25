import { useState, useMemo, useCallback, useEffect, useRef } from "react";

// ============================================================
// INITIAL DATA — Seeded motorcycle dataset
// ============================================================
const SEED_MOTORCYCLES = [
  { id: "cbr1000rr-2023", manufacturer: "Honda", model: "CBR1000RR-R Fireblade", year: 2023, category: "Sport", engine_cc: 999, horsepower: 217, torque_nm: 113, weight_kg: 201, seat_height_mm: 830, fuel_capacity_l: 16.1, price_usd: 28500, top_speed_kph: 299, zero_to_100: 3.0, color: "#e63946", emoji: "🔴", imageUrl: "" },
  { id: "mt09-2023", manufacturer: "Yamaha", model: "MT-09", year: 2023, category: "Naked", engine_cc: 890, horsepower: 119, torque_nm: 93, weight_kg: 193, seat_height_mm: 825, fuel_capacity_l: 14, price_usd: 10299, top_speed_kph: 225, zero_to_100: 3.4, color: "#f4a261", emoji: "🟠", imageUrl: "" },
  { id: "gs1250-2023", manufacturer: "BMW", model: "R 1250 GS", year: 2023, category: "Adventure", engine_cc: 1254, horsepower: 136, torque_nm: 143, weight_kg: 249, seat_height_mm: 870, fuel_capacity_l: 20, price_usd: 18195, top_speed_kph: 220, zero_to_100: 3.8, color: "#2a9d8f", emoji: "🟢", imageUrl: "" },
  { id: "fat-boy-2023", manufacturer: "Harley-Davidson", model: "Fat Boy 114", year: 2023, category: "Cruiser", engine_cc: 1868, horsepower: 95, torque_nm: 161, weight_kg: 317, seat_height_mm: 675, fuel_capacity_l: 18.9, price_usd: 20499, top_speed_kph: 175, zero_to_100: 4.5, color: "#457b9d", emoji: "🔵", imageUrl: "" },
  { id: "ninja400-2023", manufacturer: "Kawasaki", model: "Ninja 400", year: 2023, category: "Sport", engine_cc: 399, horsepower: 45, torque_nm: 38, weight_kg: 167, seat_height_mm: 785, fuel_capacity_l: 14, price_usd: 5399, top_speed_kph: 180, zero_to_100: 4.8, color: "#06d6a0", emoji: "🟩", imageUrl: "" },
  { id: "panigale-v4-2023", manufacturer: "Ducati", model: "Panigale V4", year: 2023, category: "Sport", engine_cc: 1103, horsepower: 214, torque_nm: 124, weight_kg: 198, seat_height_mm: 830, fuel_capacity_l: 16, price_usd: 28395, top_speed_kph: 299, zero_to_100: 2.9, color: "#e63946", emoji: "🇮🇹", imageUrl: "" },
  { id: "africa-twin-2023", manufacturer: "Honda", model: "Africa Twin CRF1100L", year: 2023, category: "Adventure", engine_cc: 1084, horsepower: 102, torque_nm: 105, weight_kg: 226, seat_height_mm: 850, fuel_capacity_l: 24.2, price_usd: 14999, top_speed_kph: 210, zero_to_100: 4.2, color: "#264653", emoji: "🌍", imageUrl: "" },
  { id: "livewire-s2-2023", manufacturer: "Harley-Davidson", model: "LiveWire S2 Del Mar", year: 2023, category: "Electric", engine_cc: 0, horsepower: 80, torque_nm: 147, weight_kg: 186, seat_height_mm: 800, fuel_capacity_l: 0, price_usd: 15499, top_speed_kph: 177, zero_to_100: 3.5, color: "#8338ec", emoji: "⚡", imageUrl: "" },
];

// All possible spec fields with metadata
const SPEC_REGISTRY = {
  manufacturer:   { label: "Manufacturer",     type: "text",   unit: "",    group: "identity",  required: true  },
  model:          { label: "Model",             type: "text",   unit: "",    group: "identity",  required: true  },
  year:           { label: "Year",              type: "number", unit: "",    group: "identity",  required: true  },
  category:       { label: "Category",          type: "select", unit: "",    group: "identity",  required: true, options: ["Sport","Naked","Adventure","Cruiser","Touring","Electric"] },
  engine_cc:      { label: "Displacement",      type: "number", unit: "cc",  group: "engine",    required: true  },
  horsepower:     { label: "Horsepower",        type: "number", unit: "hp",  group: "engine",    required: true  },
  torque_nm:      { label: "Torque",            type: "number", unit: "Nm",  group: "engine",    required: true  },
  weight_kg:      { label: "Weight",            type: "number", unit: "kg",  group: "chassis",   required: true  },
  seat_height_mm: { label: "Seat Height",       type: "number", unit: "mm",  group: "chassis",   required: false },
  fuel_capacity_l:{ label: "Fuel Capacity",     type: "number", unit: "L",   group: "chassis",   required: false },
  price_usd:      { label: "Price (USD)",       type: "number", unit: "$",   group: "market",    required: true  },
  top_speed_kph:  { label: "Top Speed",         type: "number", unit: "kph", group: "perf",      required: false },
  zero_to_100:    { label: "0–100 kph",         type: "number", unit: "s",   group: "perf",      required: false },
  // Optional extras
  compression_ratio: { label: "Compression Ratio", type: "number", unit: ":1", group: "engine", required: false },
  bore_mm:        { label: "Bore",              type: "number", unit: "mm",  group: "engine",    required: false },
  stroke_mm:      { label: "Stroke",            type: "number", unit: "mm",  group: "engine",    required: false },
  wheelbase_mm:   { label: "Wheelbase",         type: "number", unit: "mm",  group: "chassis",   required: false },
  ground_clearance_mm: { label: "Ground Clearance", type: "number", unit: "mm", group: "chassis", required: false },
  tank_range_km:  { label: "Tank Range",        type: "number", unit: "km",  group: "perf",      required: false },
  warranty_years: { label: "Warranty",          type: "number", unit: "yrs", group: "market",    required: false },
};

const GROUP_COLORS = { identity: "#4a9eff", engine: "#f4a261", chassis: "#06d6a0", perf: "#e63946", market: "#a8dadc" };
const EMOJI_OPTIONS = ["🔴","🟠","🟡","🟢","🔵","🟣","⚫","⚡","🌍","🏍️","🇮🇹","🇯🇵","🇩🇪","🇺🇸","🏆","🔥"];
const COLOR_OPTIONS = ["#e63946","#f4a261","#06d6a0","#4a9eff","#457b9d","#8338ec","#264653","#2a9d8f","#a8dadc","#ffd700","#ff6b6b","#c77dff"];
const CATEGORIES = ["All","Sport","Naked","Adventure","Cruiser","Touring","Electric"];

// ============================================================
// COMPARISON ENGINE
// ============================================================
const ComparisonEngine = {
  powerToWeight: (bike) => bike.weight_kg > 0 ? +(bike.horsepower / bike.weight_kg).toFixed(3) : 0,
  performanceIndex: (bike) => {
    const ptw = ComparisonEngine.powerToWeight(bike);
    const accel = bike.zero_to_100 ? (10 - bike.zero_to_100) * 10 : 0;
    const torqueScore = bike.torque_nm / 2;
    return +(ptw * 100 + accel + torqueScore).toFixed(1);
  },
  generateMatrix: (bikes) => {
    const numericSpecs = Object.entries(SPEC_REGISTRY)
      .filter(([k, v]) => v.type === "number" && k !== "year" && bikes.some(b => b[k] !== undefined && b[k] !== null))
      .map(([key, meta]) => ({ key, ...meta, higherBetter: !["weight_kg","seat_height_mm","zero_to_100","price_usd"].includes(key) }));

    return numericSpecs.map((m) => {
      const values = bikes.map((b) => ({ bikeId: b.id, value: b[m.key] ?? null }));
      const nums = values.filter(v => v.value !== null).map(v => v.value);
      if (!nums.length) return null;
      const best = m.higherBetter ? Math.max(...nums) : Math.min(...nums);
      const worst = m.higherBetter ? Math.min(...nums) : Math.max(...nums);
      return { ...m, values, best, worst };
    }).filter(Boolean);
  },
};

// ============================================================
// FILTER ENGINE
// ============================================================
const FilterEngine = {
  apply: (bikes, filters) => {
    let r = bikes;
    if (filters.category && filters.category !== "All") r = r.filter(b => b.category === filters.category);
    if (filters.search) { const q = filters.search.toLowerCase(); r = r.filter(b => `${b.manufacturer} ${b.model}`.toLowerCase().includes(q)); }
    return r;
  },
};

// ============================================================
// AI ANALYSIS MODULE
// ============================================================
const AIAnalysisModule = {
  intentMap: {
    city:      { label: "City Commuting",        highlights: ["weight_kg","torque_nm","seat_height_mm","price_usd"],       prompt: "Focus on: low weight, strong low-end torque, accessible seat height, affordability" },
    touring:   { label: "Long Distance Touring",  highlights: ["fuel_capacity_l","torque_nm","weight_kg","seat_height_mm"], prompt: "Focus on: large fuel tank for range, sustained torque for highway, manageable weight" },
    track:     { label: "Track / Performance",    highlights: ["horsepower","weight_kg","zero_to_100","top_speed_kph"],     prompt: "Focus on: maximum horsepower, power-to-weight ratio, acceleration, top speed" },
    beginner:  { label: "Beginner Friendly",      highlights: ["seat_height_mm","weight_kg","horsepower","price_usd"],      prompt: "Focus on: low seat height, lighter weight, manageable power, affordable price" },
    commuting: { label: "Daily Commuting",        highlights: ["fuel_capacity_l","weight_kg","price_usd","torque_nm"],      prompt: "Focus on: fuel efficiency/range, light weight for traffic, low cost, usable torque" },
  },
  detectIntent: (text) => {
    const l = text.toLowerCase();
    if (/city|urban|traffic|lane/.test(l)) return "city";
    if (/tour|long|highway|distance/.test(l)) return "touring";
    if (/track|fast|race|performance/.test(l)) return "track";
    if (/begin|learn|first|new rider|starter/.test(l)) return "beginner";
    if (/commut|daily|work|every/.test(l)) return "commuting";
    return "track";
  },
};

// ============================================================
// STORAGE (in-memory + localStorage simulation via useState)
// ============================================================
function useMotorcycleDB() {
  const [bikes, setBikes] = useState(() => {
    try {
      const saved = sessionStorage.getItem("motospec_db");
      return saved ? JSON.parse(saved) : SEED_MOTORCYCLES;
    } catch { return SEED_MOTORCYCLES; }
  });

  const save = (updated) => {
    setBikes(updated);
    try { sessionStorage.setItem("motospec_db", JSON.stringify(updated)); } catch {}
  };

  const addBike = (bike) => save([...bikes, { ...bike, id: bike.id || `${bike.manufacturer}-${bike.model}-${bike.year}`.toLowerCase().replace(/\s+/g, "-") }]);
  const updateBike = (id, patch) => save(bikes.map(b => b.id === id ? { ...b, ...patch } : b));
  const deleteBike = (id) => save(bikes.filter(b => b.id !== id));
  const addSpecToBike = (id, specKey, value) => updateBike(id, { [specKey]: value });
  const removeSpecFromBike = (id, specKey) => {
    const meta = SPEC_REGISTRY[specKey];
    if (meta?.required) return false;
    save(bikes.map(b => { if (b.id !== id) return b; const { [specKey]: _, ...rest } = b; return rest; }));
    return true;
  };

  return { bikes, addBike, updateBike, deleteBike, addSpecToBike, removeSpecFromBike };
}

// ============================================================
// SHARED UI PRIMITIVES
// ============================================================
const token = {
  bg0: "#080808", bg1: "#0f0f0f", bg2: "#141414", bg3: "#1a1a1a",
  border: "#222", borderHover: "#333",
  text0: "#f0f0f0", text1: "#aaa", text2: "#666", text3: "#444",
  green: "#06d6a0", red: "#e63946", blue: "#4a9eff", orange: "#f4a261", purple: "#8338ec",
  font: "'IBM Plex Mono', monospace", fontDisplay: "'Bebas Neue', sans-serif",
};

const Input = ({ value, onChange, placeholder, type = "text", style = {} }) => (
  <input
    type={type}
    value={value ?? ""}
    onChange={e => onChange(e.target.value)}
    placeholder={placeholder}
    style={{ background: token.bg2, border: `1px solid ${token.border}`, borderRadius: 6, padding: "8px 12px", color: token.text0, fontSize: 12, outline: "none", fontFamily: token.font, width: "100%", ...style }}
  />
);

const Select = ({ value, onChange, options, style = {} }) => (
  <select
    value={value ?? ""}
    onChange={e => onChange(e.target.value)}
    style={{ background: token.bg2, border: `1px solid ${token.border}`, borderRadius: 6, padding: "8px 12px", color: token.text0, fontSize: 12, outline: "none", fontFamily: token.font, width: "100%", ...style }}
  >
    {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
  </select>
);

const Btn = ({ children, onClick, variant = "ghost", disabled, style = {} }) => {
  const variants = {
    ghost:   { bg: "transparent", color: token.text2, border: `1px solid ${token.border}` },
    primary: { bg: token.green, color: "#000", border: "none" },
    danger:  { bg: "transparent", color: token.red, border: `1px solid ${token.red}` },
    soft:    { bg: token.bg2, color: token.text1, border: `1px solid ${token.border}` },
  };
  const v = variants[variant];
  return (
    <button onClick={onClick} disabled={disabled} style={{ background: v.bg, color: v.color, border: v.border, borderRadius: 6, padding: "7px 14px", fontSize: 11, fontWeight: 700, cursor: disabled ? "not-allowed" : "pointer", fontFamily: token.font, textTransform: "uppercase", letterSpacing: 1, opacity: disabled ? 0.4 : 1, transition: "all 0.15s", ...style }}>
      {children}
    </button>
  );
};

const Tag = ({ children, color = token.text2 }) => (
  <span style={{ background: color + "15", border: `1px solid ${color}40`, borderRadius: 4, padding: "2px 8px", fontSize: 10, color, textTransform: "uppercase", letterSpacing: 1 }}>{children}</span>
);

const Modal = ({ open, onClose, title, children, width = 600 }) => {
  if (!open) return null;
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.85)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 24 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: token.bg1, border: `1px solid ${token.border}`, borderRadius: 12, width, maxWidth: "100%", maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column" }}>
        <div style={{ padding: "16px 20px", borderBottom: `1px solid ${token.border}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div style={{ fontFamily: token.fontDisplay, fontSize: 22, letterSpacing: 3 }}>{title}</div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: token.text2, cursor: "pointer", fontSize: 20, fontFamily: token.font }}>×</button>
        </div>
        <div style={{ padding: 20, overflowY: "auto", flex: 1 }}>{children}</div>
      </div>
    </div>
  );
};

// ============================================================
// ADMIN — AI SPEC FETCHER
// ============================================================
function AISpecFetcher({ onComplete }) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [error, setError] = useState(null);

  const fetch_ = async () => {
    if (!query.trim()) return;
    setLoading(true); setError(null); setPreview(null);

    const prompt = `You are a motorcycle specifications database assistant. The user wants to add this motorcycle: "${query}"

Return ONLY a valid JSON object (no markdown, no extra text, no backticks) with these exact fields:
{
  "manufacturer": string,
  "model": string,
  "year": number,
  "category": one of ["Sport","Naked","Adventure","Cruiser","Touring","Electric"],
  "engine_cc": number (0 for electric),
  "horsepower": number,
  "torque_nm": number,
  "weight_kg": number,
  "seat_height_mm": number,
  "fuel_capacity_l": number (0 for electric),
  "price_usd": number,
  "top_speed_kph": number or null,
  "zero_to_100": number or null,
  "compression_ratio": number or null,
  "bore_mm": number or null,
  "stroke_mm": number or null,
  "wheelbase_mm": number or null,
  "ground_clearance_mm": number or null,
  "color": one of ["#e63946","#f4a261","#06d6a0","#4a9eff","#457b9d","#8338ec","#264653","#2a9d8f","#ffd700"],
  "emoji": pick the most fitting from ["🔴","🟠","🟡","🟢","🔵","🟣","⚡","🌍","🏍️","🔥"]
}

Use your training knowledge of real motorcycle specifications. If year is not specified, use the most recent model year you know. Be precise and accurate.`;

    try {
      const res = await fetch("/api/anthropic/v1/messages", {
        method: "POST",
        headers: {
  "Content-Type": "application/json",
  "x-api-key": import.meta.env.VITE_ANTHROPIC_KEY,
  "anthropic-version": "2023-06-01",
  "anthropic-dangerous-direct-browser-access": "true",
},
        body: JSON.stringify({ model: "claude-sonnet-4-5", max_tokens: 1000, messages: [{ role: "user", content: prompt }] }),
      });
      const data = await res.json();
      const text = data.content?.map(c => c.text || "").join("") || "";
      const clean = text.replace(/```json|```/g, "").trim();
      const parsed = JSON.parse(clean);
      parsed.id = `${parsed.manufacturer}-${parsed.model}-${parsed.year}`.toLowerCase().replace(/[\s\/]+/g, "-");
      parsed.imageUrl = "";
      setPreview(parsed);
    } catch (e) {
      setError("Could not parse spec data. Try being more specific (e.g. '2024 Yamaha R1')");
    } finally { setLoading(false); }
  };

  return (
    <div>
      <div style={{ fontSize: 11, color: token.text2, marginBottom: 12, textTransform: "uppercase", letterSpacing: 2 }}>
        🤖 AI Auto-Fill from Spec Knowledge
      </div>
      <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
        <Input value={query} onChange={setQuery} placeholder="e.g. '2024 Yamaha R1' or 'KTM 390 Duke'" style={{ flex: 1 }} />
        <Btn variant="primary" onClick={fetch_} disabled={loading || !query.trim()}>
          {loading ? "..." : "FETCH"}
        </Btn>
      </div>
      {error && <div style={{ fontSize: 11, color: token.red, background: token.red + "10", padding: "8px 12px", borderRadius: 6, marginBottom: 12 }}>{error}</div>}
      {preview && (
        <div style={{ background: token.bg2, border: `1px solid ${token.green}40`, borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 11, color: token.green, marginBottom: 12, textTransform: "uppercase", letterSpacing: 2 }}>
            ✓ Spec Sheet Retrieved — Review Before Adding
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 16px", fontSize: 12, marginBottom: 16 }}>
            {Object.entries(SPEC_REGISTRY).filter(([k]) => preview[k] !== undefined && preview[k] !== null).map(([k, meta]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between" }}>
                <span style={{ color: token.text2 }}>{meta.label}</span>
                <span style={{ color: token.text0, fontWeight: 600 }}>{preview[k]} {meta.unit}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 8 }}>
            <Btn variant="primary" onClick={() => onComplete(preview)}>ADD TO DATABASE →</Btn>
            <Btn variant="ghost" onClick={() => setPreview(null)}>DISCARD</Btn>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================
// ADMIN — BIKE EDITOR MODAL
// ============================================================
function BikeEditorModal({ bike, open, onClose, onSave, onDelete, mode }) {
  const [form, setForm] = useState(bike || {});
  const [activeTab, setActiveTab] = useState("specs");
  const [newSpecKey, setNewSpecKey] = useState("");
  const [removeConfirm, setRemoveConfirm] = useState(null);

  useEffect(() => { setForm(bike || {}); }, [bike]);

  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const handleSave = () => { onSave(form); onClose(); };

  const availableExtras = Object.entries(SPEC_REGISTRY)
    .filter(([k, v]) => !v.required && form[k] === undefined)
    .map(([k, v]) => ({ value: k, label: `${v.label} (${v.unit})` }));

  const presentExtras = Object.entries(SPEC_REGISTRY)
    .filter(([k, v]) => !v.required && form[k] !== undefined);

  const groups = ["identity", "engine", "chassis", "perf", "market"];

  return (
    <Modal open={open} onClose={onClose} title={mode === "create" ? "ADD BIKE" : "EDIT BIKE"} width={680}>
      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 20, borderBottom: `1px solid ${token.border}`, paddingBottom: 12 }}>
        {["specs", "visual", "extras"].map(tab => (
          <button key={tab} onClick={() => setActiveTab(tab)}
            style={{ background: activeTab === tab ? token.text0 : "transparent", color: activeTab === tab ? token.bg0 : token.text2, border: `1px solid ${activeTab === tab ? token.text0 : token.border}`, borderRadius: 6, padding: "5px 14px", fontSize: 11, fontWeight: 700, cursor: "pointer", fontFamily: token.font, textTransform: "uppercase", letterSpacing: 1 }}>
            {tab === "specs" ? "📊 Specs" : tab === "visual" ? "🎨 Visual" : "➕ Extra Specs"}
          </button>
        ))}
      </div>

      {activeTab === "specs" && (
        <div>
          {groups.map(group => {
            const fields = Object.entries(SPEC_REGISTRY).filter(([, v]) => v.group === group && (v.required || form[Object.keys(SPEC_REGISTRY).find(k => SPEC_REGISTRY[k].group === group)] !== undefined));
            const groupFields = Object.entries(SPEC_REGISTRY).filter(([, v]) => v.group === group && v.required);
            if (!groupFields.length) return null;
            return (
              <div key={group} style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 10, color: GROUP_COLORS[group], textTransform: "uppercase", letterSpacing: 3, marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: GROUP_COLORS[group], display: "inline-block" }} />
                  {group}
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                  {groupFields.map(([k, meta]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: token.text2, marginBottom: 4 }}>{meta.label} {meta.unit && <span style={{ color: token.text3 }}>({meta.unit})</span>}</div>
                      {meta.type === "select" ? (
                        <Select value={form[k]} onChange={v => set(k, v)} options={meta.options} />
                      ) : (
                        <Input type={meta.type} value={form[k]} onChange={v => set(k, meta.type === "number" ? (v === "" ? "" : +v) : v)} placeholder={meta.label} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {activeTab === "visual" && (
        <div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: token.text2, marginBottom: 8, textTransform: "uppercase", letterSpacing: 2 }}>Card Color</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {COLOR_OPTIONS.map(c => (
                <button key={c} onClick={() => set("color", c)} style={{ width: 32, height: 32, borderRadius: 6, background: c, border: form.color === c ? `3px solid ${token.text0}` : "2px solid transparent", cursor: "pointer", transition: "all 0.15s" }} />
              ))}
            </div>
          </div>
          <div style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 10, color: token.text2, marginBottom: 8, textTransform: "uppercase", letterSpacing: 2 }}>Emoji</div>
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              {EMOJI_OPTIONS.map(e => (
                <button key={e} onClick={() => set("emoji", e)} style={{ width: 36, height: 36, borderRadius: 6, background: form.emoji === e ? token.bg3 : token.bg2, border: `1px solid ${form.emoji === e ? token.text0 : token.border}`, cursor: "pointer", fontSize: 20 }}>{e}</button>
              ))}
            </div>
          </div>
          <div>
            <div style={{ fontSize: 10, color: token.text2, marginBottom: 8, textTransform: "uppercase", letterSpacing: 2 }}>Image URL (optional)</div>
            <Input value={form.imageUrl} onChange={v => set("imageUrl", v)} placeholder="https://..." />
            <div style={{ fontSize: 10, color: token.text3, marginTop: 4 }}>Leave blank to use emoji placeholder</div>
            {form.imageUrl && (
              <div style={{ marginTop: 10, borderRadius: 8, overflow: "hidden", border: `1px solid ${token.border}`, height: 120, background: token.bg2, display: "flex", alignItems: "center", justifyContent: "center" }}>
                <img src={form.imageUrl} alt="" style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                  onError={e => { e.target.style.display = "none"; }} />
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === "extras" && (
        <div>
          {/* Existing extras */}
          {presentExtras.length > 0 && (
            <div style={{ marginBottom: 20 }}>
              <div style={{ fontSize: 10, color: token.text2, textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>Active Extra Specs</div>
              {presentExtras.map(([k, meta]) => (
                <div key={k} style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8, background: token.bg2, borderRadius: 6, padding: "8px 12px" }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 10, color: GROUP_COLORS[meta.group], textTransform: "uppercase", letterSpacing: 1 }}>{meta.label}</div>
                    <Input type={meta.type} value={form[k]} onChange={v => set(k, +v)} style={{ marginTop: 4 }} />
                  </div>
                  {removeConfirm === k ? (
                    <div style={{ display: "flex", gap: 4 }}>
                      <Btn variant="danger" onClick={() => { const { [k]: _, ...rest } = form; setForm(rest); setRemoveConfirm(null); }} style={{ padding: "4px 8px" }}>REMOVE</Btn>
                      <Btn variant="ghost" onClick={() => setRemoveConfirm(null)} style={{ padding: "4px 8px" }}>CANCEL</Btn>
                    </div>
                  ) : (
                    <button onClick={() => setRemoveConfirm(k)} style={{ background: "none", border: "none", color: token.text3, cursor: "pointer", fontSize: 16 }}>✕</button>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Add new spec */}
          {availableExtras.length > 0 && (
            <div>
              <div style={{ fontSize: 10, color: token.text2, textTransform: "uppercase", letterSpacing: 2, marginBottom: 10 }}>Add Spec</div>
              <div style={{ display: "flex", gap: 8 }}>
                <Select value={newSpecKey} onChange={setNewSpecKey}
                  options={[{ value: "", label: "Select a spec to add..." }, ...availableExtras]} style={{ flex: 1 }} />
                <Btn variant="soft" onClick={() => { if (newSpecKey) { set(newSpecKey, 0); setNewSpecKey(""); } }} disabled={!newSpecKey}>ADD</Btn>
              </div>
            </div>
          )}

          {availableExtras.length === 0 && presentExtras.length === 0 && (
            <div style={{ fontSize: 12, color: token.text3, textAlign: "center", padding: 24 }}>All available specs are already added.</div>
          )}
        </div>
      )}

      {/* Footer actions */}
      <div style={{ display: "flex", gap: 8, justifyContent: "space-between", marginTop: 20, paddingTop: 16, borderTop: `1px solid ${token.border}` }}>
        <div>
          {mode === "edit" && onDelete && (
            <Btn variant="danger" onClick={() => { onDelete(); onClose(); }}>🗑 DELETE BIKE</Btn>
          )}
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="ghost" onClick={onClose}>CANCEL</Btn>
          <Btn variant="primary" onClick={handleSave}>
            {mode === "create" ? "ADD BIKE →" : "SAVE CHANGES →"}
          </Btn>
        </div>
      </div>
    </Modal>
  );
}

// ============================================================
// ADMIN — DASHBOARD VIEW
// ============================================================
function AdminDashboard({ db, onClose }) {
  const { bikes, addBike, updateBike, deleteBike } = db;
  const [editingBike, setEditingBike] = useState(null);
  const [editorMode, setEditorMode] = useState("edit");
  const [showAddModal, setShowAddModal] = useState(false);
  const [addMode, setAddMode] = useState("manual"); // manual | ai
  const [newBikeTemplate, setNewBikeTemplate] = useState(null);
  const [search, setSearch] = useState("");

  const filtered = bikes.filter(b => `${b.manufacturer} ${b.model}`.toLowerCase().includes(search.toLowerCase()));

  const openCreate = (prefill = null) => {
    setNewBikeTemplate(prefill || { manufacturer: "", model: "", year: 2024, category: "Sport", engine_cc: 0, horsepower: 0, torque_nm: 0, weight_kg: 0, price_usd: 0, color: "#4a9eff", emoji: "🏍️", imageUrl: "" });
    setEditorMode("create");
    setShowAddModal(false);
  };

  const handleAIFetched = (data) => { openCreate(data); };

  const handleSave = (form) => {
    if (editorMode === "create") addBike(form);
    else updateBike(form.id, form);
    setEditingBike(null);
  };

  return (
    <div style={{ background: token.bg0, minHeight: "100vh", fontFamily: token.font }}>
      {/* Admin Header */}
      <div style={{ background: token.bg1, borderBottom: `1px solid ${token.border}`, padding: "0 24px", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <div style={{ fontFamily: token.fontDisplay, fontSize: 26, letterSpacing: 4 }}>
            MOTO<span style={{ color: token.green }}>SPEC</span>
          </div>
          <div style={{ background: token.orange + "20", border: `1px solid ${token.orange}`, borderRadius: 20, padding: "2px 10px", fontSize: 10, color: token.orange, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2 }}>
            ADMIN
          </div>
        </div>
        <div style={{ display: "flex", gap: 8 }}>
          <Btn variant="ghost" onClick={onClose}>← EXIT ADMIN</Btn>
          <Btn variant="soft" onClick={() => setShowAddModal(true)}>+ ADD BIKE</Btn>
        </div>
      </div>

      <div style={{ maxWidth: 1200, margin: "0 auto", padding: 24 }}>
        {/* Stats bar */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Total Bikes", value: bikes.length, color: token.blue },
            { label: "Categories", value: [...new Set(bikes.map(b => b.category))].length, color: token.green },
            { label: "Avg HP", value: Math.round(bikes.reduce((s, b) => s + b.horsepower, 0) / bikes.length), color: token.orange },
            { label: "Avg Price", value: "$" + Math.round(bikes.reduce((s, b) => s + b.price_usd, 0) / bikes.length / 1000) + "k", color: token.purple },
          ].map(s => (
            <div key={s.label} style={{ background: token.bg1, border: `1px solid ${token.border}`, borderRadius: 10, padding: "16px 20px" }}>
              <div style={{ fontSize: 11, color: token.text2, textTransform: "uppercase", letterSpacing: 2 }}>{s.label}</div>
              <div style={{ fontSize: 28, fontFamily: token.fontDisplay, letterSpacing: 2, color: s.color, marginTop: 4 }}>{s.value}</div>
            </div>
          ))}
        </div>

        {/* Search */}
        <div style={{ marginBottom: 16 }}>
          <Input value={search} onChange={setSearch} placeholder="Search bikes..." style={{ maxWidth: 320 }} />
        </div>

        {/* Bike list */}
        <div style={{ background: token.bg1, border: `1px solid ${token.border}`, borderRadius: 10, overflow: "hidden" }}>
          <div style={{ padding: "12px 20px", borderBottom: `1px solid ${token.border}`, display: "grid", gridTemplateColumns: "40px 1fr 80px 80px 80px 80px 80px 80px", gap: 12, fontSize: 10, color: token.text3, textTransform: "uppercase", letterSpacing: 2 }}>
            <div></div><div>Bike</div><div>Cat</div><div>HP</div><div>CC</div><div>kg</div><div>Price</div><div>Actions</div>
          </div>
          {filtered.map((bike, i) => (
            <div key={bike.id} style={{ padding: "12px 20px", borderBottom: `1px solid ${token.bg3}`, display: "grid", gridTemplateColumns: "40px 1fr 80px 80px 80px 80px 80px 80px", gap: 12, alignItems: "center", transition: "background 0.15s" }}
              onMouseEnter={e => e.currentTarget.style.background = token.bg2}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              <div style={{ fontSize: 22 }}>{bike.emoji}</div>
              <div>
                <div style={{ fontSize: 12, color: token.text0, fontWeight: 600 }}>{bike.manufacturer} {bike.model}</div>
                <div style={{ fontSize: 10, color: token.text3 }}>{bike.year} · {bike.id}</div>
              </div>
              <div><Tag color={GROUP_COLORS.identity}>{bike.category}</Tag></div>
              <div style={{ fontSize: 12, color: token.text1 }}>{bike.horsepower}</div>
              <div style={{ fontSize: 12, color: token.text1 }}>{bike.engine_cc || "E"}</div>
              <div style={{ fontSize: 12, color: token.text1 }}>{bike.weight_kg}</div>
              <div style={{ fontSize: 12, color: token.blue }}>${(bike.price_usd / 1000).toFixed(1)}k</div>
              <div>
                <Btn variant="soft" onClick={() => { setEditingBike(bike); setEditorMode("edit"); }} style={{ padding: "4px 10px", fontSize: 10 }}>EDIT</Btn>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add bike modal — choose method */}
      <Modal open={showAddModal} onClose={() => setShowAddModal(false)} title="ADD NEW BIKE" width={560}>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
          {[
            { mode: "manual", icon: "📝", title: "Manual Entry", desc: "Fill in specs yourself using the spec form" },
            { mode: "ai", icon: "🤖", title: "AI Auto-Fill", desc: "Tell Claude the bike model and it fills the specs" },
          ].map(opt => (
            <button key={opt.mode} onClick={() => setAddMode(opt.mode)}
              style={{ background: addMode === opt.mode ? token.green + "15" : token.bg2, border: `2px solid ${addMode === opt.mode ? token.green : token.border}`, borderRadius: 10, padding: 16, cursor: "pointer", textAlign: "left", fontFamily: token.font, transition: "all 0.15s" }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{opt.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: token.text0, marginBottom: 4 }}>{opt.title}</div>
              <div style={{ fontSize: 11, color: token.text2 }}>{opt.desc}</div>
            </button>
          ))}
        </div>
        {addMode === "ai" && <AISpecFetcher onComplete={handleAIFetched} />}
        {addMode === "manual" && (
          <Btn variant="primary" onClick={() => openCreate()}>OPEN BLANK FORM →</Btn>
        )}
      </Modal>

      {/* Edit / Create modal */}
      <BikeEditorModal
        bike={editorMode === "create" ? newBikeTemplate : editingBike}
        open={editingBike !== null || (editorMode === "create" && newBikeTemplate !== null)}
        onClose={() => { setEditingBike(null); setNewBikeTemplate(null); }}
        onSave={handleSave}
        onDelete={editingBike ? () => deleteBike(editingBike.id) : null}
        mode={editorMode}
      />
    </div>
  );
}

// ============================================================
// BROWSE VIEW
// ============================================================
function BikeCard({ bike, isSelected, onToggle, selectionIndex }) {
  const ptw = ComparisonEngine.powerToWeight(bike);
  const perf = ComparisonEngine.performanceIndex(bike);
  return (
    <div onClick={() => onToggle(bike)}
      style={{ border: isSelected ? `2px solid ${bike.color}` : `2px solid ${token.border}`, background: isSelected ? bike.color + "12" : token.bg1, borderRadius: 12, padding: 20, cursor: "pointer", transition: "all 0.2s", position: "relative", fontFamily: token.font }}>
      {isSelected && (
        <div style={{ position: "absolute", top: 10, right: 10, background: bike.color, color: "#fff", borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700 }}>#{selectionIndex + 1}</div>
      )}
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
        {bike.imageUrl ? (
          <img src={bike.imageUrl} alt={bike.model} style={{ width: 48, height: 36, objectFit: "contain", borderRadius: 6, background: token.bg2 }}
            onError={e => { e.target.style.display = "none"; e.target.nextSibling.style.display = "block"; }} />
        ) : null}
        <span style={{ fontSize: 28, display: bike.imageUrl ? "none" : "block" }}>{bike.emoji}</span>
        <div>
          <div style={{ fontSize: 10, color: token.text3, textTransform: "uppercase", letterSpacing: 2 }}>{bike.manufacturer} · {bike.year}</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: token.text0 }}>{bike.model}</div>
        </div>
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "6px 16px", fontSize: 12, color: token.text1 }}>
        {[["HP", `${bike.horsepower} hp`], ["Torque", `${bike.torque_nm} Nm`], ["Weight", `${bike.weight_kg} kg`], ["CC", bike.engine_cc === 0 ? "Electric" : `${bike.engine_cc}`]].map(([k, v]) => (
          <div key={k}><span style={{ color: token.text3 }}>{k} </span><span style={{ color: token.text0, fontWeight: 600 }}>{v}</span></div>
        ))}
      </div>
      <div style={{ marginTop: 12, paddingTop: 12, borderTop: `1px solid ${token.bg3}`, display: "flex", justifyContent: "space-between", fontSize: 11, color: token.text3 }}>
        <span>P/W <span style={{ color: bike.color, fontWeight: 700 }}>{ptw}</span></span>
        <span>PERF <span style={{ color: bike.color, fontWeight: 700 }}>{perf}</span></span>
        <span style={{ color: token.blue }}>${bike.price_usd.toLocaleString()}</span>
      </div>
      <div style={{ marginTop: 8 }}>
        <Tag color={GROUP_COLORS.identity}>{bike.category}</Tag>
      </div>
    </div>
  );
}

// ============================================================
// COMPARE VIEW
// ============================================================
function ComparisonTable({ bikes, aiHighlights }) {
  const matrix = useMemo(() => ComparisonEngine.generateMatrix(bikes), [bikes]);
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontFamily: token.font }}>
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "12px 16px", fontSize: 10, color: token.text3, textTransform: "uppercase", letterSpacing: 2, borderBottom: `1px solid ${token.border}`, minWidth: 180 }}>Specification</th>
            {bikes.map(b => (
              <th key={b.id} style={{ textAlign: "center", padding: "12px 16px", borderBottom: `2px solid ${b.color}`, minWidth: 120 }}>
                <div style={{ fontSize: 22 }}>{b.emoji}</div>
                <div style={{ fontSize: 10, color: token.text2, fontWeight: 400 }}>{b.manufacturer}</div>
                <div style={{ fontSize: 12, color: token.text0, fontWeight: 700 }}>{b.model}</div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {matrix.map(row => {
            const isAI = aiHighlights?.includes(row.key);
            return (
              <tr key={row.key} style={{ background: isAI ? "#1a2a1a" : "transparent", borderLeft: isAI ? `3px solid ${token.green}` : `3px solid transparent` }}>
                <td style={{ padding: "9px 16px", fontSize: 11, color: isAI ? token.green : token.text2, borderBottom: `1px solid ${token.bg3}` }}>
                  {isAI && <span style={{ marginRight: 6 }}>⚡</span>}
                  {row.label}
                  <span style={{ fontSize: 10, color: token.text3, marginLeft: 4 }}>({row.unit})</span>
                </td>
                {row.values.map(v => {
                  const isBest = v.value !== null && v.value === row.best;
                  const isWorst = v.value !== null && v.value === row.worst && bikes.length > 1;
                  return (
                    <td key={v.bikeId} style={{ textAlign: "center", padding: "9px 16px", borderBottom: `1px solid ${token.bg3}`, fontSize: 13, fontWeight: isBest ? 700 : 400, color: isBest ? token.green : isWorst ? token.red : token.text0, background: isBest ? token.green + "10" : isWorst ? token.red + "10" : "transparent" }}>
                      {v.value === null ? <span style={{ color: token.text3 }}>—</span> : row.key === "price_usd" ? `$${v.value.toLocaleString()}` : v.value}
                      {isBest && bikes.length > 1 && <span style={{ fontSize: 9, marginLeft: 4 }}>▲</span>}
                    </td>
                  );
                })}
              </tr>
            );
          })}
          {/* Derived metrics */}
          {[
            { label: "Power / Weight", unit: "hp/kg", fn: ComparisonEngine.powerToWeight, color: token.blue },
            { label: "Performance Index", unit: "composite", fn: ComparisonEngine.performanceIndex, color: token.purple },
          ].map(d => {
            const vals = bikes.map(d.fn);
            const best = Math.max(...vals);
            return (
              <tr key={d.label} style={{ background: token.bg0 }}>
                <td style={{ padding: "9px 16px", fontSize: 11, color: d.color, borderBottom: `1px solid ${token.bg3}` }}>{d.label} <span style={{ fontSize: 10, color: token.text3 }}>({d.unit})</span></td>
                {bikes.map((b, i) => {
                  const val = vals[i];
                  return <td key={b.id} style={{ textAlign: "center", padding: "9px 16px", borderBottom: `1px solid ${token.bg3}`, fontSize: 13, fontWeight: val === best ? 700 : 400, color: val === best ? token.green : token.text0 }}>{val}</td>;
                })}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function AIAnalysisPanel({ bikes, onAnalysisComplete }) {
  
  
  
  const [intent, setIntent] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  

  const runAnalysis = async () => {
    if (!intent.trim() || bikes.length < 2) return;
    setLoading(true); setError(null); setResult(null);
    const intentKey = AIAnalysisModule.detectIntent(intent);
    const cfg = AIAnalysisModule.intentMap[intentKey];

    const bikesSummary = bikes.map(b =>
      `${b.manufacturer} ${b.model} (${b.year}): ${b.horsepower}hp, ${b.torque_nm}Nm, ${b.weight_kg}kg, seat ${b.seat_height_mm}mm, fuel ${b.fuel_capacity_l}L, P/W ${ComparisonEngine.powerToWeight(b)}, 0-100 in ${b.zero_to_100 ?? "?"}s, $${b.price_usd.toLocaleString()}, ${b.category}`
    ).join("\n");

    const prompt = `You are a motorcycle expert. Use case: "${intent}" (detected: ${cfg.label}). ${cfg.prompt}

Bikes:
${bikesSummary}

Respond ONLY with JSON (no markdown):
{"detectedUseCase":"${cfg.label}","ranking":["best model first"],"winner":"best model","highlightedSpecs":["spec_key1"],"explanation":"2-3 sentence expert analysis why the ranking is this way for the use case","tradeoffs":["main tradeoff for 1st pick","main tradeoff for 2nd pick"]}`;

    try {
  const res = await fetch("/api/anthropic/v1/messages", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": import.meta.env.VITE_ANTHROPIC_KEY,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-4-5",
      max_tokens: 800,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  
  // ADD THESE TWO LINES
  const data = await res.json();
  console.log("Full response:", JSON.stringify(data));
  
  const text = data.content?.map(c => c.text || "").join("") || "";
  const parsed = JSON.parse(text.replace(/```json|```/g, "").trim());
  setResult(parsed);
  onAnalysisComplete?.(parsed.highlightedSpecs || []);
} catch(e) {
  console.log("Catch error:", e);
  setError("Analysis failed. Try again.");
}
    finally { setLoading(false); }
  };

  const quickIntents = ["City commuting", "Track performance", "Long touring", "Best for beginners", "Daily commuter"];

  return (
    <div style={{ background: token.bg1, border: `1px solid #1e3a1e`, borderRadius: 12, padding: 24, fontFamily: token.font }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
        <span style={{ fontSize: 20 }}>🤖</span>
        <div>
          <div style={{ fontSize: 12, color: token.green, fontWeight: 700, textTransform: "uppercase", letterSpacing: 2 }}>AI Spec Intelligence</div>
          <div style={{ fontSize: 10, color: token.text3 }}>{bikes.length < 2 ? "Select 2+ bikes" : `Analyzing ${bikes.length} bikes`}</div>
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 10 }}>
        {quickIntents.map(q => (
          <button key={q} onClick={() => setIntent(q)} style={{ background: intent === q ? token.green + "20" : token.bg2, border: `1px solid ${intent === q ? token.green : token.border}`, color: intent === q ? token.green : token.text2, borderRadius: 20, padding: "4px 12px", fontSize: 10, cursor: "pointer", fontFamily: token.font }}>{q}</button>
        ))}
      </div>
      <div style={{ display: "flex", gap: 8 }}>
        <input value={intent} onChange={e => setIntent(e.target.value)} onKeyDown={e => e.key === "Enter" && runAnalysis()} placeholder="What are you using the bike for?" style={{ flex: 1, background: token.bg2, border: `1px solid ${token.border}`, borderRadius: 8, padding: "9px 14px", color: token.text0, fontSize: 12, outline: "none", fontFamily: token.font }} />
        <Btn variant="primary" onClick={runAnalysis} disabled={loading || bikes.length < 2 || !intent.trim()}>{loading ? "..." : "ANALYZE →"}</Btn>
      </div>
      {error && <div style={{ color: token.red, fontSize: 11, padding: "8px 12px", background: token.red + "10", borderRadius: 6, marginTop: 12 }}>{error}</div>}
      {loading && <div style={{ textAlign: "center", padding: 20, color: token.green, fontSize: 11 }}>⚡ Processing spec intelligence...</div>}
      {result && (
        <div style={{ marginTop: 16, background: "#0d1a0d", border: `1px solid #1e3a1e`, borderRadius: 8, padding: 16 }}>
          <div style={{ fontSize: 10, color: token.green, textTransform: "uppercase", letterSpacing: 2, marginBottom: 12 }}>Analysis for: {result.detectedUseCase}</div>
          <div style={{ marginBottom: 12 }}>
            {result.ranking?.map((name, i) => (
              <span key={name} style={{ marginRight: 10 }}>
                <span style={{ fontSize: 14 }}>{["🥇", "🥈", "🥉"][i] || `${i + 1}.`}</span>
                <span style={{ color: token.text0, fontSize: 12, marginLeft: 4 }}>{name}</span>
              </span>
            ))}
          </div>
          <div style={{ fontSize: 12, color: "#ccc", lineHeight: 1.7, borderLeft: `2px solid ${token.green}`, paddingLeft: 12, marginBottom: 12 }}>{result.explanation}</div>
          {result.tradeoffs?.map((t, i) => (
            <div key={i} style={{ fontSize: 11, color: token.text2, marginBottom: 4 }}><span style={{ color: token.orange }}>△ </span>{t}</div>
          ))}
          {result.highlightedSpecs?.length > 0 && (
            <div style={{ marginTop: 10, fontSize: 10, color: token.text3 }}>⚡ HIGHLIGHTED: <span style={{ color: token.green }}>{result.highlightedSpecs.join(", ")}</span></div>
          )}
        </div>
      )}
    </div>
  );
}

// ============================================================
// ROOT APP
// ============================================================
export default function App() {
  const db = useMotorcycleDB();
  const { bikes } = db;
  const [adminMode, setAdminMode] = useState(false);
  const [selectedBikes, setSelectedBikes] = useState([]);
  const [filters, setFilters] = useState({ category: "All", search: "" });
  const [aiHighlights, setAiHighlights] = useState([]);
  const [view, setView] = useState("browse");
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [adminPinInput, setAdminPinInput] = useState("");
  const [showPinModal, setShowPinModal] = useState(false);
  const ADMIN_PIN = "1234";

  const filteredBikes = useMemo(() => FilterEngine.apply(bikes, filters), [bikes, filters]);

  const toggleBike = useCallback((bike) => {
    setSelectedBikes(prev => {
      if (prev.find(b => b.id === bike.id)) return prev.filter(b => b.id !== bike.id);
      if (prev.length >= 4) return [...prev.slice(1), bike];
      return [...prev, bike];
    });
  }, []);

  // Sync selected bikes when db changes
  useEffect(() => {
    setSelectedBikes(prev => prev.map(sb => bikes.find(b => b.id === sb.id) || sb).filter(sb => bikes.find(b => b.id === sb.id)));
  }, [bikes]);

  const tryAdminAccess = () => {
    if (adminPinInput === ADMIN_PIN) { setAdminUnlocked(true); setAdminMode(true); setShowPinModal(false); setAdminPinInput(""); }
    else { setAdminPinInput(""); }
  };

  if (adminMode) return <AdminDashboard db={db} onClose={() => setAdminMode(false)} />;

  return (
    <div style={{ minHeight: "100vh", background: token.bg0, color: token.text0, fontFamily: token.font }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;600;700&family=Bebas+Neue&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-track { background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 3px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(6px); } to { opacity: 1; transform: translateY(0); } }
        .fadein { animation: fadeIn 0.25s ease forwards; }
      `}</style>

      {/* Header */}
      <header style={{ borderBottom: `1px solid ${token.border}`, padding: "0 24px", display: "flex", alignItems: "center", justifyContent: "space-between", height: 60, position: "sticky", top: 0, background: token.bg0, zIndex: 100 }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <div style={{ fontFamily: token.fontDisplay, fontSize: 28, letterSpacing: 4 }}>MOTO<span style={{ color: token.green }}>SPEC</span></div>
          <div style={{ fontSize: 10, color: token.text3, letterSpacing: 2, textTransform: "uppercase" }}>Intelligence Platform</div>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          {selectedBikes.length > 0 && <div style={{ fontSize: 11, color: token.text2, marginRight: 4 }}>{selectedBikes.length}/4</div>}
          <Btn variant={view === "browse" ? "soft" : "ghost"} onClick={() => setView("browse")} style={{ background: view === "browse" ? token.text0 : "transparent", color: view === "browse" ? token.bg0 : token.text2, border: view === "browse" ? "none" : `1px solid ${token.border}` }}>Browse</Btn>
          <Btn variant="ghost" onClick={() => selectedBikes.length >= 2 && setView("compare")} disabled={selectedBikes.length < 2}
            style={{ background: view === "compare" ? token.green : selectedBikes.length >= 2 ? token.bg2 : "transparent", color: view === "compare" ? "#000" : selectedBikes.length >= 2 ? token.green : token.text3, border: `1px solid ${selectedBikes.length >= 2 ? token.green : token.border}` }}>
            Compare{selectedBikes.length >= 2 ? ` (${selectedBikes.length})` : ""}
          </Btn>
          <button onClick={() => { if (adminUnlocked) { setAdminMode(true); } else { setShowPinModal(true); } }}
            style={{ background: "transparent", border: `1px solid ${token.border}`, borderRadius: 6, padding: "6px 12px", color: token.text3, cursor: "pointer", fontSize: 16, lineHeight: 1 }} title="Admin Mode">
            ⚙️
          </button>
        </div>
      </header>

      <div style={{ maxWidth: 1400, margin: "0 auto", padding: 24 }}>
        {view === "browse" && (
          <div>
            <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: 10, color: token.text3, textTransform: "uppercase", letterSpacing: 2 }}>Filter:</span>
              {CATEGORIES.map(cat => (
                <button key={cat} onClick={() => setFilters(f => ({ ...f, category: cat }))}
                  style={{ background: filters.category === cat ? token.text0 : token.bg1, color: filters.category === cat ? token.bg0 : token.text2, border: `1px solid ${filters.category === cat ? token.text0 : token.border}`, borderRadius: 20, padding: "4px 14px", fontSize: 10, cursor: "pointer", fontFamily: token.font, fontWeight: 700, textTransform: "uppercase", letterSpacing: 1, transition: "all 0.15s" }}>
                  {cat}
                </button>
              ))}
              <input value={filters.search} onChange={e => setFilters(f => ({ ...f, search: e.target.value }))} placeholder="Search..." style={{ background: token.bg1, border: `1px solid ${token.border}`, borderRadius: 20, padding: "4px 14px", color: token.text0, fontSize: 10, outline: "none", fontFamily: token.font, width: 160 }} />
              <span style={{ marginLeft: "auto", fontSize: 10, color: token.text3 }}>{filteredBikes.length} bikes · tap to select</span>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: 14 }}>
              {filteredBikes.map((bike, i) => {
                const selIdx = selectedBikes.findIndex(b => b.id === bike.id);
                return (
                  <div key={bike.id} className="fadein" style={{ animationDelay: `${i * 35}ms` }}>
                    <BikeCard bike={bike} isSelected={selIdx !== -1} selectionIndex={selIdx} onToggle={toggleBike} />
                  </div>
                );
              })}
            </div>
            {selectedBikes.length > 0 && (
              <div style={{ position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)", background: token.bg1, border: `1px solid ${token.border}`, borderRadius: 40, padding: "10px 20px", display: "flex", alignItems: "center", gap: 12, boxShadow: "0 8px 32px rgba(0,0,0,0.8)", zIndex: 200 }}>
                {selectedBikes.map(b => (
                  <div key={b.id} style={{ background: b.color + "20", border: `1px solid ${b.color}`, borderRadius: 20, padding: "2px 10px", fontSize: 11, color: b.color }}>{b.emoji} {b.model}</div>
                ))}
                {selectedBikes.length >= 2 && <Btn variant="primary" onClick={() => setView("compare")} style={{ borderRadius: 20 }}>COMPARE →</Btn>}
                <button onClick={() => setSelectedBikes([])} style={{ background: "none", border: "none", color: token.text3, cursor: "pointer", fontSize: 18 }}>×</button>
              </div>
            )}
          </div>
        )}

        {view === "compare" && (
          <div>
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 20 }}>
              <div>
                <div style={{ fontFamily: token.fontDisplay, fontSize: 32, letterSpacing: 4 }}>HEAD-TO-HEAD</div>
                <div style={{ fontSize: 10, color: token.text3, textTransform: "uppercase", letterSpacing: 2 }}>
                  {selectedBikes.length} bikes · <span style={{ color: token.green }}>▲ best</span> · <span style={{ color: token.red }}>▼ worst</span> · ⚡ AI
                </div>
              </div>
              <Btn variant="ghost" onClick={() => setView("browse")}>← Edit Selection</Btn>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              <AIAnalysisPanel bikes={selectedBikes} onAnalysisComplete={setAiHighlights} />
              <div style={{ background: token.bg1, border: `1px solid ${token.border}`, borderRadius: 12, overflow: "hidden" }}>
                <div style={{ padding: "12px 16px", borderBottom: `1px solid ${token.border}`, fontSize: 10, color: token.text3, textTransform: "uppercase", letterSpacing: 2 }}>Full Specification Matrix</div>
                <ComparisonTable bikes={selectedBikes} aiHighlights={aiHighlights} />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Admin PIN modal */}
      <Modal open={showPinModal} onClose={() => setShowPinModal(false)} title="ADMIN ACCESS" width={380}>
        <div style={{ fontSize: 12, color: token.text2, marginBottom: 16 }}>Enter admin PIN to manage the bike database.</div>
        <div style={{ display: "flex", gap: 8 }}>
          <input type="password" value={adminPinInput} onChange={e => setAdminPinInput(e.target.value)} onKeyDown={e => e.key === "Enter" && tryAdminAccess()} placeholder="PIN (hint: 1234)" maxLength={8}
            style={{ flex: 1, background: token.bg2, border: `1px solid ${token.border}`, borderRadius: 6, padding: "9px 12px", color: token.text0, fontSize: 14, outline: "none", fontFamily: token.font, letterSpacing: 4 }} />
          <Btn variant="primary" onClick={tryAdminAccess}>ENTER →</Btn>
        </div>
        <div style={{ fontSize: 10, color: token.text3, marginTop: 12 }}>Once unlocked, the ⚙️ button opens admin directly.</div>
      </Modal>
    </div>
  );
}