"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "./components/Navbar";
import { useParams } from "next/navigation";
import { sendGAEvent } from "@next/third-parties/google";
import { calculateGST } from "./lib/gstCalculatorMath.js";

export default function GSTCalculator() {
  const params = useParams();
  const keyword = params?.keyword;

  let seoH1 = "GST Calculator for Freelancers — Add or Remove GST";

  if (keyword === "reverse-gst-calculator") {
    seoH1 = "Reverse GST Calculator";
  } else if (keyword === "18-percent-gst-calculator") {
    seoH1 = "18% GST Calculator";
  } else if (keyword === "5-percent-gst-calculator") {
    seoH1 = "5% GST Calculator";
  } else if (keyword === "gst-calculator-for-freelancers") {
    seoH1 = "Freelance GST Calculator";
  } else if (keyword === "inclusive-exclusive-gst-calculator") {
    seoH1 = "Inclusive/Exclusive GST Calculator";
  }

  const [amount, setAmount] = useState("");
  const [gstRate, setGstRate] = useState(keyword === "5-percent-gst-calculator" ? 5 : 18);
  const [customRate, setCustomRate] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [cessRate, setCessRate] = useState(0);
  const [type, setType] = useState(keyword === "reverse-gst-calculator" ? "inclusive" : "exclusive");
  const [transactionType, setTransactionType] = useState("intra");
  const [roundOff, setRoundOff] = useState(false);
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);
  const [history, setHistory] = useState([]);
  const [preset, setPreset] = useState(null);

  const activeRate = isCustom ? (customRate === "" ? NaN : Number(customRate)) : Number(gstRate);

  // Client-side DOM modifications removed. Metadata and JSON-LD
  // are exclusively handled by the server component in page.jsx.

  // Hydrate from shareable URL query params (?amount=&rate=&type=&supply=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const qAmount = params.get("amount");
    const qRate = params.get("rate");
    const qType = params.get("type");
    const qSupply = params.get("supply");
    if (qAmount !== null && qAmount !== "" && Number(qAmount) >= 0) setAmount(qAmount);
    if (qRate !== null && qRate !== "" && !isNaN(Number(qRate))) {
      const r = Number(qRate);
      if ([0, 0.25, 1.5, 3, 5, 12, 18, 28, 40].includes(r)) {
        setGstRate(r);
        setIsCustom(false);
      } else if (r >= 0 && r <= 100) {
        setIsCustom(true);
        setCustomRate(String(r));
      }
    }
    if (qType === "inclusive" || qType === "exclusive") setType(qType);
    if (qSupply === "intra" || qSupply === "inter") setTransactionType(qSupply);
  }, []);

  // Save to Local Storage
  useEffect(() => {
    localStorage.setItem("gst_amount", amount);
    localStorage.setItem("gst_rate", gstRate);
    localStorage.setItem("gst_customRate", customRate);
    localStorage.setItem("gst_isCustom", isCustom);
    localStorage.setItem("gst_cessRate", cessRate);
    localStorage.setItem("gst_type", type);
    localStorage.setItem("gst_transactionType", transactionType);
    localStorage.setItem("gst_roundOff", roundOff);
    if (preset) localStorage.setItem("gst_preset", preset); else localStorage.removeItem("gst_preset");
  }, [amount, gstRate, customRate, isCustom, cessRate, type, transactionType, roundOff, preset]);

  let result = null;
  if (amount !== "") {
    const r = calculateGST({
      inputStr: amount,
      rateStr: isCustom ? customRate : gstRate.toString(),
      cessRateStr: cessRate.toString(),
      isInclusive: type === "inclusive",
      isInterState: transactionType === "inter",
      isWholeRupee: roundOff
    });

    if (r) {
      const baseNum = parseFloat(r.taxable);
      const gstNum = parseFloat(r.totalGst);
      const cessNum = parseFloat(r.cess);
      const totalNum = parseFloat(r.final);

      const getDisplayPercent = (partNum) => {
        if (totalNum <= 0) return "0";
        if (partNum === 0) return "0";
        const exactPercent = (partNum / totalNum) * 100;
        if (exactPercent < 1) {
          let str = exactPercent.toFixed(2);
          if (str === "0.00") return "<0.01";
          return str.replace(/\.?0+$/, "");
        }
        return Math.round(exactPercent).toString();
      };

      result = {
        ...r,
        base: r.taxable,
        gst: r.totalGst,
        total: r.final,
        basePercent: getDisplayPercent(baseNum),
        gstPercent: getDisplayPercent(gstNum),
        cessPercent: getDisplayPercent(cessNum),
        baseBarWidth: totalNum > 0 ? (baseNum === 0 ? 0 : Math.max(1, (baseNum / totalNum) * 100)) : 0,
        gstBarWidth: totalNum > 0 ? (gstNum === 0 ? 0 : Math.max(1, (gstNum / totalNum) * 100)) : 0,
        cessBarWidth: totalNum > 0 ? (cessNum === 0 ? 0 : Math.max(1, (cessNum / totalNum) * 100)) : 0,
      };
    }
  }

  useEffect(() => {
    if (amount === "") return;
    const timeoutId = setTimeout(() => {
      if (type === "exclusive") {
        sendGAEvent("event", "gst_calculator_used", { tool_name: "GST Calculator", gst_rate: activeRate });
      } else {
        sendGAEvent("event", "gst_reverse_gst_used", { tool_name: "GST Calculator", gst_rate: activeRate });
      }
    }, 1000);
    return () => clearTimeout(timeoutId);
  }, [amount, activeRate, type, roundOff, cessRate, transactionType, isCustom, customRate, gstRate]);

  const addToHistory = () => {
    if (!result) return;
    const entry = {
      amount: amount,
      rate: activeRate,
      type,
      taxable: result.taxable,
      cgst: result.cgst,
      sgst: result.sgst,
      igst: result.igst,
      totalGst: result.totalGst,
      cess: result.cess,
      adjustment: result.adjustment,
      hasAdjustment: result.hasAdjustment,
      total: result.total,
      supplyType: transactionType,
      roundOff: roundOff,
      time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })
    };
    setHistory(prev => {
      if (prev.length > 0 && prev[0].amount === entry.amount && prev[0].rate === entry.rate && prev[0].type === entry.type && prev[0].total === entry.total) {
        return prev;
      }
      const newHist = [entry, ...prev.slice(0, 4)];
      localStorage.setItem("gst_history", JSON.stringify(newHist));
      return newHist;
    });
  };

  const copyResult = () => {
    if (!result) return;
    sendGAEvent("event", "gst_calculated", { event_category: "Calculator", event_label: type });
    const lines = [
      `GST Calculation — KaroTools`,
      `Amount: ₹${amount} | Rate: ${activeRate}% | Type: ${type}`,
      `Base Amount: ₹${result.base}`,
      `GST (${activeRate}%): ₹${result.gst}`,
      transactionType === "intra"
        ? `CGST: ₹${result.cgst} | SGST: ₹${result.sgst}`
        : `IGST: ₹${result.igst}`,
      cessRate > 0 ? `Cess: ₹${result.cess}` : null,
      result.hasAdjustment ? `Rounding Adjustment: ₹${result.adjustment}` : null,
      `Total: ₹${result.total}`,
    ].filter(Boolean).join("\n");

    navigator.clipboard.writeText(lines)
      .then(() => {
        setCopied(true);
        addToHistory();
        setTimeout(() => setCopied(false), 2000);
      })
      .catch(() => alert("Failed to copy to clipboard. Please check browser permissions."));
  };

  const fmt = (val) => isNaN(Number(val)) ? "0" : Number(val).toLocaleString("en-IN");

  const clearAll = () => {
    setAmount("");
    setCustomRate("");
    setHistory([]);
    setGstRate(18);
    setType("exclusive");
    setTransactionType("intra");
    setRoundOff(false);
    setPreset(null);
    setIsCustom(false);
    setCessRate(0);
    ["gst_amount", "gst_rate", "gst_customRate", "gst_isCustom", "gst_cessRate", "gst_type", "gst_transactionType", "gst_roundOff", "gst_preset", "gst_history"].forEach(k => localStorage.removeItem(k));
  };

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'DM Sans', sans-serif", color: "var(--text-primary)", selectionColor: "var(--text-primary)", selectionBackground: "#0076ff" }}>

      <style dangerouslySetInnerHTML={{ __html: `
        ::selection { background: rgba(0,118,255, 0.4); color: white; }
        ::-moz-selection { background: rgba(0,118,255, 0.4); color: white; }

        @keyframes fadeIn { from{opacity:0;transform:translateY(16px)}to{opacity:1;transform:translateY(0)} }
        @keyframes countUp { from{opacity:0;transform:scale(0.95)}to{opacity:1;transform:scale(1)} }
        @keyframes glowPulse { 0%{box-shadow: 0 0 40px rgba(0,118,255, 0.15)} 50%{box-shadow: 0 0 60px rgba(0,118,255, 0.3)} 100%{box-shadow: 0 0 40px rgba(0,118,255, 0.15)} }

        input[type=number]::-webkit-outer-spin-button,
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; margin: 0; }
        input[type=number] { -moz-appearance: textfield; }
        input::placeholder { color: #475569; }

        .glass-panel {
          background: rgba(255, 255, 255, 0.02);
          border: 1px solid rgba(255, 255, 255, 0.06);
          backdrop-filter: blur(24px);
          -webkit-backdrop-filter: blur(24px);
          box-shadow: 0 24px 60px -12px rgba(0, 0, 0, 0.4), inset 0 1px 0 var(--border-color);
        }

        .interactive-btn {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          position: relative;
          overflow: hidden;
        }
        .interactive-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px -10px rgba(0,118,255, 0.25);
        }
        .interactive-btn:active {
          transform: translateY(1px) scale(0.98);
        }

        .home-btn {
          background: var(--glass-bg);
          border: 1px solid var(--glass-border);
          color: var(--text-primary);
          text-decoration: none;
        }
        .home-btn:hover {
          background: rgba(0,118,255, 0.15);
          border-color: rgba(56, 189, 248, 0.4);
          color: #38bdf8;
        }

        .preset-btn {
          padding: 8px 16px;
          border-radius: 30px;
          font-size: 13px;
          font-weight: 500;
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .preset-btn:hover {
          transform: translateY(-1px);
          background: var(--glass-border) !important;
        }

        .responsive-grid {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
        }
        @media (min-width: 640px) {
          .responsive-grid { grid-template-columns: 1fr 1fr; }
        }

        .responsive-grid-3 {
          display: grid;
          grid-template-columns: 1fr;
          gap: 12px;
        }
        @media (min-width: 768px) {
          .responsive-grid-3 { grid-template-columns: 1fr 1fr 1fr; }
        }

        .responsive-grid-rates {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 10px;
        }
        @media (min-width: 640px) {
          .responsive-grid-rates { grid-template-columns: repeat(7, 1fr); gap: 12px; }
        }

        .input-glow {
          transition: all 0.3s ease;
        }
        .input-glow:focus-within {
          border-color: rgba(56, 189, 248, 0.6) !important;
          box-shadow: 0 0 0 4px rgba(0,118,255, 0.15), inset 0 2px 4px rgba(0,0,0,0.2);
          background: rgba(255, 255, 255, 0.08) !important;
        }

        .breakdown-card {
          transition: all 0.3s ease;
        }
        .breakdown-card:hover {
          transform: translateY(-4px);
          background: var(--glass-bg) !important;
          border-color: rgba(255,255,255,0.15) !important;
        }

        .gradient-text {
          background: var(--hero-highlight);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .brand-text {
          background: linear-gradient(135deg, #0076ff, #00c6ff, #0076ff);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          animation: shine 4s linear infinite;
        }

        @keyframes shine { to { background-position: 200% center; } }
      `}} />

      <div style={{ position: "fixed", inset: 0, pointerEvents: "none", zIndex: 0 }}>
        <div style={{ position: "absolute", top: "-10%", left: "-10%", width: "60%", height: "60%", background: "radial-gradient(circle, rgba(0,118,255, 0.08) 0%, transparent 60%)", filter: "blur(60px)" }} />
        <div style={{ position: "absolute", bottom: "-10%", right: "-10%", width: "60%", height: "60%", background: "radial-gradient(circle, rgba(0,198,255, 0.06) 0%, transparent 60%)", filter: "blur(60px)" }} />
        <div style={{ position: "absolute", top: "40%", left: "40%", width: "30%", height: "30%", background: "radial-gradient(circle, rgba(56, 189, 248, 0.03) 0%, transparent 70%)", filter: "blur(40px)" }} />
      </div>

      <Navbar />

      <div style={{ maxWidth: "820px", margin: "0 auto", padding: "56px 24px 100px", position: "relative", zIndex: 1 }}>

        <div style={{ textAlign: "center", marginBottom: "48px", animation: "fadeIn 0.6s cubic-bezier(0.16, 1, 0.3, 1)" }}>
          <div style={{ display: "inline-flex", alignItems: "center", justifyContent: "center", width: "72px", height: "72px", borderRadius: "24px", background: "linear-gradient(135deg, var(--glass-bg), rgba(255,255,255,0.01))", border: "1px solid var(--border-color)", marginBottom: "20px", boxShadow: "0 12px 32px rgba(0,0,0,0.2)" }}>
            <span style={{ fontSize: "36px", filter: "drop-shadow(0 4px 12px rgba(0,0,0,0.3))" }}>🧮</span>
          </div>
          <h1 className="gradient-text" style={{ fontSize: "42px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "12px", letterSpacing: "-0.02em" }}>{seoH1}</h1>

          {/* COMPLIANCE BADGES REMOVED PER CONSTRAINTS */}
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", fontWeight: "400", letterSpacing: "0.01em" }}>Professional GST calculation for Indian businesses</p>
        </div>

        <div className="glass-panel google-anno-skip" style={{ borderRadius: "28px", padding: "40px", marginBottom: "32px", animation: "fadeIn 0.8s cubic-bezier(0.16, 1, 0.3, 1)" }}>

          <div style={{ marginBottom: "32px" }}>
            <label htmlFor="gst-amount" style={{ display: "block", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase" }}>Amount (₹)</label>
            <div className="input-glow" style={{ borderRadius: "16px", border: "1px solid var(--border-color)", background: "var(--glass-bg)", display: "flex", alignItems: "center", padding: "4px 20px" }}>
              <span style={{ fontSize: "24px", color: "var(--text-secondary)", fontWeight: "500", marginRight: "12px" }}>₹</span>
              <input id="gst-amount" type="number" inputMode="decimal" value={amount}
                onWheel={(e) => e.target.blur()}
                onChange={e => {
                  const val = e.target.value;
                  if (val === "" || Number(val) >= 0) setAmount(val);
                }}
                placeholder="0.00"
                style={{ width: "100%", padding: "18px 0", background: "transparent", border: "none", fontSize: "28px", color: "var(--text-primary)", outline: "none", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", letterSpacing: "-0.02em" }}
              />
            </div>
          </div>

          <div style={{ marginBottom: "32px" }}>
            <label style={{ display: "block", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase" }}>Select a percentage</label>
            <div className="responsive-grid-rates">
              {[0, 0.25, 1.5, 3, 5, 12, 18, 28, 40].map(rate => (
                <button key={rate} onClick={() => {
                  setGstRate(rate);
                  setIsCustom(false);
                  setPreset(null);
                  setCustomRate("");
                  sendGAEvent("event", "gst_rate_changed", { new_rate: rate });
                }}
                  className="interactive-btn"
                  style={{
                    padding: "16px", borderRadius: "14px", border: "1px solid",
                    borderColor: !isCustom && gstRate === rate ? "#0076ff" : "var(--glass-border)",
                    background: !isCustom && gstRate === rate ? "rgba(0,118,255, 0.16)" : "var(--glass-bg)",
                    color: !isCustom && gstRate === rate ? "var(--text-primary)" : "var(--text-secondary)",
                    fontWeight: "700", cursor: "pointer", fontSize: "16px",
                    boxShadow: !isCustom && gstRate === rate ? "0 4px 16px rgba(0,118,255, 0.2), inset 0 1px 1px var(--border-color)" : "none"
                  }}>
                  {rate}%
                </button>
              ))}

              <button onClick={() => { setIsCustom(true); setPreset(null); }}
                className="interactive-btn"
                style={{
                  padding: "16px", borderRadius: "14px", border: "1px solid",
                  borderColor: isCustom ? "#0076ff" : "var(--glass-border)",
                  background: isCustom ? "rgba(0,118,255, 0.16)" : "var(--glass-bg)",
                  color: isCustom ? "var(--text-primary)" : "var(--text-secondary)",
                  fontWeight: "700", cursor: "pointer", fontSize: "15px",
                  boxShadow: isCustom ? "0 4px 16px rgba(0,118,255, 0.2), inset 0 1px 1px var(--border-color)" : "none"
                }}>
                Custom
              </button>
            </div>

            {isCustom && (
              <div style={{ marginTop: "16px", animation: "fadeIn 0.3s ease" }}>
                <label htmlFor="gst-custom-rate" style={{ display: "none" }}>Custom GST Rate</label>
                <div className="input-glow" style={{ borderRadius: "14px", border: "1px solid rgba(56, 189, 248, 0.4)", background: "rgba(0,118,255, 0.05)", display: "flex", alignItems: "center", padding: "0 16px" }}>
                  <input id="gst-custom-rate" aria-label="Custom GST Rate" type="number" inputMode="decimal" value={customRate}
                    onWheel={(e) => e.target.blur()}
                    onChange={e => {
                      const val = e.target.value;
                      if (val === "" || (Number(val) >= 0 && Number(val) <= 100)) setCustomRate(val);
                    }}
                    placeholder="Enter custom percentage (e.g., 3)"
                    style={{ width: "100%", padding: "16px 0", background: "transparent", border: "none", fontSize: "16px", color: "var(--text-primary)", outline: "none", fontWeight: "600" }} />
                  <span style={{ color: "#38bdf8", fontWeight: "700" }}>%</span>
                </div>
              </div>
            )}
            <div style={{ marginTop: "16px", padding: "12px", background: "rgba(239, 68, 68, 0.05)", borderLeft: "3px solid #ef4444", borderRadius: "0 8px 8px 0" }}>
              <p style={{ color: "var(--text-secondary)", fontSize: "12px", lineHeight: "1.5" }}>
                <strong>Warning:</strong> This calculator performs arithmetic using the percentage you select. It does not determine which GST rate legally applies to your supply. Verify the HSN/SAC, supply conditions, transaction date and current official notification.
              </p>
            </div>
          </div>

          <div style={{ marginBottom: "32px" }}>
            <label htmlFor="gst-cess-rate" style={{ display: "block", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase" }}>Compensation Cess (Optional)</label>
            <div className="input-glow" style={{ borderRadius: "16px", border: "1px solid var(--border-color)", background: "var(--glass-bg)", display: "flex", alignItems: "center", padding: "4px 20px" }}>
              <input id="gst-cess-rate" type="number" inputMode="decimal" value={cessRate === 0 ? "" : cessRate}
                onWheel={(e) => e.target.blur()}
                onChange={e => {
                  const val = e.target.value;
                  if (val === "" || Number(val) >= 0) setCessRate(val === "" ? 0 : Number(val));
                }}
                placeholder="0"
                style={{ width: "100%", padding: "14px 0", background: "transparent", border: "none", fontSize: "18px", color: "var(--text-primary)", outline: "none", fontWeight: "600", fontFamily: "'Plus Jakarta Sans',sans-serif" }}
              />
              <span style={{ fontSize: "18px", color: "var(--text-secondary)", fontWeight: "500", marginLeft: "12px" }}>%</span>
            </div>
            <p style={{ color: "var(--text-secondary)", fontSize: "11px", marginTop: "8px", paddingLeft: "4px" }}>Applicable mostly on 28% slab goods like automobiles, tobacco, and aerated drinks.</p>
          </div>

          <div style={{ marginBottom: "32px" }}>
            <label style={{ display: "block", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px", fontSize: "13px", letterSpacing: "0.1em", textTransform: "uppercase" }}>Transaction Type</label>
            <div className="responsive-grid">
              {[["intra", "🏙 Intra-State", "CGST + SGST"], ["inter", "🌐 Inter-State", "IGST only"]].map(([val, label, sub]) => (
                <button key={val} onClick={() => setTransactionType(val)}
                  className="interactive-btn"
                  style={{
                    padding: "16px 20px", borderRadius: "16px", border: "1px solid",
                    borderColor: transactionType === val ? "#0076ff" : "var(--glass-border)",
                    background: transactionType === val ? "linear-gradient(135deg, rgba(0,118,255, 0.15), rgba(0,198,255, 0.05))" : "var(--glass-bg)",
                    color: transactionType === val ? "#bae6fd" : "var(--text-secondary)",
                    cursor: "pointer", textAlign: "left",
                    boxShadow: transactionType === val ? "0 4px 16px rgba(0,118,255, 0.15), inset 0 1px 1px var(--border-color)" : "none"
                  }}>
                  <div style={{ fontWeight: "700", fontSize: "15px", marginBottom: "4px", color: transactionType === val ? "#fff" : "var(--text-primary)" }}>{label}</div>
                  <div style={{ fontSize: "13px", color: transactionType === val ? "#38bdf8" : "var(--text-secondary)", fontWeight: "500" }}>{sub}</div>
                </button>
              ))}
            </div>
          </div>

          <div className="responsive-grid" style={{ marginBottom: "16px" }}>
            {[["exclusive", "➕ Add GST (Exclusive)", "#0076ff", "rgba(0,118,255,0.2)"], ["inclusive", "➖ Remove GST (Inclusive)", "#ec4899", "rgba(236,72,153,0.2)"]].map(([val, label, color, bg]) => (
              <button key={val} onClick={() => setType(val)}
                className="interactive-btn"
                style={{
                  padding: "16px 20px", borderRadius: "16px", border: "1px solid",
                  borderColor: type === val ? color : "var(--glass-border)",
                  background: type === val ? bg : "var(--glass-bg)",
                  color: type === val ? "#fff" : "var(--text-secondary)",
                  fontWeight: "700", cursor: "pointer", fontSize: "15px",
                  boxShadow: type === val ? `0 4px 16px ${bg}, inset 0 1px 1px var(--border-color)` : "none"
                }}>
                {label}
              </button>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px", background: "var(--glass-bg)", borderRadius: "16px", border: "1px solid var(--glass-border)", transition: "all 0.3s ease" }}>
            <div>
              <p style={{ color: "var(--text-primary)", fontWeight: "700", fontSize: "15px", marginBottom: "2px" }}>Auto Round Off</p>
              <p style={{ color: "var(--text-secondary)", fontSize: "13px", fontWeight: "500" }}>e.g. ₹1180.42 → ₹1180.00</p>
            </div>
            <div onClick={() => setRoundOff(!roundOff)} style={{ width: "52px", height: "28px", borderRadius: "16px", background: roundOff ? "#0076ff" : "var(--border-color)", cursor: "pointer", position: "relative", transition: "background 0.3s", boxShadow: roundOff ? "0 0 12px rgba(0,118,255, 0.4)" : "inset 0 2px 4px rgba(0,0,0,0.2)" }}>
              <div style={{ position: "absolute", top: "4px", left: roundOff ? "28px" : "4px", width: "20px", height: "20px", borderRadius: "50%", background: "#fff", transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)", boxShadow: "0 2px 4px rgba(0,0,0,0.2)" }} />
            </div>
          </div>
        </div>

        {result && (
          <div style={{ animation: "fadeIn 0.5s cubic-bezier(0.16, 1, 0.3, 1)" }}>

            <div style={{ background: type === "inclusive" ? "linear-gradient(145deg, rgba(0,198,255,0.15), rgba(16,185,129,0.1))" : "linear-gradient(145deg, rgba(0,118,255, 0.15), rgba(0,118,255,0.1))", border: type === "inclusive" ? "1px solid rgba(0,198,255,0.35)" : "1px solid rgba(0,118,255, 0.3)", borderRadius: "28px", padding: "48px 32px", textAlign: "center", marginBottom: "24px", position: "relative", overflow: "hidden", animation: "glowPulse 4s infinite" }}>
              <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "1px", background: "linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)" }} />

              {type === "exclusive" ? (
                <>
                  <p style={{ color: "#bae6fd", fontSize: "13px", fontWeight: "800", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "16px", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))" }}>Final Total Amount</p>
                  <p style={{ fontSize: "clamp(36px, 10vw, 64px)", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", background: "linear-gradient(135deg, #ffffff, #bae6fd)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "countUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)", lineHeight: 1.1, wordBreak: "break-word", filter: "drop-shadow(0 4px 20px rgba(0,118,255, 0.3))" }}>
                    ₹{fmt(result.total)}
                  </p>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "12px", background: "var(--glass-bg)", padding: "8px 20px", borderRadius: "30px", marginTop: "24px", border: "1px solid var(--glass-bg)", flexWrap: "wrap", justifyContent: "center" }}>
                    <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "500" }}><strong style={{ color: "var(--text-primary)" }}>₹{fmt(result.base)}</strong> Base</span>
                    <span style={{ color: "#475569" }}>+</span>
                    <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "500" }}><strong style={{ color: "var(--text-primary)" }}>₹{fmt(result.gst)}</strong> GST</span>
                    {cessRate > 0 && (
                      <>
                        <span style={{ color: "#475569" }}>+</span>
                        <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "500" }}><strong style={{ color: "var(--text-primary)" }}>₹{fmt(result.cess)}</strong> Cess</span>
                      </>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "8px", background: "rgba(0,198,255,0.12)", border: "1px solid rgba(0,198,255,0.25)", borderRadius: "50px", padding: "5px 14px", marginBottom: "20px" }}>
                    <span style={{ fontSize: "11px", color: "#2dd4bf", fontWeight: "700", letterSpacing: "0.08em" }}>GST REMOVED FROM ₹{fmt(result.total)}</span>
                  </div>
                  <p style={{ color: "#99f6e4", fontSize: "13px", fontWeight: "800", letterSpacing: "0.15em", textTransform: "uppercase", marginBottom: "16px", filter: "drop-shadow(0 2px 4px rgba(0,0,0,0.5))" }}>Base Amount (GST Removed)</p>
                  <p style={{ fontSize: "clamp(36px, 10vw, 64px)", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", background: "linear-gradient(135deg, #ffffff, #99f6e4)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", animation: "countUp 0.4s cubic-bezier(0.16, 1, 0.3, 1)", lineHeight: 1.1, wordBreak: "break-word", filter: "drop-shadow(0 4px 20px rgba(0,198,255,0.3))" }}>
                    ₹{fmt(result.base)}
                  </p>
                  <div style={{ display: "inline-flex", alignItems: "center", gap: "12px", background: "var(--glass-bg)", padding: "8px 20px", borderRadius: "30px", marginTop: "24px", border: "1px solid var(--glass-bg)", flexWrap: "wrap", justifyContent: "center" }}>
                    <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "500" }}><strong style={{ color: "var(--text-primary)" }}>₹{fmt(result.base)}</strong> Base</span>
                    <span style={{ color: "#475569" }}>+</span>
                    <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "500" }}><strong style={{ color: "#2dd4bf" }}>₹{fmt(result.gst)}</strong> GST</span>
                    {cessRate > 0 && (
                      <>
                        <span style={{ color: "#475569" }}>+</span>
                        <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "500" }}><strong style={{ color: "#2dd4bf" }}>₹{fmt(result.cess)}</strong> Cess</span>
                      </>
                    )}
                    <span style={{ color: "#475569" }}>=</span>
                    <span style={{ color: "var(--text-secondary)", fontSize: "14px", fontWeight: "500" }}><strong style={{ color: "var(--text-primary)" }}>₹{fmt(result.total)}</strong> Paid</span>
                  </div>
                </>
              )}
            </div>


            <div className="responsive-grid" style={{ gap: "16px", marginBottom: "24px" }}>
              {[
                { label: "Base Amount", value: result.base, color: "#93c5fd", icon: "💎" },
                { label: `Total GST (${activeRate}%)`, value: result.gst, color: "#bae6fd", icon: "🏛" },
                ...(cessRate > 0 ? [{ label: `Cess (${cessRate}%)`, value: result.cess, color: "#f87171", icon: "🔥" }] : []),
                ...(transactionType === "intra"
                  ? [
                    { label: (
                      <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        CGST
                        <span className="tooltip-container" tabIndex="0" title="Central Goods and Services Tax: Collected by the Central Government on intra-state sales.">
                          <svg width="14" height="14" fill="none" stroke="var(--text-secondary)" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4m0-4h.01"></path></svg>
                        </span>
                      </span>
                    ), value: result.cgst, color: "#5eead4", icon: "🏛" },
                    { label: (
                      <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                        SGST
                        <span className="tooltip-container" tabIndex="0" title="State Goods and Services Tax: Collected by the State Government on intra-state sales.">
                          <svg width="14" height="14" fill="none" stroke="var(--text-secondary)" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4m0-4h.01"></path></svg>
                        </span>
                      </span>
                    ), value: result.sgst, color: "#7dd3fc", icon: "🏛" }
                  ]
                  : [{ label: (
                    <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                      IGST
                      <span className="tooltip-container" tabIndex="0" title="Integrated Goods and Services Tax: Collected by the Central Government on inter-state sales.">
                        <svg width="14" height="14" fill="none" stroke="var(--text-secondary)" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4m0-4h.01"></path></svg>
                      </span>
                    </span>
                  ), value: result.igst, color: "#fcd34d", icon: "🌐" }]),
                ...(result.adjustment && result.adjustment !== "0.00" && result.adjustment !== "0"
                  ? [{ label: "Rounding Adjustment", value: result.adjustment, color: "#cbd5e1", icon: "⚖️" }]
                  : [])
              ].map((item, idx) => (
                <div key={item.label} className="breakdown-card glass-panel" style={{ borderRadius: "20px", padding: "24px", display: "flex", flexDirection: "column", justifyContent: "space-between", animation: `fadeIn 0.5s ease ${(idx + 1) * 0.1}s both` }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "16px" }}>
                    <span style={{ fontSize: "16px" }}>{item.icon}</span>
                    <p style={{ color: "var(--text-secondary)", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.08em" }}>{item.label}</p>
                  </div>
                  <p style={{ fontSize: "28px", fontWeight: "800", color: item.color, fontFamily: "'Plus Jakarta Sans',sans-serif", textShadow: `0 4px 12px ${item.color}40` }}>₹{fmt(item.value)}</p>
                </div>
              ))}
            </div>

            <div className="glass-panel" style={{ borderRadius: "20px", padding: "28px", marginBottom: "24px" }}>
              <p style={{ color: "var(--text-primary)", fontSize: "13px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "20px" }}>Visual Breakdown</p>
              <div style={{ height: "14px", borderRadius: "8px", overflow: "hidden", display: "flex", gap: "4px", background: "var(--glass-bg)", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)" }}>
                <div style={{ width: result.baseBarWidth + "%", background: "linear-gradient(90deg, #2563eb, #60a5fa)", borderRadius: "8px", transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 100%)" }}/>
                </div>
                <div style={{ width: result.gstBarWidth + "%", background: "linear-gradient(90deg, #0076ff, #00c6ff)", borderRadius: "8px", transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)", position: "relative", overflow: "hidden" }}>
                  <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 100%)" }}/>
                </div>
                {cessRate > 0 && (
                  <div style={{ width: result.cessBarWidth + "%", background: "linear-gradient(90deg, #ef4444, #f87171)", borderRadius: "8px", transition: "width 0.8s cubic-bezier(0.16, 1, 0.3, 1)", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, background: "linear-gradient(180deg, rgba(255,255,255,0.2) 0%, transparent 100%)" }}/>
                  </div>
                )}
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: "16px", flexWrap: "wrap", gap: "10px" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "12px", height: "12px", borderRadius: "4px", background: "#0076ff" }} />
                  <span style={{ fontSize: "14px", color: "var(--text-primary)", fontWeight: "600" }}>Base <span style={{ color: "var(--text-secondary)", fontWeight: "500", marginLeft: "4px" }}>{result.basePercent}%</span></span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  <div style={{ width: "12px", height: "12px", borderRadius: "4px", background: "#0076ff" }} />
                  <span style={{ fontSize: "14px", color: "var(--text-primary)", fontWeight: "600" }}>Tax <span style={{ color: "var(--text-secondary)", fontWeight: "500", marginLeft: "4px" }}>{result.gstPercent}%</span></span>
                </div>
                {cessRate > 0 && (
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <div style={{ width: "12px", height: "12px", borderRadius: "4px", background: "#ef4444" }} />
                    <span style={{ fontSize: "14px", color: "var(--text-primary)", fontWeight: "600" }}>Cess <span style={{ color: "var(--text-secondary)", fontWeight: "500", marginLeft: "4px" }}>{result.cessPercent}%</span></span>
                  </div>
                )}
              </div>
            </div>

            <div style={{ background: "rgba(255,255,255,0.01)", border: "1px dashed var(--border-color)", borderRadius: "16px", padding: "20px 24px", marginBottom: "24px" }}>
              <p style={{ color: "var(--text-secondary)", fontSize: "12px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "12px" }}>Calculation Formula Used</p>
              <p style={{ color: "#38bdf8", fontSize: "14px", fontFamily: "monospace", letterSpacing: "0.05em", background: "var(--glass-bg)", padding: "12px", borderRadius: "8px", border: "1px solid rgba(0,118,255, 0.1)" }}>
                {type === "exclusive"
                  ? `GST = ₹${amount} × ${activeRate} ÷ 100 = ₹${result.gst}${cessRate > 0 ? `\nCess = ₹${amount} × ${cessRate} ÷ 100 = ₹${result.cess}` : ""}`
                  : `Base = ₹${amount} × 100 ÷ (100 + ${activeRate} + ${cessRate}) = ₹${result.base}`}
              </p>
            </div>

            <div className="responsive-grid-3">
              <button onClick={addToHistory} className="interactive-btn"
                style={{
                  width: "100%", padding: "18px",
                  background: "linear-gradient(135deg, rgba(0,118,255,0.15), rgba(37,99,235,0.05))",
                  border: "1px solid rgba(0,118,255,0.3)",
                  borderRadius: "16px", color: "#93c5fd",
                  fontSize: "15px", fontWeight: "700", cursor: "pointer",
                  boxShadow: "0 4px 16px rgba(37,99,235,0.15)",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "10px"
                }}>
                💾 Save Result
              </button>

              <button onClick={copyResult} className="interactive-btn"
                style={{
                  width: "100%", padding: "18px",
                  background: copied ? "linear-gradient(135deg, rgba(16,185,129,0.2), rgba(52,211,153,0.1))" : "linear-gradient(135deg, rgba(0,118,255, 0.2), rgba(0,198,255, 0.1))",
                  border: `1px solid ${copied ? "rgba(52,211,153,0.4)" : "rgba(0,118,255, 0.4)"}`,
                  borderRadius: "16px", color: copied ? "#6ee7b7" : "#bae6fd",
                  fontSize: "15px", fontWeight: "700", cursor: "pointer",
                  boxShadow: copied ? "0 4px 16px rgba(16,185,129,0.2)" : "0 4px 16px rgba(0,118,255, 0.2)",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "10px"
                }}>
                {copied ? "✓ Copied!" : "📋 Copy Result"}
              </button>

              <button
                onClick={clearAll}
                className="interactive-btn"
                style={{
                  width: "100%", padding: "18px",
                  background: "linear-gradient(135deg, rgba(239,68,68,0.1), rgba(220,38,38,0.05))",
                  border: "1px solid rgba(239,68,68,0.3)", borderRadius: "16px", color: "#fca5a5",
                  fontSize: "15px", fontWeight: "700", cursor: "pointer",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "10px"
                }}>
                🗑 Clear All
              </button>
            </div>

            <button
              onClick={() => {
                const url = new URL(window.location.href);
                url.search = "";
                if (amount) url.searchParams.set("amount", amount);
                url.searchParams.set("rate", String(isNaN(activeRate) ? gstRate : activeRate));
                url.searchParams.set("type", type);
                url.searchParams.set("supply", transactionType);
                navigator.clipboard?.writeText(url.toString());
                setLinkCopied(true);
                setTimeout(() => setLinkCopied(false), 2000);
              }}
              className="interactive-btn"
              style={{
                width: "100%", marginTop: "12px", padding: "14px",
                background: linkCopied ? "rgba(16,185,129,0.12)" : "var(--glass-bg)",
                border: `1px solid ${linkCopied ? "rgba(16,185,129,0.4)" : "var(--border-color)"}`,
                borderRadius: "14px", color: linkCopied ? "#10b981" : "var(--text-primary)",
                fontSize: "14px", fontWeight: "600", cursor: "pointer",
                display: "flex", alignItems: "center", justifyContent: "center", gap: "8px"
              }}>
              {linkCopied ? "✓ Shareable Link Copied!" : "🔗 Copy Shareable Calculation Link"}
            </button>

            {/* Bridge to Free Invoice Generator */}
            <div style={{ marginTop: "24px", textAlign: "center", background: "rgba(0,118,255,0.05)", border: "1px dashed rgba(56,189,248,0.25)", borderRadius: "16px", padding: "18px" }}>
              <p style={{ margin: "0 0 8px 0", fontSize: "14px", color: "var(--text-secondary)" }}>
                Need to bill this amount to a client?
              </p>
              <Link href="/invoice-generator" style={{ color: "#38bdf8", fontWeight: "700", fontSize: "14px", textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "6px" }}>
                Generate Free GST Invoice with UPI QR →
              </Link>
            </div>
          </div>
        )}

        {history.length > 0 && (
          <div className="glass-panel" style={{ marginTop: "40px", borderRadius: "24px", padding: "32px", animation: "fadeIn 0.6s ease" }}>
            <p style={{ color: "var(--text-primary)", fontSize: "14px", fontWeight: "700", textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px" }}>
              <span>🕒</span> Saved Calculations
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              {history.map((h, i) => (
                <div key={i + h.time} onClick={() => setAmount(h.amount)} className="breakdown-card"
                  style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "16px 20px", background: "var(--glass-bg)", border: "1px solid var(--glass-bg)", borderRadius: "16px", cursor: "pointer" }}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
                    <span style={{ color: "var(--text-primary)", fontSize: "15px", fontWeight: "600" }}>₹{fmt(h.amount)} <span style={{ color: "var(--text-secondary)", fontWeight: "400" }}>@ {h.rate}%</span></span>
                    <span style={{ color: "var(--text-secondary)", fontSize: "11px", textTransform: "uppercase", letterSpacing: "0.05em" }}>{h.type} • {h.time}</span>
                    {h.hasAdjustment && (
                      <span style={{ color: "#cbd5e1", fontSize: "11px", marginTop: "2px" }}>Adj: ₹{h.adjustment}</span>
                    )}
                  </div>
                  <span style={{ color: "#bae6fd", fontWeight: "800", fontSize: "18px", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>₹{fmt(h.total)}</span>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
