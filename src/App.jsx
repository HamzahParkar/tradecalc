import { useState, useEffect } from "react";

const fmt = (n, d = 2) => {
  if (n === null || n === undefined || isNaN(n) || !isFinite(n)) return "—";
  return Number(n).toLocaleString("en-US", {
    minimumFractionDigits: d,
    maximumFractionDigits: d,
  });
};

const LEVERAGE = 10;
const TAKER_FEE = 0.0005;

const toNum = (v) => parseFloat(v) || 0;

const toBTC = (sizeVal, entryPrice, unit) => {
  const s = toNum(sizeVal);
  const e = toNum(entryPrice);
  if (!s) return 0;
  if (unit === "BTC") return s;
  if (!e) return 0;
  return s / e;
};

const rowDollarRisk = (sizeVal, entryVal, stopVal, unit) => {
  const e = toNum(entryVal);
  const s = toNum(stopVal);
  if (!e || !s) return 0;
  const contracts = toBTC(sizeVal, e, unit);
  if (!contracts) return 0;
  const stopDist = Math.abs(e - s);
  const notional = contracts * e;
  const fees = notional * TAKER_FEE * 2;
  return contracts * stopDist + fees;
};

const Label = ({ children }) => (
  <div style={{
    fontSize: "9px", letterSpacing: "0.16em", color: "#4a5a6a",
    fontFamily: "'IBM Plex Mono', monospace", textTransform: "uppercase", marginBottom: "5px"
  }}>{children}</div>
);

const SettingInput = ({ label, value, onChange, suffix, placeholder }) => (
  <div style={{ marginBottom: "14px" }}>
    <Label>{label}</Label>
    <div style={{
      display: "flex", alignItems: "center",
      background: "#070c10", border: "1px solid #131e2a",
      borderRadius: "3px", padding: "0 11px",
      transition: "border-color 0.15s"
    }}>
      <input
        type="number"
        inputMode="decimal"
        value={value}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder || "0"}
        style={{
          background: "transparent", border: "none", outline: "none",
          color: "#dde4ed", fontFamily: "'IBM Plex Mono', monospace",
          fontSize: "16px", padding: "12px 0", width: "100%",
        }}
      />
      {suffix && <span style={{ color: "#3a4a5a", fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px", marginLeft: "6px" }}>{suffix}</span>}
    </div>
  </div>
);

const MiniInput = ({ value, onChange, placeholder, color }) => (
  <div style={{ background: "#080d12", border: "1px solid #131e2a", borderRadius: "3px", padding: "0 8px", display: "flex", alignItems: "center" }}>
    <input
      type="number"
      inputMode="decimal"
      value={value}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      style={{
        background: "transparent", border: "none", outline: "none",
        color: color || "#dde4ed", fontFamily: "'IBM Plex Mono', monospace",
        fontSize: "14px", padding: "10px 0", width: "100%",
      }}
    />
  </div>
);

const StatChip = ({ label, value, color }) => (
  <div style={{ background: "#040810", borderRadius: "2px", padding: "7px 8px" }}>
    <div style={{ fontSize: "8px", color: "#2a3a4a", letterSpacing: "0.1em", marginBottom: "3px" }}>{label}</div>
    <div style={{ fontSize: "11px", color: color || "#8a9aaa", fontFamily: "'IBM Plex Mono', monospace" }}>{value}</div>
  </div>
);

function EntryRow({ n, row, posUnit, onChange, onRemove, rowRisk, maxRisk, remainingRisk }) {
  const e = toNum(row.entry);
  const s = toNum(row.stop);
  const contracts = toBTC(row.size, e, posUnit);
  const notional = contracts * e;
  const margin = notional / LEVERAGE;
  const stopDist = e && s ? Math.abs(e - s) : 0;
  const riskPct = maxRisk > 0 ? (rowRisk / maxRisk) * 100 : 0;

  const suggestedBTC = (() => {
    if (!e || !s || remainingRisk <= 0) return null;
    const sd = Math.abs(e - s);
    if (!sd) return null;
    const feePerBTC = e * TAKER_FEE * 2;
    return remainingRisk / (sd + feePerBTC);
  })();

  const applySuggested = () => {
    if (!suggestedBTC) return;
    const val = posUnit === "USDT" ? fmt(suggestedBTC * e, 2) : fmt(suggestedBTC, 4);
    onChange("size", val);
  };

  const suggestedDisplay = suggestedBTC
    ? posUnit === "USDT" ? `$${fmt(suggestedBTC * e, 2)}` : `${fmt(suggestedBTC, 4)} BTC`
    : null;

  return (
    <div style={{
      background: "#060b0f", border: "1px solid #0d1620",
      borderRadius: "6px", padding: "14px", marginBottom: "10px",
      transition: "border-color 0.2s"
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{
            width: "24px", height: "24px", borderRadius: "50%",
            background: "#0d1a2d", border: "1px solid #1a2a3a",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: "10px", color: "#3a7bd5", fontFamily: "'IBM Plex Mono', monospace", fontWeight: "700"
          }}>{n}</div>
          <span style={{ fontSize: "9px", color: "#3a4a5a", letterSpacing: "0.12em" }}>ENTRY {n}</span>
        </div>
        {n > 1 && (
          <button onClick={onRemove} style={{
            background: "transparent", border: "1px solid #1a1010",
            borderRadius: "3px", color: "#5a2a2a",
            fontFamily: "'IBM Plex Mono', monospace", fontSize: "9px",
            padding: "4px 10px", cursor: "pointer", letterSpacing: "0.1em",
            WebkitAppearance: "none", transition: "color 0.15s, border-color 0.15s"
          }}>REMOVE</button>
        )}
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px" }}>
        <div>
          <Label>Entry</Label>
          <MiniInput value={row.entry} onChange={v => onChange("entry", v)} placeholder="72452" color="#dde4ed" />
        </div>
        <div>
          <Label>Stop</Label>
          <MiniInput value={row.stop} onChange={v => onChange("stop", v)} placeholder="74000" color="#e05252" />
        </div>
        <div>
          <Label>Size ({posUnit})</Label>
          <MiniInput value={row.size} onChange={v => onChange("size", v)}
            placeholder={posUnit === "USDT" ? "2300" : "0.032"} color="#3a7bd5" />
        </div>
      </div>

      {suggestedDisplay && !row.size && row.entry && row.stop && (
        <div onClick={applySuggested} style={{
          marginTop: "8px", fontSize: "9px", color: "#2a5a3a",
          letterSpacing: "0.08em", cursor: "pointer", padding: "7px 8px",
          background: "#040f08", borderRadius: "3px", border: "1px solid #0a2010",
          WebkitTapHighlightColor: "transparent", userSelect: "none"
        }}>
          → USE REMAINING: {suggestedDisplay} (tap to apply)
        </div>
      )}

      {e > 0 && s > 0 && contracts > 0 && (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px", marginTop: "10px" }}>
            <StatChip label="STOP $" value={`$${fmt(stopDist)}`} />
            <StatChip label={posUnit === "USDT" ? "BTC" : "NOTIONAL"} value={posUnit === "USDT" ? fmt(contracts, 4) : `$${fmt(notional)}`} />
            <StatChip label="MARGIN" value={`$${fmt(margin)}`} />
            <StatChip label="RISK" value={`$${fmt(rowRisk)}`} color="#e05252" />
          </div>
          <div style={{ marginTop: "8px" }}>
            <div style={{ height: "3px", background: "#0a1018", borderRadius: "2px", overflow: "hidden" }}>
              <div style={{
                height: "100%", borderRadius: "2px", transition: "width 0.3s ease, background 0.3s ease",
                width: `${Math.min(riskPct, 100)}%`,
                background: riskPct > 100 ? "#e05252" : riskPct > 80 ? "#f0a050" : "#3a7bd5"
              }} />
            </div>
            <div style={{ fontSize: "9px", color: "#2a3a4a", marginTop: "3px", textAlign: "right", fontFamily: "'IBM Plex Mono', monospace" }}>
              {fmt(riskPct, 1)}% of budget
            </div>
          </div>
        </>
      )}
    </div>
  );
}

const DEFAULT_ENTRIES = [
  { entry: "", stop: "", size: "" },
  { entry: "", stop: "", size: "" },
  { entry: "", stop: "", size: "" },
];

export default function App() {
  const [accountSize, setAccountSize] = useState(() => localStorage.getItem("accountSize") || "5000");
  const [riskPct, setRiskPct] = useState(() => localStorage.getItem("riskPct") || "1");
  const [direction, setDirection] = useState(() => localStorage.getItem("direction") || "SHORT");
  const [posUnit, setPosUnit] = useState(() => localStorage.getItem("posUnit") || "USDT");
  const [target, setTarget] = useState("");
  const [entries, setEntries] = useState(() => {
    try {
      const saved = localStorage.getItem("entries");
      return saved ? JSON.parse(saved) : DEFAULT_ENTRIES;
    } catch {
      return DEFAULT_ENTRIES;
    }
  });

  // Save to localStorage whenever values change
  useEffect(() => {
    localStorage.setItem("accountSize", accountSize);
    localStorage.setItem("riskPct", riskPct);
    localStorage.setItem("direction", direction);
    localStorage.setItem("posUnit", posUnit);
    localStorage.setItem("entries", JSON.stringify(entries));
  }, [accountSize, riskPct, direction, posUnit, entries]);

  const maxRisk = (toNum(accountSize) * toNum(riskPct)) / 100;
  const rowRisks = entries.map(r => rowDollarRisk(r.size, r.entry, r.stop, posUnit));
  const totalRisk = rowRisks.reduce((a, b) => a + b, 0);
  const remainingRisk = Math.max(0, maxRisk - totalRisk);
  const totalRiskPct = maxRisk > 0 ? (totalRisk / maxRisk) * 100 : 0;
  const isOver = totalRisk > maxRisk * 1.001;

  const totalContractsBTC = entries.reduce((a, r) => a + toBTC(r.size, toNum(r.entry), posUnit), 0);
  const totalNotional = entries.reduce((a, r) => {
    const e = toNum(r.entry);
    return a + toBTC(r.size, e, posUnit) * e;
  }, 0);
  const totalMargin = totalNotional / LEVERAGE;
  const totalFees = totalNotional * TAKER_FEE * 2;

  const avgEntry = totalContractsBTC > 0
    ? entries.reduce((a, r) => {
        const e = toNum(r.entry);
        return a + toBTC(r.size, e, posUnit) * e;
      }, 0) / totalContractsBTC
    : 0;

  const targetN = toNum(target);
  const grossProfit = targetN && avgEntry && totalContractsBTC > 0
    ? Math.abs(targetN - avgEntry) * totalContractsBTC : 0;
  const netProfit = grossProfit - totalFees;
  const grossR = maxRisk > 0 && grossProfit > 0 ? grossProfit / maxRisk : 0;
  const netR = maxRisk > 0 && netProfit > 0 ? netProfit / maxRisk : 0;

  const updateRow = (i, field, val) => {
    setEntries(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: val } : r));
  };

  const switchUnit = (newUnit) => {
    if (newUnit === posUnit) return;
    setEntries(prev => prev.map(r => {
      const e = toNum(r.entry);
      const s = toNum(r.size);
      if (!s || !e) return { ...r, size: "" };
      if (newUnit === "BTC") return { ...r, size: fmt(s / e, 4) };
      return { ...r, size: fmt(s * e, 2) };
    }));
    setPosUnit(newUnit);
  };

  const clearAll = () => {
    setEntries(DEFAULT_ENTRIES);
    setTarget("");
  };

  const rColor = (r) => r >= 3 ? "#00d4aa" : r >= 2 ? "#f0a050" : "#e05252";

  return (
    <div style={{ minHeight: "100vh", minHeight: "-webkit-fill-available", background: "#040810", fontFamily: "'IBM Plex Mono', monospace", paddingBottom: "40px" }}>
      <link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@300;400;500;700&display=swap" rel="stylesheet" />

      {/* Header */}
      <div style={{
        padding: "16px 18px 14px",
        paddingTop: "calc(16px + env(safe-area-inset-top))",
        borderBottom: "1px solid #0a1018",
        background: "#050a0e",
        display: "flex", justifyContent: "space-between", alignItems: "center",
        position: "sticky", top: 0, zIndex: 10
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <div style={{ width: "6px", height: "6px", borderRadius: "50%", background: "#00d4aa", boxShadow: "0 0 6px #00d4aa" }} />
          <span style={{ fontSize: "11px", letterSpacing: "0.15em", color: "#3a7bd5" }}>TRADINGWITHPURPOSE</span>
        </div>
        <div style={{ display: "flex", gap: "5px", alignItems: "center" }}>
          <div style={{ fontSize: "8px", color: "#3a7bd5", letterSpacing: "0.1em", background: "#07101a", border: "1px solid #1a2a3a", borderRadius: "3px", padding: "3px 7px" }}>10x</div>
          <div style={{ fontSize: "8px", color: "#f0a050", letterSpacing: "0.1em", background: "#100a00", border: "1px solid #2a1a00", borderRadius: "3px", padding: "3px 7px" }}>TAKER</div>
          <button onClick={clearAll} style={{
            fontSize: "8px", color: "#3a4a5a", letterSpacing: "0.1em",
            background: "transparent", border: "1px solid #131e2a", borderRadius: "3px",
            padding: "3px 7px", cursor: "pointer", fontFamily: "'IBM Plex Mono', monospace",
            WebkitAppearance: "none"
          }}>CLEAR</button>
        </div>
      </div>

      <div style={{ padding: "18px 16px", maxWidth: "500px", margin: "0 auto" }}>

        {/* Account + Risk */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "4px" }}>
          <SettingInput label="Account Size" value={accountSize} onChange={setAccountSize} suffix="USDT" placeholder="5000" />
          <SettingInput label="Risk %" value={riskPct} onChange={setRiskPct} suffix="%" placeholder="1" />
        </div>

        {/* Direction + Unit */}
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginBottom: "14px" }}>
          <div>
            <Label>Direction</Label>
            <div style={{ display: "flex", background: "#070c10", border: "1px solid #131e2a", borderRadius: "6px", overflow: "hidden" }}>
              {["LONG", "SHORT"].map(d => (
                <button key={d} onClick={() => setDirection(d)} style={{
                  flex: 1, padding: "11px 0", border: "none", cursor: "pointer",
                  background: direction === d ? (d === "SHORT" ? "#1e0808" : "#081e10") : "transparent",
                  color: direction === d ? (d === "SHORT" ? "#e05252" : "#00d4aa") : "#2a3a4a",
                  fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px",
                  letterSpacing: "0.1em", fontWeight: "700",
                  borderRight: d === "LONG" ? "1px solid #131e2a" : "none",
                  WebkitAppearance: "none", transition: "background 0.15s, color 0.15s"
                }}>{d}</button>
              ))}
            </div>
          </div>
          <div>
            <Label>Size Unit</Label>
            <div style={{ display: "flex", background: "#070c10", border: "1px solid #131e2a", borderRadius: "6px", overflow: "hidden" }}>
              {["USDT", "BTC"].map(u => (
                <button key={u} onClick={() => switchUnit(u)} style={{
                  flex: 1, padding: "11px 0", border: "none", cursor: "pointer",
                  background: posUnit === u ? "#0d1a2d" : "transparent",
                  color: posUnit === u ? "#3a7bd5" : "#2a3a4a",
                  fontFamily: "'IBM Plex Mono', monospace", fontSize: "11px",
                  letterSpacing: "0.1em", fontWeight: "700",
                  borderRight: u === "USDT" ? "1px solid #131e2a" : "none",
                  WebkitAppearance: "none", transition: "background 0.15s, color 0.15s"
                }}>{u}</button>
              ))}
            </div>
          </div>
        </div>

        {/* Max risk */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          background: "#070c10", border: "1px solid #131e2a",
          borderRadius: "6px", padding: "10px 14px", marginBottom: "16px"
        }}>
          <span style={{ fontSize: "9px", color: "#4a5a6a", letterSpacing: "0.12em" }}>MAX RISK BUDGET</span>
          <span style={{ fontSize: "16px", color: "#e05252", fontWeight: "700", fontFamily: "'IBM Plex Mono', monospace" }}>${fmt(maxRisk)}</span>
        </div>

        {/* Total Risk Tracker */}
        <div style={{
          background: isOver ? "#100707" : "#040f08",
          border: `2px solid ${isOver ? "#3a0a0a" : totalRiskPct > 80 ? "#2a1a00" : "#0a2010"}`,
          borderRadius: "8px", padding: "16px", marginBottom: "18px",
          transition: "background 0.3s, border-color 0.3s"
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "10px" }}>
            <div>
              <Label>Total Risk</Label>
              <div style={{ display: "flex", alignItems: "baseline", gap: "8px" }}>
                <span style={{
                  fontSize: "36px", fontWeight: "700", letterSpacing: "-0.02em",
                  color: isOver ? "#e05252" : "#00d4aa", fontFamily: "'IBM Plex Mono', monospace",
                  transition: "color 0.2s"
                }}>${fmt(totalRisk)}</span>
                <span style={{ fontSize: "12px", color: "#2a3a4a", fontFamily: "'IBM Plex Mono', monospace" }}>/ ${fmt(maxRisk)}</span>
              </div>
            </div>
            <div style={{ textAlign: "right" }}>
              <Label>Remaining</Label>
              <div style={{ fontSize: "17px", fontWeight: "700", fontFamily: "'IBM Plex Mono', monospace", color: isOver ? "#e05252" : "#3a6a4a", transition: "color 0.2s" }}>
                {isOver ? `-$${fmt(totalRisk - maxRisk)}` : `$${fmt(remainingRisk)}`}
              </div>
            </div>
          </div>

          <div style={{ height: "5px", background: "#0a1410", borderRadius: "3px", overflow: "hidden", marginBottom: "12px" }}>
            <div style={{
              height: "100%", borderRadius: "3px", transition: "width 0.3s ease, background 0.3s ease",
              width: `${Math.min(totalRiskPct, 100)}%`,
              background: isOver ? "#e05252" : totalRiskPct > 80 ? "#f0a050" : "#00d4aa"
            }} />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "6px" }}>
            {[
              ["BTC", `${fmt(totalContractsBTC, 4)}`],
              ["NOTIONAL", `$${fmt(totalNotional)}`],
              ["MARGIN", `$${fmt(totalMargin)}`],
              ["FEES", `$${fmt(totalFees, 3)}`],
            ].map(([l, v]) => (
              <div key={l} style={{ background: "#020608", borderRadius: "2px", padding: "7px 6px" }}>
                <div style={{ fontSize: "7px", color: "#2a3a2a", letterSpacing: "0.1em", marginBottom: "3px" }}>{l}</div>
                <div style={{ fontSize: "10px", color: "#5a7a6a", fontFamily: "'IBM Plex Mono', monospace" }}>{v}</div>
              </div>
            ))}
          </div>

          {isOver && (
            <div style={{ marginTop: "10px", fontSize: "10px", color: "#e05252", letterSpacing: "0.05em" }}>
              ⚠ Over budget — reduce size on one or more entries
            </div>
          )}
        </div>

        {/* Entry Rows */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
          <Label>Size-In Entries</Label>
          {entries.length < 5 && (
            <button onClick={() => setEntries(prev => [...prev, { entry: "", stop: "", size: "" }])} style={{
              background: "transparent", border: "1px solid #1a2a3a", borderRadius: "4px",
              color: "#3a7bd5", fontFamily: "'IBM Plex Mono', monospace", fontSize: "9px",
              padding: "5px 12px", cursor: "pointer", letterSpacing: "0.12em",
              WebkitAppearance: "none"
            }}>+ ADD ENTRY</button>
          )}
        </div>

        {entries.map((row, i) => (
          <EntryRow
            key={i}
            n={i + 1}
            row={row}
            posUnit={posUnit}
            onChange={(field, val) => updateRow(i, field, val)}
            onRemove={() => setEntries(prev => prev.filter((_, idx) => idx !== i))}
            rowRisk={rowRisks[i]}
            maxRisk={maxRisk}
            remainingRisk={remainingRisk}
          />
        ))}

        {/* Target */}
        <SettingInput label="Target Price (optional)" value={target} onChange={setTarget} suffix="USDT" placeholder="60000" />

        {/* R:R */}
        {targetN > 0 && totalContractsBTC > 0 && avgEntry > 0 && (
          <div style={{
            background: "#07090c", border: "1px solid #131e2a",
            borderRadius: "8px", padding: "14px", marginBottom: "10px"
          }}>
            <Label>R:R Analysis</Label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px", marginTop: "10px" }}>
              <div>
                <div style={{ fontSize: "8px", color: "#3a4a5a", marginBottom: "4px", letterSpacing: "0.1em" }}>GROSS R</div>
                <div style={{ fontSize: "30px", fontWeight: "700", color: rColor(grossR), fontFamily: "'IBM Plex Mono', monospace", transition: "color 0.2s" }}>{fmt(grossR, 2)}R</div>
              </div>
              <div>
                <div style={{ fontSize: "8px", color: "#3a4a5a", marginBottom: "4px", letterSpacing: "0.1em" }}>NET R (fees)</div>
                <div style={{ fontSize: "30px", fontWeight: "700", color: rColor(netR), fontFamily: "'IBM Plex Mono', monospace", transition: "color 0.2s" }}>{fmt(netR, 2)}R</div>
              </div>
              <div>
                <div style={{ fontSize: "8px", color: "#3a4a5a", marginBottom: "4px", letterSpacing: "0.1em" }}>AVG ENTRY</div>
                <div style={{ fontSize: "13px", color: "#dde4ed", fontFamily: "'IBM Plex Mono', monospace" }}>${fmt(avgEntry)}</div>
              </div>
              <div>
                <div style={{ fontSize: "8px", color: "#3a4a5a", marginBottom: "4px", letterSpacing: "0.1em" }}>TOTAL FEES</div>
                <div style={{ fontSize: "13px", color: "#f0a050", fontFamily: "'IBM Plex Mono', monospace" }}>${fmt(totalFees, 3)}</div>
              </div>
              <div>
                <div style={{ fontSize: "8px", color: "#3a4a5a", marginBottom: "4px", letterSpacing: "0.1em" }}>GROSS PROFIT</div>
                <div style={{ fontSize: "13px", color: "#00d4aa", fontFamily: "'IBM Plex Mono', monospace" }}>${fmt(grossProfit)}</div>
              </div>
              <div>
                <div style={{ fontSize: "8px", color: "#3a4a5a", marginBottom: "4px", letterSpacing: "0.1em" }}>NET PROFIT</div>
                <div style={{ fontSize: "13px", color: "#00d4aa", fontFamily: "'IBM Plex Mono', monospace" }}>${fmt(netProfit)}</div>
              </div>
            </div>
            <div style={{
              marginTop: "12px", padding: "8px 10px", background: "#040810",
              borderRadius: "4px", fontSize: "10px", letterSpacing: "0.05em",
              color: grossR >= 3 ? "#00d4aa" : grossR >= 2 ? "#f0a050" : "#e05252",
              transition: "color 0.2s"
            }}>
              {grossR >= 3 ? "✓ High conviction — qualifies for $5k account"
                : grossR >= 2 ? "⚠ Acceptable — review confluence"
                : "✗ Low R:R — does not meet criteria"}
            </div>
          </div>
        )}

      </div>

      {/* Footer */}
      <div style={{
        padding: "12px 18px",
        paddingBottom: "calc(12px + env(safe-area-inset-bottom))",
        borderTop: "1px solid #0a1018",
        display: "flex", justifyContent: "space-between"
      }}>
        <span style={{ fontSize: "8px", color: "#131e2a", letterSpacing: "0.15em" }}>TRADINGWITHPURPOSE</span>
        <span style={{ fontSize: "8px", color: "#131e2a", letterSpacing: "0.15em" }}>MAX DD $250 · 1% · 10x · TAKER</span>
      </div>
    </div>
  );
}
