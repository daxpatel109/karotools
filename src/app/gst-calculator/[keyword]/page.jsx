import { notFound } from "next/navigation";
import Link from "next/link";
import GSTCalculator from "../../../GSTCalculator";
import TaxDisclaimer from "../../../components/article/TaxDisclaimer";
import { generateMetadata as buildSeoMetadata } from "../../../lib/seo";
import {
  generateFAQSchema,
  generateSoftwareSchema,
  generateBreadcrumbSchema,
  SchemaScript,
} from "../../../lib/schema";

const KEYWORD_CONFIGS = {
  "18-percent-gst-calculator": {
    title: "18% GST Calculator India | Add or Remove 18% GST — KaroTools",
    description:
      "Free 18% GST calculator for Indian freelancers, IT services, and businesses. Add or remove 18% GST and view CGST (9%) + SGST (9%) or IGST (18%) instantly.",
    keywords: [
      "18 percent gst calculator",
      "18% gst calculator india",
      "calculate 18% gst",
      "remove 18% gst from total",
      "9% cgst 9% sgst calculator",
    ],
    name: "18% GST Calculator India",
    intro:
      "Most freelance, software, consulting, design, and agency services in India fall under the 18% GST slab. This calculator is pre-set to 18% so you can add GST or extract 18% GST from an inclusive invoice amount in one click.",
    formulaExclusive: "Total with 18% GST = Base Amount × 1.18  |  GST = Base × 0.18",
    formulaInclusive: "Base Amount = Total Amount ÷ 1.18  |  GST = Total − Base",
    example:
      "For a ₹50,000 service fee at 18% GST: Intra-state adds ₹4,500 CGST (9%) + ₹4,500 SGST (9%) = ₹59,000 total. Inter-state adds ₹9,000 IGST (18%).",
    faqs: [
      {
        question: "How do I calculate 18% GST on an amount?",
        answer:
          "Multiply your base amount by 0.18 to get the GST amount, or multiply by 1.18 to get the GST-inclusive total. For intra-state billing, split the 18% evenly into 9% CGST and 9% SGST.",
      },
      {
        question: "How do I remove 18% GST from a total price?",
        answer:
          "Divide the GST-inclusive total by 1.18 to find the original base value. For example, ₹11,800 ÷ 1.18 = ₹10,000 base value and ₹1,800 GST.",
      },
      {
        question: "Which freelance services attract 18% GST in India?",
        answer:
          "Software development (SAC 998314), UI/UX and web design (SAC 998315), digital marketing, consulting, and copywriting generally fall under the 18% GST slab. Verify your exact SAC code with a CA.",
      },
    ],
  },
  "5-percent-gst-calculator": {
    title: "5% GST Calculator India | Add or Remove 5% GST — KaroTools",
    description:
      "Free 5% GST calculator for India. Instantly add or remove 5% GST and split into 2.5% CGST + 2.5% SGST or 5% IGST.",
    keywords: [
      "5 percent gst calculator",
      "5% gst calculator india",
      "2.5% cgst 2.5% sgst calculator",
      "remove 5% gst",
    ],
    name: "5% GST Calculator India",
    intro:
      "Pre-configured for the 5% GST slab (2.5% CGST + 2.5% SGST for intra-state or 5% IGST for inter-state). Useful for restaurants, transport, essential goods, and eligible 5% supplies.",
    formulaExclusive: "Total with 5% GST = Base Amount × 1.05  |  GST = Base × 0.05",
    formulaInclusive: "Base Amount = Total Amount ÷ 1.05  |  GST = Total − Base",
    example:
      "For a ₹10,000 bill at 5% GST: GST = ₹500 (₹250 CGST + ₹250 SGST), Total = ₹10,500.",
    faqs: [
      {
        question: "How is 5% GST split between CGST and SGST?",
        answer:
          "For intra-state supplies, 5% GST is split equally into 2.5% CGST and 2.5% SGST. For inter-state supplies, the full 5% is charged as IGST.",
      },
      {
        question: "How do I remove 5% GST from a total bill?",
        answer:
          "Divide the total amount by 1.05. For example, ₹1,050 ÷ 1.05 = ₹1,000 base price and ₹50 GST.",
      },
    ],
  },
  "reverse-gst-calculator": {
    title: "Reverse GST Calculator India | Remove GST From Price — KaroTools",
    description:
      "Free reverse GST calculator for India. Extract base price and CGST, SGST, or IGST from any GST-inclusive amount across 5%, 12%, 18%, and 28% slabs.",
    keywords: [
      "reverse gst calculator",
      "reverse gst calculation formula",
      "remove gst from total amount",
      "gst inclusive to exclusive calculator",
    ],
    name: "Reverse GST Calculator India",
    intro:
      "Already have a GST-inclusive price and need the taxable base value before GST? This Reverse GST Calculator automatically starts in Inclusive mode to extract the original base price and tax breakup.",
    formulaExclusive: "Base Price = Inclusive Total ÷ (1 + GST Rate / 100)",
    formulaInclusive: "GST Amount = Inclusive Total − Base Price",
    example:
      "If a client pays ₹23,600 inclusive of 18% GST: Base = 23,600 ÷ 1.18 = ₹20,000, and GST = ₹3,600.",
    faqs: [
      {
        question: "What is the formula for reverse GST calculation?",
        answer:
          "Base Amount = Total Amount × 100 ÷ (100 + GST Rate). For 18% GST, simply divide the total by 1.18.",
      },
      {
        question: "Why can't I just subtract 18% from the total amount?",
        answer:
          "Because 18% was added on top of the smaller base price, not the larger final price. Subtracting 18% directly from ₹118 gives ₹96.76 instead of the true ₹100 base price.",
      },
    ],
  },
  "inclusive-exclusive-gst-calculator": {
    title: "GST Inclusive & Exclusive Calculator India — KaroTools",
    description:
      "Switch between GST Inclusive (remove GST) and GST Exclusive (add GST) modes with instant CGST, SGST, and IGST breakdown.",
    keywords: [
      "gst inclusive exclusive calculator",
      "gst inclusive formula",
      "gst exclusive formula",
      "add or remove gst india",
    ],
    name: "GST Inclusive / Exclusive Calculator",
    intro:
      "Compare GST-exclusive quotes (add GST on top) and GST-inclusive pricing (extract GST from total) in real time across all Indian GST slabs.",
    formulaExclusive: "Exclusive → Total = Base × (1 + Rate/100)",
    formulaInclusive: "Inclusive → Base = Total ÷ (1 + Rate/100)",
    example:
      "Exclusive ₹10,000 @ 18% = ₹11,800 total. Inclusive ₹10,000 @ 18% = ₹8,474.58 base + ₹1,525.42 GST.",
    faqs: [
      {
        question: "What is the difference between GST exclusive and GST inclusive?",
        answer:
          "GST exclusive means tax is added on top of your quoted price. GST inclusive means tax is already built into the final price paid by the buyer.",
      },
      {
        question: "Which mode should freelancers use on invoices?",
        answer:
          "Most B2B freelancers quote GST-exclusive rates (e.g., ₹50,000 + 18% GST) so clients can clearly claim Input Tax Credit (ITC) on the tax component.",
      },
    ],
  },
  "gst-calculator-for-freelancers": {
    title: "Freelance GST Calculator India | CGST, SGST & IGST — KaroTools",
    description:
      "Calculate GST on freelance invoices in India. Check 18% GST, CGST/SGST vs IGST split, and export-of-services implications for Indian freelancers.",
    keywords: [
      "gst calculator for freelancers india",
      "freelancer gst calculation",
      "18% gst on freelance services",
      "igst vs cgst for freelancers",
    ],
    name: "Freelance GST Calculator India",
    intro:
      "Designed for Indian freelance developers, designers, writers, and consultants. Estimate 18% GST on domestic client bills and check whether CGST + SGST or IGST applies.",
    formulaExclusive: "Invoice Total = Freelance Fee + (Freelance Fee × 18%)",
    formulaInclusive: "Base Fee = Client Payment ÷ 1.18",
    example:
      "Billing a client in the same state for ₹40,000 @ 18% splits into ₹3,600 CGST + ₹3,600 SGST. Billing a client in another state charges ₹7,200 IGST.",
    faqs: [
      {
        question: "Do Indian freelancers charge GST to foreign clients?",
        answer:
          "Exports of services generally qualify as zero-rated supplies when conditions are met and an LUT (Letter of Undertaking) is filed, meaning 0% GST is charged on the invoice.",
      },
      {
        question: "When should a freelancer charge CGST+SGST vs IGST?",
        answer:
          "Charge CGST + SGST when both you and your client are in the same state. Charge IGST when your client is in a different state.",
      },
    ],
  },
};

export function generateStaticParams() {
  return Object.keys(KEYWORD_CONFIGS).map((keyword) => ({ keyword }));
}

export async function generateMetadata({ params }) {
  const { keyword } = await params;
  const cfg = KEYWORD_CONFIGS[keyword];
  if (!cfg) return {};
  return buildSeoMetadata({
    title: cfg.title,
    description: cfg.description,
    path: `/gst-calculator/${keyword}`,
    keywords: cfg.keywords,
  });
}

export default async function KeywordGSTPage({ params }) {
  const { keyword } = await params;
  const cfg = KEYWORD_CONFIGS[keyword];
  if (!cfg) notFound();

  const url = `https://karotools.in/gst-calculator/${keyword}`;

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      <GSTCalculator />

      <div style={{ maxWidth: "820px", margin: "40px auto 0", padding: "0 24px 100px", position: "relative", zIndex: 1 }}>
        <div className="glass-panel" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", borderRadius: "24px", padding: "32px", marginBottom: "32px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", color: "var(--text-primary)", marginBottom: "12px" }}>
            About {cfg.name}
          </h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.75, marginBottom: "16px" }}>
            {cfg.intro}
          </p>
          <div style={{ background: "var(--glass-bg)", border: "1px solid var(--border-color)", padding: "16px", borderRadius: "10px", marginBottom: "16px" }}>
            <p style={{ color: "var(--text-primary)", fontSize: "14px", fontFamily: "monospace", margin: "0 0 8px 0" }}>{cfg.formulaExclusive}</p>
            <p style={{ color: "var(--text-primary)", fontSize: "14px", fontFamily: "monospace", margin: 0 }}>{cfg.formulaInclusive}</p>
          </div>
          <p style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.7, margin: 0 }}>
            <strong>Example:</strong> {cfg.example}
          </p>
        </div>

        <div style={{ marginBottom: "32px" }}>
          <h2 style={{ fontSize: "22px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", color: "var(--text-primary)", marginBottom: "20px" }}>
            Frequently Asked Questions
          </h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            {cfg.faqs.map((faq) => (
              <div key={faq.question} className="glass-panel" style={{ padding: "20px 24px", borderRadius: "16px", background: "var(--glass-bg)", border: "1px solid var(--glass-border)" }}>
                <h3 style={{ fontSize: "17px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "8px" }}>{faq.question}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.65, margin: 0 }}>{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "12px", marginBottom: "32px" }}>
          <Link href="/invoice-generator" style={{ padding: "10px 18px", borderRadius: "10px", background: "rgba(0,118,255,0.12)", border: "1px solid rgba(0,118,255,0.3)", color: "#38bdf8", textDecoration: "none", fontWeight: "600", fontSize: "14px" }}>
            Create GST Invoice →
          </Link>
          <Link href="/gst-calculator" style={{ padding: "10px 18px", borderRadius: "10px", background: "var(--glass-bg)", border: "1px solid var(--border-color)", color: "var(--text-primary)", textDecoration: "none", fontWeight: "600", fontSize: "14px" }}>
            All GST Slabs
          </Link>
          <Link href="/late-gst-penalty-calculator" style={{ padding: "10px 18px", borderRadius: "10px", background: "var(--glass-bg)", border: "1px solid var(--border-color)", color: "var(--text-primary)", textDecoration: "none", fontWeight: "600", fontSize: "14px" }}>
            Late GST Penalty Calculator
          </Link>
        </div>

        <TaxDisclaimer />
      </div>

      <SchemaScript
        schema={generateSoftwareSchema({
          name: cfg.name,
          url,
          description: cfg.description,
          dateModified: "2026-12-25",
        })}
      />
      <SchemaScript
        schema={generateBreadcrumbSchema([
          { name: "Home", url: "https://karotools.in" },
          { name: "GST Calculator", url: "https://karotools.in/gst-calculator" },
          { name: cfg.name, url },
        ])}
      />
      <SchemaScript schema={generateFAQSchema(cfg.faqs)} />
    </div>
  );
}
