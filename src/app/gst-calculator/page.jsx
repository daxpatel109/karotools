import GSTCalculator from "../../GSTCalculator";
import TaxDisclaimer from "../../components/article/TaxDisclaimer";
import { generateMetadata } from "../../lib/seo";
import { generateFAQSchema, SchemaScript, generateSoftwareSchema, generateBreadcrumbSchema } from "../../lib/schema";
import Link from "next/link";

export const metadata = generateMetadata({
  title: "GST Calculator India (2026–27) – Add or Remove GST Online Free",
  description: "Free GST calculator for India & freelancers. Add or remove GST (Reverse GST) across 5%, 12%, 18%, 28% slabs with instant CGST, SGST & IGST breakup.",
  path: "/gst-calculator",
  keywords: [
    "how to remove gst from price",
    "how to calculate gst inclusive price",
    "reverse GST calculation",
    "GST inclusive price formula",
    "GST exclusive price formula",
    "remove 18% GST from total amount",
    "GST calculator India"
  ]
});

export default function Page() {
  const faqs = [
    {
      question: "How do I remove GST from a price?",
      answer: "To remove GST from a total price, divide the total amount by (1 + GST Percentage). For example, to remove 18% GST, divide the total amount by 1.18. This gives you the original base price before tax."
    },
    {
      question: "How do I calculate GST inclusive price?",
      answer: "To calculate a GST inclusive price, multiply the base price by (1 + GST Percentage). For example, a ₹1,000 item with 18% GST becomes ₹1,000 × 1.18 = ₹1,180."
    },
    {
      question: "What is reverse GST calculation?",
      answer: "Reverse GST calculation is the process of finding the original base amount and the exact tax amount when you only know the final total price that already includes GST."
    },
    {
      question: "How do I remove 18% GST from ₹1,180?",
      answer: "Using the reverse GST formula: Base Amount = 1180 / 1.18 = ₹1,000. The GST amount removed is ₹180."
    },
    {
      question: "Is reverse GST different for CGST/SGST and IGST?",
      answer: "The total reverse GST amount is the same. However, for intra-state sales, the removed GST amount is split evenly between CGST and SGST. For inter-state sales, the entire removed amount is classified as IGST."
    },
    {
      question: "Can I use KaroTools GST Calculator for reverse GST?",
      answer: "Yes! Simply toggle our GST Calculator India tool to 'Inclusive', enter the final amount, and it will instantly perform a reverse GST calculation for you."
    },
    {
      question: "Is GST mandatory for freelancers in India?",
      answer: "Not automatically. GST registration depends on aggregate turnover, the nature and location of supplies, whether a supply qualifies as an export of services, and any applicable compulsory-registration provisions or notifications. Check current CBIC/GST guidance or consult a qualified professional for your circumstances."
    },
    {
      question: "What is the GST registration threshold for freelancers?",
      answer: "There is no single answer that applies to every freelancer. Threshold exemptions and compulsory-registration rules can depend on the supplier’s location, aggregate turnover, supply type and applicable notifications. Do not use this calculator to decide whether registration is required. Verify the current rules through official CBIC/GST sources or consult a qualified professional."
    }
  ];

  return (
    <div style={{ background: "var(--bg-primary)", minHeight: "100vh" }}>
      {/* The Interactive Calculator (Client Component) */}
      <GSTCalculator />

      {/* AEO Answer Block */}
      <div style={{ maxWidth: "820px", margin: "40px auto 0", padding: "0 24px", position: "relative", zIndex: 1 }}>
        
        {/* Quick Answer AEO Block */}
        <div style={{ background: "rgba(56, 189, 248, 0.05)", borderLeft: "4px solid #38bdf8", padding: "24px", borderRadius: "0 12px 12px 0", marginBottom: "40px" }}>
          <h2 style={{ fontSize: "20px", fontWeight: "800", color: "var(--text-primary)", margin: "0 0 12px 0", fontFamily: "'Plus Jakarta Sans',sans-serif" }}>How to Calculate GST (Direct Formula)</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.6, margin: "0 0 16px 0" }}>
            To add GST to a base price, multiply the base amount by the GST rate percentage. For example, to add 18% GST, multiply the base price by 1.18. To remove GST from a total price (reverse GST calculation), divide the total amount by 1.18. According to Indian tax law, this calculation applies regardless of whether the tax is split into CGST and SGST or kept as IGST.
          </p>
          <div style={{ background: "var(--bg-primary)", padding: "16px", borderRadius: "8px", border: "1px solid var(--glass-border)" }}>
            <p style={{ color: "var(--text-primary)", fontSize: "15px", fontFamily: "monospace", margin: "0 0 8px 0", fontWeight: "600" }}>Adding GST: Base Price × (1 + (GST Rate / 100))</p>
            <p style={{ color: "var(--text-primary)", fontSize: "15px", fontFamily: "monospace", margin: "0", fontWeight: "600" }}>Removing GST: Total Price / (1 + (GST Rate / 100))</p>
          </div>
        </div>

        {/* Related Guides / Tools CTA */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))", gap: "16px", marginBottom: "40px" }}>
          <div style={{ background: "rgba(56,189,248,0.05)", border: "1px solid rgba(56,189,248,0.2)", borderRadius: "16px", padding: "24px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#38bdf8", marginBottom: "8px" }}>Complete GST Guide</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "15px", marginBottom: "16px" }}>Learn when freelancers need to register for GST and how it works.</p>
            <Link href="/guides/gst-for-freelancers-india" style={{ color: "#38bdf8", fontWeight: "600", fontSize: "15px", textDecoration: "none" }}>Read GST Guide →</Link>
          </div>
          <div style={{ background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "24px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#a78bfa", marginBottom: "8px" }}>HSN & SAC Codes</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "15px", marginBottom: "16px" }}>Find the correct SAC code for your freelance services to use on invoices.</p>
            <Link href="/guides/hsn-sac-codes-freelancers" style={{ color: "#a78bfa", fontWeight: "600", fontSize: "15px", textDecoration: "none" }}>Find SAC Codes →</Link>
          </div>
          <div style={{ background: "rgba(244,63,94,0.05)", border: "1px solid rgba(244,63,94,0.2)", borderRadius: "16px", padding: "24px" }}>
            <h3 style={{ fontSize: "18px", fontWeight: "700", color: "#f43f5e", marginBottom: "8px" }}>Tax Calendar 2026</h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "15px", marginBottom: "16px" }}>Check all upcoming GST and Advance Tax deadlines for freelancers.</p>
            <Link href="/tools/tax-calendar-india-2026" style={{ color: "#f43f5e", fontWeight: "600", fontSize: "15px", textDecoration: "none" }}>Check Deadlines →</Link>
          </div>
        </div>

        <div className="glass-panel" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", borderRadius: "24px", padding: "32px", marginBottom: "40px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", color: "var(--text-primary)", marginBottom: "16px" }}>How does the GST Calculator work?</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "16px" }}>
            The KaroTools GST Calculator helps you add GST to a base amount or remove GST from an inclusive price using the selected Indian GST rate. To add GST, it calculates the GST amount and adds it to the base amount. To remove GST, it calculates the base amount first and separates the GST amount. Read our <Link href="/guides/gst-for-freelancers-india" style={{ color: "#38bdf8", textDecoration: "none" }}>GST Guide for Freelancers</Link> for more details.
          </p>
          <div style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-bg)", padding: "16px", borderRadius: "8px" }}>
            <p style={{ color: "var(--text-primary)", fontSize: "14px", fontFamily: "monospace", margin: "0 0 8px 0" }}>Base Amount = Gross Price × 100 / (100 + GST Rate)</p>
            <p style={{ color: "var(--text-primary)", fontSize: "14px", fontFamily: "monospace", margin: "0 0 8px 0" }}>GST Amount = Gross Price - Base Amount</p>
            <p style={{ color: "var(--text-primary)", fontSize: "14px", fontFamily: "monospace", margin: "0" }}>Final Price = Base Amount + GST Amount</p>
          </div>
        </div>
      </div>

      {/* SEO Content & Guide (Server Component) */}
      <article style={{ maxWidth: "820px", margin: "0 auto", padding: "0 24px 100px", color: "var(--text-primary)", fontFamily: "'DM Sans', sans-serif", position: "relative", zIndex: 1 }}>
        
        <div className="glass-panel" style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", borderRadius: "24px", padding: "40px", marginBottom: "40px" }}>
          
          <h2 style={{ fontSize: "28px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "20px", color: "var(--text-primary)" }}>How to Remove GST from Price</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "24px" }}>
            Often, you might know the final price of a product or service, but you need to figure out exactly how much of that price is tax. Whether you are generating a bill using a <Link href="/guides/gst-invoice-format-excel" style={{ color: "#38bdf8", textDecoration: "none" }}>GST invoice format in Excel</Link> or using our <Link href="/invoice-generator" style={{ color: "#38bdf8", textDecoration: "none" }}>Free Invoice Generator</Link>, you must list the exact base amount and the tax amount separately.
          </p>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "24px" }}>
            This process is called <strong>reverse GST calculation</strong>. It allows you to find the exact tax component hidden within a final price tag.
          </p>

          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "20px", color: "var(--text-primary)" }}>Reverse GST Calculation Formula</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "16px" }}>
            If the total price already includes GST, you can find the original base amount using the <strong>GST inclusive price formula</strong>:
          </p>
          
          <div style={{ background: "rgba(56, 189, 248, 0.05)", borderLeft: "4px solid #38bdf8", padding: "20px", borderRadius: "0 12px 12px 0", marginBottom: "24px" }}>
            <p style={{ color: "var(--text-primary)", fontSize: "16px", fontWeight: "600", marginBottom: "8px", fontFamily: "monospace" }}>
              Base Amount = Total Amount × 100 / (100 + GST Rate)
            </p>
            <p style={{ color: "var(--text-primary)", fontSize: "16px", fontWeight: "600", fontFamily: "monospace" }}>
              GST Amount = Total Amount - Base Amount
            </p>
          </div>

          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "20px", color: "var(--text-primary)" }}>Example: Remove 18% GST from ₹1,180</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "16px" }}>
            Let's say a client pays you ₹1,180 total for freelance services. To legally bill them, you need to <strong>remove 18% GST from the total amount</strong>:
          </p>
          <ul style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "32px", paddingLeft: "20px" }}>
            <li><strong>Base Amount</strong> = ₹1,180 × 100 / (100 + 18)</li>
            <li><strong>Base Amount</strong> = ₹1,180 × 100 / 118 = <strong>₹1,000</strong></li>
            <li><strong>GST Amount</strong> = ₹1,180 - ₹1,000 = <strong>₹180</strong></li>
          </ul>

          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "20px", color: "var(--text-primary)" }}>GST Inclusive vs GST Exclusive Price</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "24px" }}>
            Understanding the difference is critical before <Link href="/blog/how-to-register-gst-online" style={{ color: "#38bdf8", textDecoration: "none" }}>registering for GST</Link>:
          </p>
          <ul style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "32px", paddingLeft: "20px" }}>
            <li><strong>GST Inclusive:</strong> The final price the customer pays (Base + Tax). Use the reverse formula above to find the tax.</li>
            <li><strong>GST Exclusive:</strong> The raw base price. To find the final price, you use the <strong>GST exclusive price formula</strong>: <code style={{ color: "var(--text-primary)", background: "#1e293b", padding: "2px 6px", borderRadius: "4px" }}>Total = Base Amount × (1 + GST%)</code>.</li>
          </ul>

          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "20px", color: "var(--text-primary)" }}>CGST/SGST vs IGST in Reverse GST</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "24px" }}>
            Once you extract the GST amount, you must categorize it based on your buyer's location. If the sale is within your state (intra-state), divide the extracted tax equally into CGST and SGST. If the sale is to another state (inter-state), the entire amount is booked as IGST. Note: Businesses under the <Link href="/blog/gst-composition-scheme-limits" style={{ color: "#38bdf8", textDecoration: "none" }}>GST Composition Scheme</Link> cannot collect tax, so these formulas do not apply to their customer bills.
          </p>

          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "20px", color: "var(--text-primary)" }}>When Should You Use Reverse GST?</h2>
          <p style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, marginBottom: "24px" }}>
            You should use a <strong>GST calculator India</strong> to do reverse calculations when:
            <br/><br/>
            1. You are running a retail shop and quote final MRPs to customers.<br/>
            2. You agreed on a fixed net payout with a freelance client and need to back-calculate your base fee for the invoice.<br/>
            3. You are filing returns and need to verify tax amounts to avoid a <Link href="/late-gst-penalty-calculator" style={{ color: "#38bdf8", textDecoration: "none" }}>Late GST Penalty</Link>.
          </p>

          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "20px", color: "var(--text-primary)" }}>Assumptions & Methodology</h2>
          <ul style={{ color: "var(--text-secondary)", fontSize: "16px", lineHeight: 1.8, paddingLeft: "20px", marginBottom: "24px" }}>
            <li style={{ marginBottom: "8px" }}><strong>Calculation:</strong> Uses standard percentage mathematics to compute exclusive (Base + Tax) and inclusive (Reverse GST) amounts.</li>
            <li style={{ marginBottom: "8px" }}><strong>Tax Split:</strong> By default, intra-state transactions split the GST equally into CGST and SGST (e.g., 9% each for an 18% rate), while inter-state applies the full rate to IGST.</li>
            <li style={{ marginBottom: "8px" }}><strong>Limitations:</strong> Does not calculate or offset Input Tax Credit (ITC). Does not calculate TDS/TCS under GST. It assumes you already know the correct GST rate for your good/service (HSN/SAC).</li>
            <li style={{ marginBottom: "8px" }}><strong>Sources:</strong> Calculation formulas and logic are based on the Central Goods and Services Tax Act, 2017, and guidance provided on the <a href="https://www.gst.gov.in/" target="_blank" rel="noopener noreferrer" style={{ color: "#38bdf8", textDecoration: "none" }}>official GST Portal</a> and by the <a href="https://www.cbic.gov.in/" target="_blank" rel="noopener noreferrer" style={{ color: "#38bdf8", textDecoration: "none" }}>Central Board of Indirect Taxes and Customs (CBIC)</a>.</li>
          </ul>

        </div>

        {/* FAQ SECTION */}
        <div style={{ marginBottom: "40px" }}>
          <h2 style={{ fontSize: "24px", fontWeight: "800", fontFamily: "'Plus Jakarta Sans',sans-serif", marginBottom: "24px", color: "var(--text-primary)" }}>Frequently Asked Questions</h2>
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {faqs.map((faq, i) => (
              <div key={i} className="glass-panel" style={{ padding: "24px", borderRadius: "16px", background: "var(--glass-bg)", border: "1px solid var(--glass-border)" }}>
                <h3 style={{ fontSize: "18px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "12px" }}>{faq.question}</h3>
                <p style={{ color: "var(--text-secondary)", fontSize: "15px", lineHeight: 1.6 }}>{faq.answer}</p>
              </div>
            ))}
          </div>
        </div>

        {/* DISCLAIMER */}
        <TaxDisclaimer />

      </article>

      <SchemaScript schema={generateFAQSchema(faqs)} />
      <SchemaScript schema={generateSoftwareSchema({
        name: "KaroTools GST Calculator",
        url: "https://karotools.in/gst-calculator",
        description: "Free online GST calculator for India. Add or remove GST from prices instantly with CGST/SGST/IGST breakdown.",
        dateModified: "2026-08-10"
      })} />
      <SchemaScript schema={generateBreadcrumbSchema([
        { name: "Home", url: "https://karotools.in" },
        { name: "GST Calculator", url: "https://karotools.in/gst-calculator" }
      ])} />
    </div>
  );
}
