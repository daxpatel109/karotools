"use client";
import { SchemaScript, generateBreadcrumbSchema, generateOrganizationSchema } from "./lib/schema";
import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "./components/Navbar";
import { formatSafeDate } from "./lib/dateUtils";

const legalContainerStyle = {
  minHeight: "100vh",
  background: "var(--bg-secondary)",
  fontFamily: "'DM Sans', sans-serif",
  color: "var(--text-primary)",
  padding: "48px 20px 80px",
  lineHeight: "1.8",
};

const navStyle = {
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
  maxWidth: "960px",
  margin: "0 auto 48px",
  paddingBottom: "24px",
  borderBottom: "1px solid var(--glass-bg)"
};

const contentStyle = {
  maxWidth: "800px",
  margin: "0 auto",
  background: "var(--glass-bg)",
  border: "1px solid var(--glass-bg)",
  borderRadius: "24px",
  padding: "48px",
  boxShadow: "0 24px 60px -12px rgba(0,0,0,0.4)"
};

const h1Style = {
  fontSize: "36px",
  fontWeight: "800",
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  color: "var(--text-primary)",
  marginBottom: "16px",
  background: "linear-gradient(135deg, #a78bfa, #60a5fa)",
  WebkitBackgroundClip: "text",
  WebkitTextFillColor: "transparent"
};

const h2Style = {
  fontSize: "20px",
  fontWeight: "700",
  color: "var(--text-primary)",
  marginTop: "32px",
  marginBottom: "16px",
  fontFamily: "'Plus Jakarta Sans', sans-serif"
};

const dateStyle = {
  fontSize: "14px",
  color: "var(--text-secondary)",
  marginBottom: "40px",
  display: "block"
};

export function PrivacyPolicy() {
  useEffect(() => {
    document.title = "Privacy Policy | KaroTools";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={legalContainerStyle}>
      <Navbar />
      <div style={contentStyle}>
        <h1 style={h1Style}>Privacy Policy</h1>
        <span style={dateStyle}>Effective Date: {formatSafeDate(new Date())}</span>

        <p>KaroTools ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how your personal information is collected, used, and disclosed by KaroTools in accordance with the Information Technology Act, 2000 (India) and the General Data Protection Regulation (GDPR).</p>

        <h2 style={h2Style}>1. Information We Collect</h2>
        <p>We do not require you to create an account to use our core tools. We only collect:</p>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px", color: "var(--text-primary)" }}>
          <li style={{ marginBottom: "8px" }}><strong>Usage Data:</strong> Through Google Analytics (IP address, browser type, pages visited) to improve our software.</li>
          <li style={{ marginBottom: "8px" }}><strong>Local Storage:</strong> Our calculators (like the GST Calculator) may store your recent history in your browser's local storage. This data never leaves your device.</li>
        </ul>

        <h2 style={h2Style}>2. How We Use Your Information</h2>
        <p>Any data collected is used solely to provide, maintain, and improve our free online tools and calculators. We do not sell your personal data to third parties under any circumstances.</p>

        <h2 style={h2Style}>3. Advertising & Cookies</h2>
        <p>We may use Google AdSense to serve ads. Google, as a third-party vendor, uses cookies to serve ads based on your prior visits to our site. You may opt out of personalized advertising by visiting Google Ads Settings.</p>

        <h2 style={h2Style}>4. Data Security</h2>
        <p>We employ enterprise-grade security measures to protect against unauthorized access, alteration, disclosure, or destruction of your personal information. Our website is secured via SSL/TLS encryption. However, please be aware that no method of transmission over the internet, or method of electronic storage, is 100% secure. While we strive to use commercially acceptable means to protect your Personal Data, we cannot guarantee its absolute security.</p>

        <h2 style={h2Style}>5. Third-Party Services and Links</h2>
        <p>KaroTools may contain links to third-party websites or services that are not owned or controlled by us. We have no control over, and assume no responsibility for, the content, privacy policies, or practices of any third party websites or services. We strongly advise you to read the terms and conditions and privacy policies of any third-party web sites or services that you visit.</p>

        <h2 style={h2Style}>6. Your Data Protection Rights</h2>
        <p>Depending on your location, you may have certain data protection rights, such as the right to access, update, or delete the personal information we have on you. You also have the right to object to our processing of your personal data, the right to request restriction of processing, and the right to data portability. Since we do not require account creation, the data we hold is strictly limited to anonymous analytics and standard web server logs.</p>

        <h2 style={h2Style}>7. Changes to This Privacy Policy</h2>
        <p>We may update our Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Effective Date" at the top. You are advised to review this Privacy Policy periodically for any changes. Changes to this Privacy Policy are effective when they are posted on this page.</p>

        <h2 style={h2Style}>8. Contact Us</h2>
        <p>For any privacy-related inquiries, data deletion requests, or questions regarding our data processing practices, please <Link href="/contact" style={{ color: "#a78bfa", textDecoration: "none" }}>contact our Data Protection Officer</Link> at: <strong style={{ color: "#a78bfa" }}>daxpatel093@gmail.com</strong></p>
        <SchemaScript schema={generateBreadcrumbSchema([{name: "Home", url: "https://karotools.in"}, {name: "Privacy Policy", url: "https://karotools.in/privacy-policy"}])} />
        <SchemaScript schema={generateOrganizationSchema()} />
      </div>
    </div>
  );
}

export function TermsConditions() {
  useEffect(() => {
    document.title = "Terms & Conditions | KaroTools";
    window.scrollTo(0, 0);
  }, []);

  return (
    <div style={legalContainerStyle}>
      <Navbar />
      <div style={contentStyle}>
        <h1 style={h1Style}>Terms & Conditions</h1>
        <span style={dateStyle}>Effective Date: {formatSafeDate(new Date())}</span>

        <p>These terms and conditions outline the rules and regulations for the use of KaroTools' Website and free online business tools.</p>

        <h2 style={h2Style}>1. Acceptance of Terms</h2>
        <p>By accessing this website, we assume you accept these terms and conditions in full. Do not continue to use KaroTools if you do not accept all of the terms and conditions stated on this page.</p>

        <h2 style={h2Style}>2. License & Use of Tools</h2>
        <p>KaroTools grants you a non-exclusive, non-transferable, limited license to use our web-based tools (GST Calculator, Invoice Generator, etc.) for your personal or business operations. You may not:</p>
        <ul style={{ paddingLeft: "20px", marginBottom: "16px", color: "var(--text-primary)" }}>
          <li style={{ marginBottom: "8px" }}>Republish material, code, or algorithms from KaroTools.</li>
          <li style={{ marginBottom: "8px" }}>Sell, rent, or sub-license material from KaroTools.</li>
          <li style={{ marginBottom: "8px" }}>Attempt to reverse-engineer any software contained on the website.</li>
        </ul>

        <h2 style={h2Style}>3. Disclaimer of Liability</h2>
        <p>While we strive for 100% accuracy, the GST rates, calculations, and generated invoices are provided "as is" for informational purposes. KaroTools is not a registered tax advisory firm. You are strictly advised to consult with a certified Chartered Accountant (CA) for final tax filings. We shall not be held liable for any direct, indirect, incidental, or consequential damages resulting from the use of our software.</p>

        <h2 style={h2Style}>4. User Responsibilities</h2>
        <p>As a user of KaroTools, you agree to use our software responsibly and strictly for lawful purposes. You must not use our website in any way that causes, or may cause, damage to the website or impairment of the availability or accessibility of the website; or in any way which is unlawful, illegal, fraudulent or harmful, or in connection with any unlawful, illegal, fraudulent or harmful purpose or activity. You are solely responsible for verifying the accuracy of the outputs generated by our calculators before using them in official documents or tax filings.</p>

        <h2 style={h2Style}>5. Intellectual Property Rights</h2>
        <p>Unless otherwise stated, KaroTools and/or its licensors own the intellectual property rights for all material, UI designs, code, algorithms, and text on this website. All intellectual property rights are reserved. You may access this from KaroTools for your own personal and business use subjected to restrictions set in these terms and conditions. Unauthorized copying, distribution, or reproduction of our proprietary tools is strictly prohibited and will result in immediate legal action under the applicable intellectual property laws of India.</p>

        <h2 style={h2Style}>6. Termination of Access</h2>
        <p>We reserve the right to terminate or suspend your access to our services immediately, without prior notice or liability, for any reason whatsoever, including without limitation if you breach the Terms. Upon termination, your right to use the website will immediately cease.</p>

        <h2 style={h2Style}>7. Governing Law and Jurisdiction</h2>
        <p>These terms and conditions are governed by and construed in accordance with the laws of India, and you irrevocably submit to the exclusive jurisdiction of the courts located in India for the resolution of any disputes arising out of or related to the use of this website.</p>

        <h2 style={h2Style}>8. Modifications to Terms</h2>
        <p>KaroTools reserves the right to revise these terms at any time as it sees fit. By using this website, you are expected to review these Terms on a regular basis to ensure you understand all terms and conditions governing use of this website. Your continued use of the site following the posting of changes will mean that you accept and agree to the changes.</p>

        <h2 style={h2Style}>9. Contact Us</h2>
        <p>If you have any questions or require support regarding these terms, please <Link href="/contact" style={{ color: "#a78bfa", textDecoration: "none" }}>contact us</Link>.</p>
        <SchemaScript schema={generateBreadcrumbSchema([{name: "Home", url: "https://karotools.in"}, {name: "Terms", url: "https://karotools.in/terms"}])} />
        <SchemaScript schema={generateOrganizationSchema()} />
      </div>
    </div>
  );
}

export function ContactUs() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("General Support");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState(null);

  useEffect(() => {
    document.title = "Contact Us | KaroTools";
    window.scrollTo(0, 0);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      setStatus({ type: "error", text: "Please fill in your name, email, and message." });
      return;
    }
    const subject = encodeURIComponent(`[KaroTools ${topic}] Inquiry from ${name.trim()}`);
    const body = encodeURIComponent(`Name: ${name.trim()}\nEmail: ${email.trim()}\nTopic: ${topic}\n\n${message.trim()}`);
    window.location.href = `mailto:daxpatel093@gmail.com?subject=${subject}&body=${body}`;
    setStatus({ type: "success", text: "Opening your email client with your inquiry pre-filled. You can also write directly to daxpatel093@gmail.com." });
  };

  return (
    <div style={legalContainerStyle}>
      <Navbar />
      <div style={contentStyle}>
        <h1 style={h1Style}>Contact Us</h1>
        <p style={{ color: "var(--text-secondary)", fontSize: "16px", marginBottom: "32px", lineHeight: 1.8 }}>We build free, practical tools for modern Indian freelancers and small businesses. Learn more <Link href="/about" style={{ color: "#a78bfa", textDecoration: "none" }}>about us</Link> or check out our <Link href="/blog" style={{ color: "#a78bfa", textDecoration: "none" }}>blog</Link>. Our mission is to empower freelancers, consultants, and small business owners with completely free, loginless, and accurate tools. Whether you need support with a specific calculator, want to report a bug, or wish to inquire about partnerships, we are here to help.</p>
        
        <form onSubmit={handleSubmit} style={{ background: "var(--glass-bg)", border: "1px solid var(--glass-border)", borderRadius: "16px", padding: "28px", marginBottom: "32px", display: "flex", flexDirection: "column", gap: "16px" }}>
          <h2 style={{ ...h2Style, marginTop: 0, marginBottom: "4px" }}>Send Us a Message</h2>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "16px" }}>
            <div>
              <label htmlFor="contact-name" style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px", color: "var(--text-secondary)" }}>Your Name</label>
              <input id="contact-name" type="text" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aarav Sharma" style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--bg-primary)", color: "var(--text-primary)", fontSize: "14px", boxSizing: "border-box" }} />
            </div>
            <div>
              <label htmlFor="contact-email" style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px", color: "var(--text-secondary)" }}>Email Address</label>
              <input id="contact-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--bg-primary)", color: "var(--text-primary)", fontSize: "14px", boxSizing: "border-box" }} />
            </div>
          </div>
          <div>
            <label htmlFor="contact-topic" style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px", color: "var(--text-secondary)" }}>Topic</label>
            <select id="contact-topic" value={topic} onChange={(e) => setTopic(e.target.value)} style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--bg-primary)", color: "var(--text-primary)", fontSize: "14px", boxSizing: "border-box" }}>
              <option value="General Support">General Support</option>
              <option value="Bug Report">Bug / Calculation Issue</option>
              <option value="Feature Request">Feature Request</option>
              <option value="Partnerships">Partnerships & Media</option>
            </select>
          </div>
          <div>
            <label htmlFor="contact-message" style={{ display: "block", fontSize: "13px", fontWeight: "600", marginBottom: "6px", color: "var(--text-secondary)" }}>Message</label>
            <textarea id="contact-message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} placeholder="How can we help?" style={{ width: "100%", padding: "12px 14px", borderRadius: "10px", border: "1px solid var(--glass-border)", background: "var(--bg-primary)", color: "var(--text-primary)", fontSize: "14px", boxSizing: "border-box", resize: "vertical" }} />
          </div>
          {status && (
            <p style={{ margin: 0, fontSize: "14px", color: status.type === "error" ? "#ef4444" : "#10b981", fontWeight: "600" }}>{status.text}</p>
          )}
          <button type="submit" style={{ alignSelf: "flex-start", padding: "12px 24px", borderRadius: "10px", border: "none", background: "linear-gradient(135deg, #0076ff, #005ae6)", color: "#fff", fontWeight: "700", fontSize: "15px", cursor: "pointer" }}>
            Send Message →
          </button>
        </form>

        <div style={{ background: "rgba(124,58,237,0.05)", border: "1px solid rgba(124,58,237,0.2)", borderRadius: "16px", padding: "32px", display: "flex", flexDirection: "column", gap: "24px", marginBottom: "48px" }}>
          <div>
            <span style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-secondary)", fontWeight: "700", marginBottom: "8px" }}>General Support & Inquiries</span>
            <a href="mailto:daxpatel093@gmail.com" style={{ fontSize: "20px", fontWeight: "700", color: "#a78bfa", textDecoration: "none" }}>daxpatel093@gmail.com</a>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "8px" }}>For tool assistance, feature requests, or reporting calculation discrepancies. We value user feedback as it directly shapes our product roadmap.</p>
          </div>
          
          <div>
            <span style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-secondary)", fontWeight: "700", marginBottom: "8px" }}>Partnerships & Media</span>
            <a href="mailto:daxpatel093@gmail.com" style={{ fontSize: "16px", fontWeight: "600", color: "#a78bfa", textDecoration: "none" }}>daxpatel093@gmail.com</a>
            <p style={{ color: "var(--text-secondary)", fontSize: "14px", marginTop: "8px" }}>For press inquiries, brand collaborations, advertising opportunities, and API access requests.</p>
          </div>

          <div>
            <span style={{ display: "block", fontSize: "12px", textTransform: "uppercase", letterSpacing: "0.1em", color: "var(--text-secondary)", fontWeight: "700", marginBottom: "8px" }}>Headquarters</span>
            <span style={{ fontSize: "16px", color: "var(--text-primary)", display: "block", lineHeight: 1.6 }}>Digital First India<br/>Mumbai, Maharashtra<br/>India</span>
          </div>

          <div style={{ marginTop: "16px", paddingTop: "24px", borderTop: "1px solid var(--glass-bg)" }}>
            <p style={{ fontSize: "14px", color: "var(--text-secondary)", margin: 0, fontWeight: "600" }}>Operating Hours: Monday to Friday, 10:00 AM – 6:00 PM (IST). We typically respond to all inquiries within 24-48 business hours.</p>
          </div>
        </div>

        <h2 style={h2Style}>Frequently Asked Questions</h2>
        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div style={{ background: "var(--glass-bg)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px", padding: "20px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "8px" }}>How quickly do you resolve bug reports?</h3>
            <p style={{ fontSize: "15px", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>Critical calculation errors are triaged and patched within 24 hours. UI/UX issues are generally resolved in our weekly deployment cycle.</p>
          </div>
          <div style={{ background: "var(--glass-bg)", border: "1px solid rgba(255,255,255,0.05)", borderRadius: "12px", padding: "20px" }}>
            <h3 style={{ fontSize: "16px", fontWeight: "700", color: "var(--text-primary)", marginBottom: "8px" }}>Do you offer phone support?</h3>
            <p style={{ fontSize: "15px", color: "var(--text-secondary)", lineHeight: 1.6, margin: 0 }}>Currently, we offer strictly email-based support to ensure we can maintain our tools as a 100% free service for all Indian freelancers.</p>
          </div>
        </div>
        <SchemaScript schema={generateBreadcrumbSchema([{name: "Home", url: "https://karotools.in"}, {name: "Contact Us", url: "https://karotools.in/contact"}])} />
<SchemaScript schema={generateOrganizationSchema()} />
      </div>
    </div>
  );
}
