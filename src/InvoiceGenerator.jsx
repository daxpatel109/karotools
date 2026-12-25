"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import Navbar from "./components/Navbar";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { QRCodeCanvas } from "qrcode.react";
import { sendGAEvent } from "@next/third-parties/google";
import { calcLineItem, calcInvoiceTotals, fmtINRString } from "./lib/invoiceMath";
import { buildUpiPaymentUri } from "./lib/upiPaymentUri";
import { calculatePdfSlices } from "./lib/pdfPagination";

const emptyItem = () => ({ desc: "", hsn: "", qty: 1, rate: "", discount: 0, gst: 18, uqc: "" });

const genInvoiceNo = () => {
  const y = new Date().getFullYear();
  const n = String(Math.floor(Math.random() * 9000) + 1000);
  return `INV-${y}-${n}`;
};

const fmtINR = (n) => fmtINRString(n);

const INDIAN_STATES = [
  "Select State", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", 
  "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka", "Kerala", "Ladakh", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", 
  "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", 
  "Uttarakhand", "West Bengal", "Andaman and Nicobar", "Chandigarh", "Dadra and Nagar Haveli and Daman and Diu", 
  "Delhi", "Lakshadweep", "Puducherry"
];

const isValidGSTIN = (g) => {
  if (!g || !g.trim()) return true;
  return /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/.test(g.trim().toUpperCase());
};

export default function InvoiceGenerator() {
  const [invoice, setInvoice] = useState({ number: "", date: "", due: "", notes: "Payment due within 15 days. Thank you for your business!", reverseCharge: "No", signatoryName: "" });
  const [seller, setSeller] = useState({ name: "", address: "", state: "Select State", gstin: "", pan: "", udyam: "", phone: "", email: "", logo: "" });
  const [buyer, setBuyer] = useState({ name: "", address: "", state: "Select State", gstin: "", phone: "", email: "", deliveryAddressToggle: false, deliveryAddress: "" });
  const [bank, setBank] = useState({ accName: "", accNo: "", ifsc: "", upi: "" });
  const [items, setItems] = useState([emptyItem()]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [currency, setCurrency] = useState("INR");
  const [isExportLUT, setIsExportLUT] = useState(false);
  const [lutArn, setLutArn] = useState("");
  const [showAttribution, setShowAttribution] = useState(true);
  const [savedClients, setSavedClients] = useState([]);
  const [selectedClientId, setSelectedClientId] = useState("");
  const [saveNotification, setSaveNotification] = useState("");

  const CURRENCY_SYMBOLS = {
    INR: "₹",
    USD: "$",
    EUR: "€",
    GBP: "£",
    AED: "AED ",
    CAD: "C$"
  };
  const currSymbol = CURRENCY_SYMBOLS[currency] || "₹";

  useEffect(() => {
    const savedStr = localStorage.getItem("inv_data_v2");
    let parsed = null;
    try { parsed = savedStr ? JSON.parse(savedStr) : null; } catch { /* ignore */ }
    
    setInvoice({ ...({ number: genInvoiceNo(), date: new Date().toISOString().split("T")[0], due: "", notes: "Payment due within 15 days. Thank you for your business!", reverseCharge: "No", signatoryName: "" }), ...(parsed?.invoice || {}) });
    setSeller({ ...({ name: "", address: "", state: "Select State", gstin: "", pan: "", udyam: "", phone: "", email: "", logo: "" }), ...(parsed?.seller || {}) });
    setBuyer({ ...({ name: "", address: "", state: "Select State", gstin: "", phone: "", email: "", deliveryAddressToggle: false, deliveryAddress: "" }), ...(parsed?.buyer || {}) });
    setBank({ ...({ accName: "", accNo: "", ifsc: "", upi: "" }), ...(parsed?.bank || {}) });
    if (parsed?.items && Array.isArray(parsed.items) && parsed.items.length > 0) {
      setItems(parsed.items.map(item => ({ ...emptyItem(), ...item })));
    }
    if (parsed?.currency) setCurrency(parsed.currency);
    if (parsed?.isExportLUT !== undefined) setIsExportLUT(parsed.isExportLUT);
    if (parsed?.lutArn) setLutArn(parsed.lutArn);
    try {
      const rawClients = localStorage.getItem("inv_saved_clients");
      if (rawClients) setSavedClients(JSON.parse(rawClients));
    } catch { /* ignore */ }
    setIsLoaded(true);
  }, []);
  const [transType, setTransType] = useState("intra");
  const [isExporting, setIsExporting] = useState(false);
  const [sidebarWidth, setSidebarWidth] = useState(480);
  const [isDragging, setIsDragging] = useState(false);
  const previewRef = useRef();

  // SEO
  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Free GST Invoice Generator India – Download PDF";
    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement('meta');
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }
    metaDescription.content = "Create a GST-compliant invoice online and download PDF instantly. Free invoice generator for Indian freelancers and small businesses.";
  }, []);

  // Track start event once per load
  useEffect(() => {
    sendGAEvent("event", "invoice_generator_started", { tool_name: "Invoice Generator" });
  }, []);

  useEffect(() => {
    if (!isDragging) return;
    const onMouseMove = (e) => {
      let newW = e.clientX;
      if (newW < 320) newW = 320;
      if (newW > 850) newW = 850;
      setSidebarWidth(newW);
      document.body.style.userSelect = "none";
    };
    const onMouseUp = () => {
      setIsDragging(false);
      document.body.style.userSelect = "";
    };
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("mouseup", onMouseUp);
    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mouseup", onMouseUp);
    };
  }, [isDragging]);

  useEffect(() => {
    if (isLoaded) {
      localStorage.setItem("inv_data_v2", JSON.stringify({ invoice, seller, buyer, bank, items, currency, isExportLUT, lutArn }));
    }
  }, [invoice, seller, buyer, bank, items, currency, isExportLUT, lutArn, isLoaded]);

  useEffect(() => {
    window.scrollTo(0, 0);
    document.title = "Free GST Invoice Generator with MSME Compliance | KaroTools";
    let meta = document.querySelector('meta[name="description"]');
    if (!meta) { meta = document.createElement('meta'); meta.name = "description"; document.head.appendChild(meta); }
    meta.content = "Create professional GST invoices instantly with built-in MSME 45-day payment rule protections. Download as PDF. Free for Indian freelancers.";
  }, []);

  // Auto-detect Intra/Inter state based on State Dropdown (Overrides GSTIN prefix logic)
  useEffect(() => {
    if (seller.state && buyer.state && seller.state !== "Select State" && buyer.state !== "Select State") {
      setTransType(seller.state === buyer.state ? "intra" : "inter");
    } else if (seller.gstin && buyer.gstin && seller.gstin.length >= 2 && buyer.gstin.length >= 2) {
      // Fallback to GSTIN if states aren't selected
      const sCode = seller.gstin.substring(0, 2);
      const bCode = buyer.gstin.substring(0, 2);
      setTransType(sCode === bCode ? "intra" : "inter");
    } else {
      setTransType("intra"); // Default
    }
  }, [seller.state, buyer.state, seller.gstin, buyer.gstin]);

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    if (file.size > 500000) return alert("Logo must be under 500KB");
    const reader = new FileReader();
    reader.onload = (ev) => setSeller({ ...seller, logo: ev.target.result });
    reader.readAsDataURL(file);
  };

  const clearData = () => {
    if(window.confirm("Are you sure you want to clear all data? This cannot be undone.")) {
      localStorage.removeItem("inv_data_v2");
      window.location.reload();
    }
  };

  const handleSaveClient = () => {
    if (!buyer.name || !buyer.name.trim()) {
      alert("Please enter a Client Name before saving.");
      return;
    }
    const newClient = {
      id: "client_" + Date.now(),
      name: buyer.name.trim(),
      address: buyer.address || "",
      state: buyer.state || "Select State",
      gstin: buyer.gstin || "",
      email: buyer.email || "",
      phone: buyer.phone || "",
      deliveryAddressToggle: !!buyer.deliveryAddressToggle,
      deliveryAddress: buyer.deliveryAddress || ""
    };
    const existingIndex = savedClients.findIndex(c => c.name.toLowerCase() === newClient.name.toLowerCase());
    let updated;
    if (existingIndex >= 0) {
      updated = [...savedClients];
      updated[existingIndex] = { ...newClient, id: savedClients[existingIndex].id };
    } else {
      updated = [...savedClients, newClient];
    }
    setSavedClients(updated);
    setSelectedClientId(existingIndex >= 0 ? savedClients[existingIndex].id : newClient.id);
    localStorage.setItem("inv_saved_clients", JSON.stringify(updated));
    setSaveNotification(`Saved "${newClient.name}"!`);
    setTimeout(() => setSaveNotification(""), 3500);
  };

  const handleSelectClient = (id) => {
    setSelectedClientId(id);
    if (!id) return;
    const found = savedClients.find(c => c.id === id);
    if (found) {
      setBuyer({
        name: found.name,
        address: found.address,
        state: found.state,
        gstin: found.gstin,
        email: found.email,
        phone: found.phone,
        deliveryAddressToggle: found.deliveryAddressToggle,
        deliveryAddress: found.deliveryAddress
      });
    }
  };

  const handleDeleteClient = () => {
    if (!selectedClientId) return;
    const found = savedClients.find(c => c.id === selectedClientId);
    if (!found) return;
    if (window.confirm(`Delete "${found.name}" from your saved clients?`)) {
      const updated = savedClients.filter(c => c.id !== selectedClientId);
      setSavedClients(updated);
      setSelectedClientId("");
      localStorage.setItem("inv_saved_clients", JSON.stringify(updated));
    }
  };

  const lineResults = items.map(item => calcLineItem(item.qty, item.rate, item.discount, isExportLUT ? 0 : item.gst, transType === "inter" || isExportLUT, item.desc, item.hsn));
  const calculatedTotals = calcInvoiceTotals(lineResults);

  const exportCSV = () => {
    sendGAEvent("event", "invoice_csv_exported", { tool_name: "Invoice Generator" });
    const rows = [
      ["Invoice Number", invoice.number],
      ["Invoice Date", invoice.date],
      ["Currency", currency],
      ["Tax Type", isExportLUT ? "Export LUT (0% IGST)" : (transType === "inter" ? "Inter-state (IGST)" : "Intra-state (CGST + SGST)")],
      ["Seller Name", seller.name],
      ["Seller GSTIN", seller.gstin],
      ["Seller State", seller.state],
      ["Buyer Name", buyer.name],
      ["Buyer GSTIN", buyer.gstin],
      ["Buyer State", buyer.state],
      ["Taxable Amount", calculatedTotals.baseStr],
      ["CGST", calculatedTotals.cgstStr],
      ["SGST", calculatedTotals.sgstStr],
      ["IGST", calculatedTotals.igstStr],
      ["Total Amount", calculatedTotals.finalTotalStr],
      [""],
      ["Description", "HSN/SAC", "Qty", "Rate", "Discount %", "GST %", "Total"]
    ];
    items.forEach((item, i) => {
      const c = lineResults[i];
      if (!c.isBlank) {
        rows.push([item.desc, item.hsn, item.qty, item.rate, item.discount || 0, isExportLUT ? 0 : item.gst, c.valid ? c.finalTotalStr : "Invalid"]);
      }
    });

    const csvContent = "data:text/csv;charset=utf-8," + rows.map(e => e.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Invoice_${invoice.number}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Dynamic Notes Injection for MSME
  const msmeWarning = "\n\nAs per Section 43B(h) of the MSME Act, payments delayed beyond 45 days attract compound interest at 3x the RBI bank rate, and the buyer will forfeit tax deductions on this invoice amount.";
  
  const updateItem = (i, k, v) => { const u = [...items]; u[i] = { ...u[i], [k]: v }; setItems(u); };
  const addItem = () => setItems([...items, emptyItem()]);
  const removeItem = (i) => items.length > 1 && setItems(items.filter((_, idx) => idx !== i));

  // Calculations moved to pure invoiceMath module

  const downloadPDF = async () => {
    if (!previewRef.current || isExporting) return;
    const hasMeaningfulItem = items.some((item, i) => {
      const c = lineResults[i];
      return c.valid && (c.grossBaseStr !== "0.00" || item.desc.trim() !== "");
    });

    if (calculatedTotals.hasInvalid || !hasMeaningfulItem) {
      alert("Please add at least one valid item before generating the PDF.");
      return;
    }
    
    if (buyer.deliveryAddressToggle && !buyer.deliveryAddress.trim()) {
      alert("Enter the delivery address or turn off 'Delivery address is different'.");
      return;
    }
    sendGAEvent("event", "invoice_generated", { tool_name: "Invoice Generator" });
    setIsExporting(true);
    
    // Temporarily remove transform to capture full resolution
    const a4Container = document.getElementById("a4-container");
    const originalTransform = a4Container ? a4Container.style.transform : "";
    if (a4Container) a4Container.style.transform = "scale(1)";
    
    // Give browser a frame to apply the transform
    await new Promise(r => setTimeout(r, 50));

    try {
      const canvas = await html2canvas(previewRef.current, { scale: 3, useCORS: true });
      if (canvas.width === 0 || canvas.height === 0) {
        throw new Error("Invalid canvas dimensions");
      }

      const containerRect = previewRef.current.getBoundingClientRect();
      const scaleToCanvas = canvas.height / containerRect.height;

      const elements = Array.from(previewRef.current.querySelectorAll('[data-pdf-boundary]'));
      const boundaries = elements.map(el => {
        const rect = el.getBoundingClientRect();
        return {
          type: el.getAttribute('data-pdf-boundary'),
          top: (rect.top - containerRect.top) * scaleToCanvas,
          bottom: (rect.bottom - containerRect.top) * scaleToCanvas,
        };
      });

      const slices = calculatePdfSlices({
        canvasWidthPx: canvas.width,
        canvasHeightPx: canvas.height,
        pdfPageWidthMm: 210,
        pdfPageHeightMm: 297,
        marginTopMm: 10,
        marginBottomMm: 10,
        marginLeftMm: 10,
        marginRightMm: 10,
        boundaries: boundaries
      });

      if (!slices || slices.length === 0) {
        throw new Error("Could not calculate PDF slices");
      }

      const pdf = new jsPDF("p", "mm", "a4");

      for (let i = 0; i < slices.length; i++) {
        const slice = slices[i];
        if (i > 0) {
          pdf.addPage();
          pdf.setFontSize(9);
          pdf.setTextColor(150, 150, 150);
          pdf.text(`Invoice ${invoice.number || '0001'} — continued`, 10, 8);
        }

        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = slice.sourceHeight;
        const ctx = sliceCanvas.getContext("2d");

        ctx.drawImage(
          canvas,
          0, slice.sourceY, canvas.width, slice.sourceHeight,
          0, 0, sliceCanvas.width, sliceCanvas.height
        );

        const imgData = sliceCanvas.toDataURL("image/jpeg", 0.98);
        pdf.addImage(imgData, "JPEG", slice.destinationX, slice.destinationY, slice.destinationWidth, slice.destinationHeight);

        sliceCanvas.width = 0;
        sliceCanvas.height = 0;
      }

      const rawNo = (invoice.number || "0001").trim();
      const pdfFileName = rawNo.toUpperCase().startsWith("INV-") ? `${rawNo}.pdf` : `INV-${rawNo}.pdf`;
      pdf.save(pdfFileName);
      sendGAEvent("event", "invoice_pdf_downloaded", { tool_name: "Invoice Generator" });
    } catch {
      console.error("PDF Generation Error");
      alert("Error generating PDF. Please ensure all details are filled correctly and try again.");
    } finally {
      // Restore transform
      if (a4Container) a4Container.style.transform = originalTransform;
      setIsExporting(false);
    }
  };

  const inp = { width: "100%", padding: "12px 12px", background: "var(--glass-bg)", border: "1px solid var(--glass-border)", borderRadius: "10px", fontSize: "14px", color: "var(--text-primary)", outline: "none", transition: "all 0.2s", boxShadow: "inset 0 2px 4px rgba(0,0,0,0.2)", boxSizing: "border-box" };
  const lbl = { display: "block", fontWeight: "600", color: "var(--text-secondary)", marginBottom: "8px", fontSize: "11px", letterSpacing: "0.08em", textTransform: "uppercase" };
  const sec = { paddingBottom: "32px", marginBottom: "32px", borderBottom: "1px solid var(--glass-bg)" };

  const finalNotes = seller.udyam && !invoice.notes.includes("Section 43B(h)") 
    ? invoice.notes + msmeWarning 
    : invoice.notes;

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg-primary)", fontFamily: "'DM Sans',sans-serif", color: "var(--text-primary)" }}>
      
      <style>{`
        input::placeholder,textarea::placeholder{color:#475569}
        input:focus,textarea:focus,select:focus{border-color:rgba(0,118,255,0.5)!important;outline:none}
        select option{background:var(--bg-tertiary);color:var(--text-primary)}
        
        /* A4 Live Preview Scaling */
        .a4-preview-wrapper {
          width: 100%;
          display: flex;
          justify-content: center;
        }
        .a4-scale-container {
           /* width/height will be set by media queries */
           width: 794px;
           height: 1123px;
        }
        .a4-container {
          width: 794px;
          min-height: 1123px;
          background: #ffffff;
          color: #0f172a;
          padding: 20mm;
          box-shadow: 0 25px 50px -12px rgba(0,0,0,0.5), 0 0 0 1px var(--border-color);
          font-family: 'DM Sans', sans-serif;
          position: relative;
          transform-origin: top left;
        }
        @media (min-width: 1381px) {
           .a4-container { transform: scale(1); }
        }
        @media (max-width: 1380px) and (min-width: 1201px) {
           .a4-scale-container { width: calc(794px * 0.85); height: calc(1123px * 0.85); }
           .a4-container { transform: scale(0.85); }
        }
        @media (max-width: 1200px) {
           .a4-scale-container { width: calc(794px * 0.95); height: calc(1123px * 0.95); }
           .a4-container { transform: scale(0.95); }
        }
        @media (max-width: 992px) {
           .a4-scale-container { width: calc(794px * 0.8); height: calc(1123px * 0.8); }
           .a4-container { transform: scale(0.8); }
        }
        @media (max-width: 768px) {
           .a4-scale-container { width: calc(794px * 0.45); height: calc(1123px * 0.45); }
           .a4-container { transform: scale(0.45); }
        }
        @media (max-width: 430px) {
           .a4-scale-container { width: calc(794px * 0.40); height: calc(1123px * 0.40); }
           .a4-container { transform: scale(0.40); }
        }

        /* Responsive Layouts */
        .workspace-layout {
          display: flex;
          height: calc(100vh - 70px);
          overflow: hidden;
        }
        .editor-sidebar {
          width: var(--sidebar-width, 480px);
          min-width: var(--sidebar-width, 480px);
          background: var(--bg-secondary);
          border-right: 1px solid var(--border-color);
          overflow-y: auto;
          padding: 40px;
        }
        .editor-sidebar::-webkit-scrollbar { width: 6px; }
        .editor-sidebar::-webkit-scrollbar-thumb { background: var(--border-color); border-radius: 10px; }
        .sidebar-resizer {
          width: 8px;
          background: var(--glass-bg);
          cursor: col-resize;
          z-index: 10;
          transition: background 0.2s;
        }
        .sidebar-resizer:hover, .sidebar-resizer:active {
          background: rgba(0,118,255,0.5) !important;
        }
        .canvas-area {
          flex: 1;
          background-color: var(--bg-primary);
          background-image: radial-gradient(var(--glass-bg) 1.5px, transparent 1.5px);
          background-size: 24px 24px;
          overflow-y: auto;
          display: flex;
          flex-direction: column;
          align-items: center;
          padding: 40px 20px;
          gap: 32px;
        }
        .split-2-col {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 20px;
        }
        .split-3-col {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
          gap: 12px;
        }
        .items-grid {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }
        .items-row-2 {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }
        .items-row-3 {
          display: grid;
          grid-template-columns: 1fr 1fr auto;
          gap: 12px;
          align-items: end;
        }
        
        @media (max-width: 1200px) {
          .workspace-layout {
             flex-direction: column;
             height: auto;
             overflow: visible;
          }
          .editor-sidebar {
             width: 100% !important;
             min-width: auto !important;
             border-right: none;
             border-bottom: 1px solid var(--glass-bg);
             padding: 24px 16px;
          }
          .sidebar-resizer { display: none !important; }
          .canvas-area {
             padding: 32px 0;
             overflow: hidden;
          }
        }
        @media (max-width: 768px) {
          .split-2-col, .split-3-col {
            grid-template-columns: 1fr !important;
          }
          nav {
            padding: 0 20px !important;
          }
        }
      `}</style>

      {/* Navbar */}
      <Navbar />

      <div className="workspace-layout google-anno-skip">
          
          {/* LEFT: Editor Sidebar */}
          <div className="editor-sidebar" style={{ "--sidebar-width": `${sidebarWidth}px` }}>
            
            <div style={{ marginBottom: "40px" }}>
              <span style={{ background: "rgba(0,118,255,0.1)", color: "#38bdf8", padding: "6px 14px", borderRadius: "50px", fontSize: "11px", fontWeight: "700", letterSpacing: "0.05em", border: "1px solid rgba(0,118,255,0.2)" }}>PRO WORKSPACE</span>
              <h1 style={{ fontSize: "28px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", margin: "16px 0 8px 0", color: "var(--text-primary)", letterSpacing: "-0.5px" }}>
                GST Invoice Generator — Create GST Invoices Online for Free
              </h1>

          {/* COMPLIANCE BADGE */}
          <div style={{ display: "inline-flex", alignItems: "center", gap: "6px", background: "rgba(16, 185, 129, 0.1)", border: "1px solid rgba(16, 185, 129, 0.2)", color: "#10b981", padding: "6px 12px", borderRadius: "100px", fontSize: "13px", fontWeight: "600", marginBottom: "32px" }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M20 6L9 17l-5-5"/></svg>
            GST Invoice Fields Included
          </div>

              <p style={{ color: "var(--text-secondary)", fontSize: "14px", margin: 0 }}>Configure your professional invoice.</p>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "space-between", alignItems: "center", marginBottom: "40px", gap: "16px", paddingBottom: "24px", borderBottom: "1px solid var(--glass-bg)" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "8px", color: "#10b981", fontSize: "12px", fontWeight: "600", background: "rgba(16,185,129,0.1)", padding: "6px 12px", borderRadius: "12px", flexShrink: 0, border: "1px solid rgba(16,185,129,0.2)" }}>
                <span style={{ fontSize: "14px" }}>✅</span> Auto-saved
              </div>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <button onClick={exportCSV} style={{ background: "transparent", border: "1px solid rgba(56,189,248,0.3)", color: "#38bdf8", padding: "6px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>
                  📥 Export CSV
                </button>
                <button onClick={clearData} style={{ background: "transparent", border: "1px solid rgba(244,63,94,0.3)", color: "#fb7185", padding: "6px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer" }}>
                  Clear Data
                </button>
              </div>
            </div>

            <div style={sec}>
              <h2 style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "20px" }}>1. Invoice Details</h2>
              
              {/* Currency & Export under LUT Bar */}
              <div style={{ display: "flex", flexWrap: "wrap", gap: "16px", marginBottom: "20px", padding: "16px", background: "var(--glass-bg)", borderRadius: "12px", border: "1px solid var(--border-color)", alignItems: "flex-start" }}>
                <div style={{ flex: "1 1 180px", minWidth: "160px" }}>
                  <label htmlFor="inv-currency" style={lbl}>Currency</label>
                  <select
                    id="inv-currency"
                    value={currency}
                    onChange={e => setCurrency(e.target.value)}
                    style={{ ...inp, padding: "10px 14px", cursor: "pointer" }}
                  >
                    <option value="INR">INR (₹) - Indian Rupee</option>
                    <option value="USD">USD ($) - US Dollar</option>
                    <option value="EUR">EUR (€) - Euro</option>
                    <option value="GBP">GBP (£) - British Pound</option>
                    <option value="AED">AED - UAE Dirham</option>
                    <option value="CAD">CAD (C$) - Canadian Dollar</option>
                  </select>
                </div>

                <div style={{ flex: "2 1 240px", paddingTop: "4px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <input
                      type="checkbox"
                      id="export-lut-toggle"
                      checked={isExportLUT}
                      onChange={e => setIsExportLUT(e.target.checked)}
                      style={{ width: "16px", height: "16px", cursor: "pointer" }}
                    />
                    <label htmlFor="export-lut-toggle" style={{ fontSize: "13px", fontWeight: "600", color: isExportLUT ? "#38bdf8" : "var(--text-primary)", cursor: "pointer", userSelect: "none" }}>
                      Export of Services under LUT (Zero GST)
                    </label>
                  </div>
                  <div style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "4px", paddingLeft: "24px", lineHeight: "1.4" }}>
                    Applies 0% IGST & adds statutory export declaration under Rule 96A
                  </div>
                </div>
              </div>

              {isExportLUT && (
                <div style={{ marginBottom: "20px", padding: "14px 16px", background: "rgba(0,118,255,0.06)", border: "1px dashed rgba(56,189,248,0.3)", borderRadius: "10px" }}>
                  <label htmlFor="lut-arn" style={{ ...lbl, color: "#38bdf8" }}>LUT ARN / Reference No (Optional)</label>
                  <input
                    id="lut-arn"
                    placeholder="e.g. AD240124000123A (From GST Portal)"
                    value={lutArn}
                    onChange={e => setLutArn(e.target.value)}
                    style={{ ...inp, padding: "10px 14px" }}
                  />
                </div>
              )}

              <div className="split-3-col">
                <div><label htmlFor="inv-no" style={lbl}>Invoice No</label><input id="inv-no" value={invoice.number} onChange={e => setInvoice({...invoice, number: e.target.value})} style={inp}/></div>
                <div><label htmlFor="inv-date" style={lbl}>Invoice Date</label><input id="inv-date" type="date" value={invoice.date} onChange={e => setInvoice({...invoice, date: e.target.value})} style={inp}/></div>
                <div><label htmlFor="inv-due" style={lbl}>Due Date</label><input id="inv-due" type="date" value={invoice.due} onChange={e => setInvoice({...invoice, due: e.target.value})} style={inp}/></div>
              </div>
              <div style={{ marginTop: "16px" }}>
                <label htmlFor="inv-reverse-charge" style={lbl}>Tax payable on reverse charge?</label>
                <select id="inv-reverse-charge" aria-describedby="rev-charge-help" value={invoice.reverseCharge} onChange={e => setInvoice({...invoice, reverseCharge: e.target.value})} style={{...inp, width: "120px", cursor: "pointer"}}>
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
                <div id="rev-charge-help" style={{ fontSize: "12px", color: "var(--text-secondary)", marginTop: "4px" }}>This selection records the invoice treatment only. Verify whether reverse charge applies to the transaction.</div>
              </div>
            </div>

            <div style={sec}>
              <h2 style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "20px" }}>2. Your Details</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div>
                    <label htmlFor="seller-logo" style={lbl}>Company Logo (Optional)</label>
                    <input id="seller-logo" type="file" accept="image/*" onChange={handleLogoUpload} style={{ ...inp, padding: "8px" }} />
                    {seller.logo && <div style={{ marginTop: "8px", color: "#38bdf8", fontSize: "12px" }}>Logo uploaded successfully.</div>}
                  </div>
                  <div><label htmlFor="seller-name" style={lbl}>Business Name *</label><input id="seller-name" value={seller.name} onChange={e => setSeller({...seller, name: e.target.value})} style={inp}/></div>
                  <div><label htmlFor="seller-address" style={lbl}>Address</label><textarea id="seller-address" value={seller.address} onChange={e => setSeller({...seller, address: e.target.value})} style={{...inp, height: "80px", resize: "none"}}/></div>
                  <div>
                    <label htmlFor="seller-state" style={lbl}>State (For GST Split)</label>
                    <select id="seller-state" value={seller.state} onChange={e => setSeller({...seller, state: e.target.value})} style={inp}>
                      {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div className="split-2-col">
                    <div>
                      <label htmlFor="seller-gstin" style={lbl}>GSTIN (Optional)</label>
                      <input id="seller-gstin" value={seller.gstin} onChange={e => setSeller({...seller, gstin: e.target.value.toUpperCase()})} style={{ ...inp, borderColor: !isValidGSTIN(seller.gstin) ? "#ef4444" : "var(--glass-border)" }} maxLength={15}/>
                      {!isValidGSTIN(seller.gstin) && <div style={{ color: "#ef4444", fontSize: "11px", marginTop: "4px", fontWeight: "600" }}>Invalid GSTIN format (15 chars, e.g. 27ABCDE1234F1Z5)</div>}
                    </div>
                    <div><label htmlFor="seller-pan" style={lbl}>PAN (Optional)</label><input id="seller-pan" value={seller.pan} onChange={e => setSeller({...seller, pan: e.target.value.toUpperCase()})} style={inp} maxLength={10}/></div>
                  </div>
                  <div className="split-2-col">
                    <div><label htmlFor="seller-email" style={lbl}>Email (Optional)</label><input id="seller-email" value={seller.email} onChange={e => setSeller({...seller, email: e.target.value})} style={inp}/></div>
                    <div><label htmlFor="seller-phone" style={lbl}>Phone (Optional)</label><input id="seller-phone" value={seller.phone} onChange={e => setSeller({...seller, phone: e.target.value})} style={inp}/></div>
                  </div>
                  <div><label htmlFor="seller-udyam" style={lbl}>Udyam Registration No (Optional)</label><input id="seller-udyam" value={seller.udyam} onChange={e => setSeller({...seller, udyam: e.target.value})} style={inp} placeholder="Activates MSME 45-day rule"/></div>
                </div>
            </div>

            <div style={sec}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "16px", flexWrap: "wrap", gap: "10px" }}>
                <h2 style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", margin: 0 }}>3. Client Details</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                  {saveNotification && (
                    <span style={{ fontSize: "12px", color: "#34d399", fontWeight: "600", background: "rgba(16,185,129,0.1)", padding: "4px 8px", borderRadius: "6px" }}>
                      ✓ {saveNotification}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={handleSaveClient}
                    style={{ background: "rgba(16,185,129,0.1)", border: "1px solid rgba(16,185,129,0.3)", color: "#34d399", padding: "6px 12px", borderRadius: "8px", fontSize: "12px", fontWeight: "600", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: "4px" }}
                    title="Save this client to browser storage for 1-click loading next time"
                  >
                    💾 Save Client
                  </button>
                </div>
              </div>

              {savedClients.length > 0 && (
                <div style={{ marginBottom: "16px", padding: "12px 14px", background: "rgba(0,118,255,0.05)", borderRadius: "10px", border: "1px solid rgba(0,118,255,0.15)", display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                  <label htmlFor="saved-client-select" style={{ fontSize: "12px", color: "var(--text-secondary)", fontWeight: "600", flexShrink: 0 }}>Preset:</label>
                  <select
                    id="saved-client-select"
                    value={selectedClientId}
                    onChange={e => handleSelectClient(e.target.value)}
                    style={{ ...inp, width: "auto", flex: "1 1 180px", padding: "6px 10px", fontSize: "12px" }}
                  >
                    <option value="">-- Load a saved client --</option>
                    {savedClients.map(c => (
                      <option key={c.id} value={c.id}>{c.name} {c.state && c.state !== "Select State" ? `(${c.state})` : ""}</option>
                    ))}
                  </select>
                  {selectedClientId && (
                    <button
                      type="button"
                      onClick={handleDeleteClient}
                      style={{ background: "rgba(244,63,94,0.1)", border: "1px solid rgba(244,63,94,0.2)", color: "#fb7185", padding: "6px 10px", borderRadius: "8px", fontSize: "12px", cursor: "pointer" }}
                      title="Delete selected client preset"
                    >
                      🗑
                    </button>
                  )}
                </div>
              )}

                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div><label htmlFor="buyer-name" style={lbl}>Client Name *</label><input id="buyer-name" value={buyer.name} onChange={e => setBuyer({...buyer, name: e.target.value})} style={inp}/></div>
                  <div><label htmlFor="buyer-address" style={lbl}>Address</label><textarea id="buyer-address" value={buyer.address} onChange={e => setBuyer({...buyer, address: e.target.value})} style={{...inp, height: "80px", resize: "none"}}/></div>
                  <div>
                    <label htmlFor="buyer-state" style={lbl}>State (For GST Split)</label>
                    <select id="buyer-state" value={buyer.state} onChange={e => setBuyer({...buyer, state: e.target.value})} style={inp}>
                      {INDIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label htmlFor="buyer-gstin" style={lbl}>GSTIN (Optional)</label>
                    <input id="buyer-gstin" value={buyer.gstin} onChange={e => setBuyer({...buyer, gstin: e.target.value.toUpperCase()})} style={{ ...inp, borderColor: !isValidGSTIN(buyer.gstin) ? "#ef4444" : "var(--glass-border)" }} maxLength={15}/>
                    {!isValidGSTIN(buyer.gstin) && <div style={{ color: "#ef4444", fontSize: "11px", marginTop: "4px", fontWeight: "600" }}>Invalid GSTIN format (15 chars, e.g. 27ABCDE1234F1Z5)</div>}
                  </div>
                  <div className="split-2-col">
                    <div><label htmlFor="buyer-email" style={lbl}>Email (Optional)</label><input id="buyer-email" value={buyer.email} onChange={e => setBuyer({...buyer, email: e.target.value})} style={inp}/></div>
                    <div><label htmlFor="buyer-phone" style={lbl}>Phone (Optional)</label><input id="buyer-phone" value={buyer.phone} onChange={e => setBuyer({...buyer, phone: e.target.value})} style={inp}/></div>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "4px" }}>
                    <input type="checkbox" id="delivery-toggle" checked={buyer.deliveryAddressToggle} onChange={e => setBuyer({...buyer, deliveryAddressToggle: e.target.checked})} style={{ width: "16px", height: "16px", cursor: "pointer" }} />
                    <label htmlFor="delivery-toggle" style={{ fontSize: "14px", color: "var(--text-secondary)", cursor: "pointer", userSelect: "none" }}>Delivery address is different</label>
                  </div>
                  {buyer.deliveryAddressToggle && (
                    <div>
                      <label htmlFor="delivery-address" style={lbl}>Delivery Address</label>
                      <textarea id="delivery-address" value={buyer.deliveryAddress} onChange={e => setBuyer({...buyer, deliveryAddress: e.target.value})} style={{...inp, height: "80px", resize: "none"}}/>
                    </div>
                  )}
                </div>
            </div>

            <div style={sec}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
                <h2 style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", margin: 0 }}>4. Items</h2>
                <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                  <label htmlFor="trans-type" style={{ fontSize: "12px", color: "var(--text-secondary)" }}>Tax Type:</label>
                  <select id="trans-type" value={transType} onChange={e => setTransType(e.target.value)} style={{...inp, width: "auto", padding: "6px 12px", cursor: "pointer"}}>
                    <option value="intra">Intra-state (CGST + SGST)</option>
                    <option value="inter">Inter-state (IGST)</option>
                  </select>
                </div>
              </div>

              <div className="items-wrapper">
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  {items.map((item, i) => {
                    const c = lineResults[i];
                    return (
                    <div key={i} style={{ background: "var(--glass-bg)", padding: "16px", borderRadius: "12px", border: "1px solid var(--glass-bg)" }}>
                      <div className="items-grid">
                        <div><label htmlFor={`item-desc-${i}`} style={lbl}>Description</label><input id={`item-desc-${i}`} value={item.desc} onChange={e => updateItem(i, "desc", e.target.value)} style={inp}/></div>
                        <div className="items-row-2">
                          <div>
                            <label htmlFor={`item-hsn-${i}`} style={{ ...lbl, display: "flex", alignItems: "center", gap: "6px" }}>
                              HSN/SAC
                              <span className="tooltip-container" tabIndex="0" title="Harmonized System of Nomenclature (HSN) or Service Accounting Code (SAC).">
                                <svg width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4m0-4h.01"></path></svg>
                              </span>
                            </label>
                            <input id={`item-hsn-${i}`} value={item.hsn} onChange={e => updateItem(i, "hsn", e.target.value)} style={inp}/>
                          </div>
                          <div style={{ display: "flex", gap: "12px" }}>
                            <div style={{ flex: 1 }}><label htmlFor={`item-qty-${i}`} style={lbl}>Qty</label><input id={`item-qty-${i}`} type="number" inputMode="decimal" value={item.qty} onChange={e => updateItem(i, "qty", e.target.value)} style={inp}/></div>
                            <div style={{ flex: 1 }}>
                              <label htmlFor={`uqc-${i}`} style={lbl}>Unit/UQC</label>
                              <input id={`uqc-${i}`} aria-describedby={`uqc-help-${i}`} value={item.uqc} onChange={e => updateItem(i, "uqc", e.target.value)} style={inp} maxLength={10} placeholder="e.g. NOS"/>
                            </div>
                          </div>
                          <div id={`uqc-help-${i}`} style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "4px", gridColumn: "1 / -1" }}>Enter the applicable unit/UQC for goods. It may be left blank where not applicable.</div>
                        </div>
                        <div className="items-row-3" style={{ gridTemplateColumns: "1fr 1fr 1fr auto" }}>
                          <div><label htmlFor={`item-rate-${i}`} style={lbl}>Rate</label><input id={`item-rate-${i}`} type="number" inputMode="decimal" min="0" value={item.rate} onChange={e => updateItem(i, "rate", e.target.value)} style={inp}/></div>
                          <div><label htmlFor={`item-disc-${i}`} style={lbl}>Disc %</label><input id={`item-disc-${i}`} type="number" inputMode="decimal" min="0" max="100" value={item.discount} onChange={e => updateItem(i, "discount", e.target.value)} style={inp}/></div>
                          <div>
                            <label htmlFor={`item-gst-${i}`} style={lbl}>GST % {isExportLUT && "(0% LUT)"}</label>
                            <input 
                              id={`item-gst-${i}`}
                              type="number" inputMode="decimal" 
                              list={`gst-list-${i}`}
                              value={isExportLUT ? 0 : (item.gst === 0 && item.gst !== "" ? 0 : item.gst)} 
                              onChange={e => updateItem(i, "gst", e.target.value)}
                              disabled={isExportLUT}
                              style={{ ...inp, opacity: isExportLUT ? 0.7 : 1 }}
                            />
                            <datalist id={`gst-list-${i}`}>
                              {[0, 5, 12, 18, 28].map(r => <option key={r} value={r} />)}
                            </datalist>
                          </div>
                          <button aria-label="Remove item" onClick={() => removeItem(i)} style={{ padding: "12px 16px", background: "rgba(244,63,94,0.1)", color: "#fb7185", border: "none", borderRadius: "8px", cursor: "pointer", height: "45px", display: "flex", alignItems: "center", justifyContent: "center" }}>✕</button>
                        </div>
                        {!c.valid && <div style={{ color: "#fb7185", fontSize: "12px", marginTop: "4px", fontWeight: "600" }}>⚠️ {c.error}</div>}
                      </div>
                    </div>
                  )})}
                </div>
              </div>
              <button onClick={addItem} style={{ width: "100%", padding: "12px", marginTop: "16px", background: "rgba(0,118,255,0.1)", border: "1px dashed rgba(0,118,255,0.3)", borderRadius: "8px", color: "#38bdf8", fontWeight: "600", cursor: "pointer" }}>+ Add Item</button>
            </div>

            <div className="split-2-col">
              <div style={sec}>
                <h2 style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "20px" }}>5. Bank Details</h2>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div><label htmlFor="bank-name" style={lbl}>Account Name</label><input id="bank-name" value={bank.accName} onChange={e => setBank({...bank, accName: e.target.value})} style={inp}/></div>
                  <div><label htmlFor="bank-accno" style={lbl}>Account Number</label><input id="bank-accno" value={bank.accNo} onChange={e => setBank({...bank, accNo: e.target.value})} style={inp}/></div>
                  <div><label htmlFor="bank-ifsc" style={lbl}>IFSC Code</label><input id="bank-ifsc" value={bank.ifsc} onChange={e => setBank({...bank, ifsc: e.target.value})} style={inp}/></div>
                  <div><label htmlFor="bank-upi" style={lbl}>UPI ID (Optional)</label><input id="bank-upi" value={bank.upi} onChange={e => setBank({...bank, upi: e.target.value})} style={inp}/></div>
                </div>
              </div>
              <div style={sec}>
                <h2 style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "20px" }}>6. Terms & Notes</h2>
                <textarea aria-label="Terms & Notes" value={invoice.notes} onChange={e => setInvoice({...invoice, notes: e.target.value})} style={{...inp, height: "160px", resize: "none", marginBottom: "16px"}} />
                <div>
                  <label htmlFor="signatory-name" style={lbl}>Authorised Signatory Name</label>
                  <input id="signatory-name" aria-describedby="signatory-help" value={invoice.signatoryName} onChange={e => setInvoice({...invoice, signatoryName: e.target.value})} style={inp}/>
                  <div id="signatory-help" style={{ fontSize: "11px", color: "var(--text-secondary)", marginTop: "4px" }}>A typed name is not a digital signature. Sign or digitally sign the invoice separately where required.</div>
                </div>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "14px", fontSize: "12px", color: "var(--text-secondary)", cursor: "pointer" }}>
                  <input type="checkbox" checked={showAttribution} onChange={e => setShowAttribution(e.target.checked)} style={{ width: "15px", height: "15px", cursor: "pointer" }} />
                  Show subtle &ldquo;Generated free on KaroTools.in&rdquo; footer
                </label>
              </div>
            </div>

          </div>

          {/* DRAGGABLE RESIZER HANDLE */}
          <div
            className="sidebar-resizer"
            onMouseDown={() => setIsDragging(true)}
            style={isDragging ? { background: "rgba(0,118,255,0.8)" } : {}}
          />

          {/* RIGHT: Live Preview Canvas */}
          <div className="canvas-area">
            
            <button onClick={downloadPDF} disabled={isExporting} style={{ position: "sticky", top: "0px", zIndex: 10, width: "100%", maxWidth: "794px", padding: "18px", background: "linear-gradient(135deg, #0076ff, #00c6ff)", color: "white", fontSize: "16px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", borderRadius: "14px", border: "1px solid rgba(255,255,255,0.2)", cursor: isExporting ? "wait" : "pointer", display: "flex", justifyContent: "center", alignItems: "center", gap: "12px", boxShadow: "0 10px 30px rgba(0,118,255,0.3), inset 0 2px 4px rgba(255,255,255,0.3)", transition: "all 0.2s" }} onMouseEnter={e => {e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 15px 35px rgba(0,118,255,0.4), inset 0 2px 4px rgba(255,255,255,0.3)";}} onMouseLeave={e => {e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "0 10px 30px rgba(0,118,255,0.3), inset 0 2px 4px rgba(255,255,255,0.3)";}}>
              {isExporting ? "⏳ Generating High-Res PDF..." : "📥 Download PDF"}
            </button>

            <div style={{ marginTop: "12px", marginBottom: "24px", maxWidth: "794px", fontSize: "12px", color: "var(--text-secondary)", lineHeight: 1.5, textAlign: "justify" }}>
              <strong>Disclaimer:</strong> KaroTools formats an invoice using the information you provide. It does not verify GST registration, tax rates, HSN/SAC classification, place of supply, reverse-charge treatment or whether e-invoicing applies. Review the invoice and current official requirements before issuing it.<br/><br/>
              KaroTools does not generate an Invoice Reference Number (IRN) or an IRN QR code. If e-invoicing applies to your transaction under current GST rules, complete the e-invoice process separately through an authorised Invoice Registration Portal (IRP).
            </div>

            <div className="a4-preview-wrapper">
              <div className="a4-scale-container">
                {/* Actual A4 Canvas */}
                <div ref={previewRef} id="a4-container" className="a4-container">
                {/* Header Teal Line */}
                <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: "8px", background: "linear-gradient(90deg, #0076ff, #00c6ff)" }} />
                
                {/* Invoice Header */}
                <div data-pdf-boundary="header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "40px", marginTop: "10px" }}>
                  <div style={{ flex: 1 }}>
                    {seller.logo ? (
                      <img src={seller.logo} alt="Company Logo" style={{ maxHeight: "80px", maxWidth: "250px", objectFit: "contain", marginBottom: "16px" }} />
                    ) : (
                      <h2 style={{ fontSize: "36px", fontWeight: "800", color: "#0076ff", margin: "0 0 16px 0", letterSpacing: "-1px" }}>TAX INVOICE</h2>
                    )}
                    <div style={{ display: "flex", gap: "24px" }}>
                      <div><div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>Invoice No</div><div style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>{invoice.number || "-"}</div></div>
                      <div><div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>Invoice Date</div><div style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>{invoice.date || "-"}</div></div>
                      {invoice.due && <div><div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase" }}>Due Date</div><div style={{ fontSize: "14px", fontWeight: "600", color: "#0f172a" }}>{invoice.due}</div></div>}
                    </div>
                    <div style={{ marginTop: "12px", fontSize: "12px", color: "#475569", fontWeight: "600" }}>
                      Tax payable on reverse charge: {invoice.reverseCharge === "Yes" ? "Yes" : "No"}
                    </div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <h2 style={{ fontSize: "24px", fontWeight: "700", margin: "0 0 4px 0", color: "#0f172a" }}>{seller.name || "Your Business Name"}</h2>
                    <p style={{ fontSize: "12px", color: "#475569", margin: 0, whiteSpace: "pre-wrap", maxWidth: "250px", marginLeft: "auto" }}>{seller.address}</p>
                    {seller.state !== "Select State" && <p style={{ fontSize: "12px", color: "#475569", margin: "4px 0 0 0" }}><strong>State:</strong> {seller.state}</p>}
                    {seller.gstin && <p style={{ fontSize: "12px", color: "#475569", margin: "2px 0 0 0" }}><strong>GSTIN:</strong> {seller.gstin}</p>}
                    {seller.pan && <p style={{ fontSize: "12px", color: "#475569", margin: "2px 0 0 0" }}><strong>PAN:</strong> {seller.pan}</p>}
                    {seller.udyam && <p style={{ fontSize: "12px", color: "#475569", margin: "2px 0 0 0" }}><strong>UDYAM:</strong> {seller.udyam}</p>}
                  </div>
                </div>

                {/* Statutory Export LUT Banner */}
                {isExportLUT && (
                  <div data-pdf-boundary="lut-banner" style={{ background: "rgba(0,118,255,0.06)", border: "1px solid rgba(0,118,255,0.35)", borderRadius: "6px", padding: "10px 14px", marginBottom: "24px", textAlign: "center" }}>
                    <div style={{ fontSize: "11px", fontWeight: "800", color: "#0076ff", letterSpacing: "0.04em", textTransform: "uppercase" }}>
                      SUPPLY MEANT FOR EXPORT UNDER BOND OR LETTER OF UNDERTAKING (LUT) WITHOUT PAYMENT OF INTEGRATED TAX (IGST)
                    </div>
                    {lutArn && (
                      <div style={{ fontSize: "11px", color: "#475569", marginTop: "3px", fontWeight: "600" }}>
                        LUT ARN: {lutArn}
                      </div>
                    )}
                  </div>
                )}

                {/* Bill To & Delivery */}
                <div style={{ display: "flex", gap: "20px", marginBottom: "40px" }}>
                  <div style={{ flex: 1, padding: "20px", background: "#f8fafc", borderRadius: "8px", borderLeft: "4px solid #0076ff" }}>
                    <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "8px" }}>Bill To</div>
                    <h3 style={{ fontSize: "16px", fontWeight: "700", margin: "0 0 4px 0", color: "#0f172a" }}>{buyer.name || "Client Name"}</h3>
                    {buyer.address && <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 4px 0", whiteSpace: "pre-wrap" }}>{buyer.address}</p>}
                    {buyer.state !== "Select State" && <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 2px 0" }}><strong>State:</strong> {buyer.state}</p>}
                    {buyer.gstin && <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 2px 0" }}><strong>GSTIN:</strong> {buyer.gstin}</p>}
                    {buyer.email && <p style={{ fontSize: "13px", color: "#475569", margin: "0" }}><strong>Email:</strong> {buyer.email}</p>}
                  </div>
                  {buyer.deliveryAddressToggle && buyer.deliveryAddress && (
                    <div style={{ flex: 1, padding: "20px", background: "#f8fafc", borderRadius: "8px", borderLeft: "4px solid #10b981" }}>
                      <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "8px" }}>Delivery Address</div>
                      <p style={{ fontSize: "13px", color: "#475569", margin: "0", whiteSpace: "pre-wrap" }}>{buyer.deliveryAddress}</p>
                    </div>
                  )}
                </div>

                {/* Items Table */}
                <table style={{ width: "100%", borderCollapse: "collapse", marginBottom: "40px" }}>
                  <thead data-pdf-boundary="table-header">
                    <tr>
                      <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>Description</th>
                      <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "left" }}>
                        <span style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          HSN/SAC
                          <span className="tooltip-container" tabIndex="0" title="Harmonized System of Nomenclature (HSN) or Service Accounting Code (SAC). Used to classify goods and services under GST.">
                            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"></circle><path d="M12 16v-4m0-4h.01"></path></svg>
                          </span>
                        </span>
                      </th>
                      <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "right" }}>Qty</th>
                      <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "right" }}>Rate ({currSymbol.trim()})</th>
                      {isExportLUT ? (
                        <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "right" }}>IGST (0%)</th>
                      ) : transType === "intra" ? (
                        <>
                          <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "right" }}>CGST</th>
                          <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "right" }}>SGST</th>
                        </>
                      ) : (
                        <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "right" }}>IGST</th>
                      )}
                      <th style={{ padding: "12px 8px", background: "#f8fafc", color: "#475569", fontSize: "12px", textTransform: "uppercase", borderBottom: "2px solid #e2e8f0", textAlign: "right" }}>Total ({currSymbol.trim()})</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((item, i) => {
                      const c = lineResults[i];
                      if (c.isBlank) return null;
                      return (
                        <tr data-pdf-boundary="item-row" key={i} style={{ borderBottom: "1px solid #e2e8f0" }}>
                          <td style={{ padding: "16px 8px", fontSize: "13px", color: "#0f172a" }}>{item.desc || "-"}</td>
                          <td style={{ padding: "16px 8px", fontSize: "13px", color: "#475569" }}>{item.hsn || "-"}</td>
                          <td style={{ padding: "16px 8px", fontSize: "13px", color: "#475569", textAlign: "right" }}>{item.qty}{item.uqc && item.uqc.trim() !== "" ? ` ${item.uqc.trim()}` : ""}</td>
                          <td style={{ padding: "16px 8px", fontSize: "13px", color: "#475569", textAlign: "right" }}>{fmtINR(item.rate)}</td>
                          {isExportLUT ? (
                            <td style={{ padding: "16px 8px", fontSize: "13px", color: "#475569", textAlign: "right" }}>0% (LUT)</td>
                          ) : transType === "intra" ? (
                            <>
                              <td style={{ padding: "16px 8px", fontSize: "13px", color: "#475569", textAlign: "right" }}>{item.gst / 2}%</td>
                              <td style={{ padding: "16px 8px", fontSize: "13px", color: "#475569", textAlign: "right" }}>{item.gst / 2}%</td>
                            </>
                          ) : (
                            <td style={{ padding: "16px 8px", fontSize: "13px", color: "#475569", textAlign: "right" }}>{item.gst}%</td>
                          )}
                          <td style={{ padding: "16px 8px", fontSize: "13px", color: "#0f172a", fontWeight: "600", textAlign: "right" }}>{c.valid ? `${currSymbol}${fmtINR(c.finalTotalStr)}` : "Error"}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {/* Totals & Bank Layout */}
                <div data-pdf-boundary="totals-bank" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "40px" }}>
                  
                  {/* Bank Details */}
                  <div style={{ width: "50%", paddingRight: "40px" }}>
                    <div style={{ fontSize: "11px", color: "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "12px", borderBottom: "1px solid #e2e8f0", paddingBottom: "8px" }}>Bank Details</div>
                    <div style={{ display: "grid", gridTemplateColumns: "100px 1fr", gap: "8px", fontSize: "12px", color: "#475569" }}>
                      <div style={{ fontWeight: "600" }}>Account Name:</div><div>{bank.accName || "-"}</div>
                      <div style={{ fontWeight: "600" }}>Account No:</div><div>{bank.accNo || "-"}</div>
                      <div style={{ fontWeight: "600" }}>IFSC Code:</div><div>{bank.ifsc || "-"}</div>
                      {bank.upi && <><div style={{ fontWeight: "600" }}>UPI ID:</div><div>{bank.upi}</div></>}
                    </div>
                  </div>

                  {/* Totals Box */}
                  <div style={{ width: "40%" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px", color: "#475569" }}>
                      <span>Taxable Amount</span>
                      <span>{currSymbol}{fmtINR(calculatedTotals.baseStr)}</span>
                    </div>
                    {isExportLUT ? (
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px", color: "#475569" }}>
                        <span>IGST (0% under LUT)</span><span>{currSymbol}0.00</span>
                      </div>
                    ) : transType === "intra" ? (
                      <>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px", color: "#475569" }}>
                          <span>CGST</span><span>{currSymbol}{fmtINR(calculatedTotals.cgstStr)}</span>
                        </div>
                        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px", color: "#475569" }}>
                          <span>SGST</span><span>{currSymbol}{fmtINR(calculatedTotals.sgstStr)}</span>
                        </div>
                      </>
                    ) : (
                      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "8px", fontSize: "13px", color: "#475569" }}>
                        <span>IGST</span><span>{currSymbol}{fmtINR(calculatedTotals.igstStr)}</span>
                      </div>
                    )}
                    <div style={{ display: "flex", justifyContent: "space-between", marginTop: "12px", paddingTop: "12px", borderTop: "2px solid #0f172a", fontSize: "18px", fontWeight: "800", color: "#0f172a" }}>
                      <span>Total Amount</span>
                      <span>{currSymbol}{fmtINR(calculatedTotals.finalTotalStr)}</span>
                    </div>
                  </div>
                </div>

                {/* Terms / MSME Rule */}
                <div data-pdf-boundary="terms-qr" style={{ padding: "20px", background: seller.udyam ? "rgba(0,118,255,0.05)" : "#f8fafc", border: seller.udyam ? "1px solid rgba(0,118,255,0.2)" : "1px solid #e2e8f0", borderRadius: "8px", marginBottom: "60px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div style={{ flex: 1, paddingRight: "20px" }}>
                    <div style={{ fontSize: "11px", color: seller.udyam ? "#0076ff" : "#64748b", fontWeight: "700", textTransform: "uppercase", marginBottom: "8px" }}>Terms & Conditions</div>
                    <p style={{ fontSize: "12px", color: "#475569", margin: 0, whiteSpace: "pre-wrap", lineHeight: "1.6" }}>
                      {finalNotes}
                    </p>
                  </div>
                  {bank.upi && currency === "INR" && (
                    <div style={{ textAlign: "center", background: "#fff", padding: "10px", borderRadius: "8px", border: "1px solid #e2e8f0" }}>
                      {(() => {
                        const upiRes = buildUpiPaymentUri({
                          payeeAddress: bank.upi,
                          payeeName: seller.name,
                          amount: calculatedTotals.finalTotalStr
                        });
                        if (!upiRes.valid) {
                          return <div style={{ fontSize: "10px", color: "red" }}>QR Disabled: {upiRes.error}</div>;
                        }
                        return (
                          <>
                            <QRCodeCanvas value={upiRes.uri} size={80} />
                            <div style={{ fontSize: "9px", color: "var(--text-secondary)", marginTop: "6px", fontWeight: "700", textTransform: "uppercase" }}>Scan to Pay</div>
                            <div style={{ fontSize: "8px", color: "var(--text-secondary)", marginTop: "4px" }}>The optional UPI QR code is only for payment. It is not an e-invoice IRN QR code.</div>
                          </>
                        );
                      })()}
                    </div>
                  )}
                </div>

                {/* Signature Block */}
                <div data-pdf-boundary="signature" style={{ position: "absolute", bottom: "30mm", right: "20mm", textAlign: "center", width: "200px" }}>
                  <div style={{ borderBottom: "1px solid var(--bg-tertiary)", height: "40px", marginBottom: "8px", display: "flex", alignItems: "flex-end", justifyContent: "center" }}>
                    {invoice.signatoryName && <span style={{ fontSize: "16px", fontFamily: "'Plus Jakarta Sans',sans-serif", color: "var(--bg-tertiary)", marginBottom: "4px", fontWeight: "600" }}>{invoice.signatoryName}</span>}
                  </div>
                  <div style={{ fontSize: "12px", color: "var(--bg-tertiary)", fontWeight: "700" }}>Authorised Signatory</div>
                  <div style={{ fontSize: "10px", color: "var(--text-secondary)" }}>For {seller.name || "Company Name"}</div>
                </div>

                {showAttribution && (
                  <div style={{ position: "absolute", bottom: "12mm", left: "20mm", fontSize: "10px", color: "#94a3b8" }}>
                    Generated free on <span style={{ color: "#0076ff", fontWeight: "600" }}>KaroTools.in</span>
                  </div>
                )}

                </div>
              </div>
            </div>
          </div>
        </div>
    </div>
  );
}
