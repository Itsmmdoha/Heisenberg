"use client";

import React, { useState, useEffect } from "react";

type Tab = "web" | "vps" | "pricing";

interface Finding {
  id: string;
  severity: "Critical" | "High" | "Medium" | "Pass";
  category: string;
  title: string;
  location: string;
  plainEnglish: string;
  businessImpact: string;
  fixTitle: string;
  fixSnippet: string;
}

const WEB_FINDINGS: Finding[] = [
  {
    id: "owasp-a01",
    severity: "Critical",
    category: "OWASP A01",
    title: "Broken Access Control on Admin Export",
    location: "GET /api/v1/admin/users/export",
    plainEnglish:
      "Any regular logged-in user can visit your admin export route and download your entire customer table because the endpoint checks whether a user is logged in, but never verifies whether they hold an ADMIN role.",
    businessImpact:
      "Immediate customer data exposure (names, emails, phone numbers) with zero brute-force required.",
    fixTitle: "Enforce role-based middleware on the route",
    fixSnippet: `@require_auth\n@require_role("ADMIN")\nexport async function GET(req: Request) {\n  return exportCustomerRecords();\n}`,
  },
  {
    id: "owasp-a03",
    severity: "High",
    category: "OWASP A03",
    title: "SQL Injection in Invoice Filter",
    location: "GET /api/v1/invoices?invoice_id=",
    plainEnglish:
      "The invoice_id query parameter is concatenated directly into a raw SQL string. An attacker can append SQL syntax to read other tenants' billing records or dump database metadata.",
    businessImpact:
      "Unauthorized access to financial records and potential database tampering.",
    fixTitle: "Use parameterized queries instead of string interpolation",
    fixSnippet: `// Replace string concatenation:\nconst result = await db.query(\n  "SELECT * FROM invoices WHERE id = $1 AND org_id = $2",\n  [invoiceId, session.orgId]\n);`,
  },
  {
    id: "owasp-a05",
    severity: "Medium",
    category: "OWASP A05",
    title: "Missing Content-Security-Policy & HSTS Headers",
    location: "HTTP Response Headers (/*)",
    plainEnglish:
      "Your web server does not send strict browser security headers. Without CSP and HSTS, browsers cannot block injected third-party scripts or enforce HTTPS-only connections.",
    businessImpact:
      "Higher exposure to cross-site scripting (XSS) and session hijacking on public Wi-Fi.",
    fixTitle: "Add security headers in Next.js or Nginx",
    fixSnippet: `Strict-Transport-Security: max-age=63072000; includeSubDomains\nContent-Security-Policy: default-src 'self'; object-src 'none';\nX-Content-Type-Options: nosniff`,
  },
  {
    id: "owasp-a07",
    severity: "Pass",
    category: "OWASP A07",
    title: "Authentication & Exposed Secrets Check",
    location: "42 Endpoints & Client Bundles",
    plainEnglish:
      "Session cookies use HttpOnly and SameSite attributes, JWT tokens expire properly, and no API keys or database credentials were found in public JavaScript bundles.",
    businessImpact: "No immediate authentication or credential leakage detected.",
    fixTitle: "Status",
    fixSnippet: `# Verified clean across 42 mapped routes.\n# Re-check automatically on every deploy in Pro/Enterprise.`,
  },
];

const VPS_FINDINGS: Finding[] = [
  {
    id: "vps-ssh",
    severity: "Critical",
    category: "SSH Hardening",
    title: "Direct Root Password Login Enabled",
    location: "/etc/ssh/sshd_config",
    plainEnglish:
      "Your Linux server currently allows anyone on the internet to attempt logging in directly as root with a password. Automated botnets continuously scan and brute-force public VPS IPs on port 22.",
    businessImpact:
      "Complete server takeover, ransomware encryption, or crypto-mining abuse.",
    fixTitle: "Disable root & password SSH logins (use SSH keys)",
    fixSnippet: `sudo sed -i 's/^#*PermitRootLogin.*/PermitRootLogin no/' /etc/ssh/sshd_config\nsudo sed -i 's/^#*PasswordAuthentication.*/PasswordAuthentication no/' /etc/ssh/sshd_config\nsudo systemctl reload sshd`,
  },
  {
    id: "vps-db",
    severity: "High",
    category: "Firewall / Ports",
    title: "PostgreSQL Port 5432 Exposed to 0.0.0.0/0",
    location: "UFW / Listening Socket :5432",
    plainEnglish:
      "Your PostgreSQL database is listening on all network interfaces and is not blocked by your firewall, making it directly reachable from the open internet instead of only localhost or your private VPC.",
    businessImpact:
      "Direct exposure of production database to credential-stuffing and CVE exploits.",
    fixTitle: "Block external access to port 5432 with UFW",
    fixSnippet: `sudo ufw deny 5432/tcp\nsudo ufw reload\n# Verify PostgreSQL listens on localhost only in postgresql.conf:\n# listen_addresses = 'localhost'`,
  },
  {
    id: "vps-nginx",
    severity: "Medium",
    category: "Nginx / TLS",
    title: "Legacy TLS 1.1 Enabled & Server Version Exposed",
    location: "/etc/nginx/nginx.conf",
    plainEnglish:
      "Nginx advertises its exact version number in error headers and still permits deprecated TLS 1.1 handshakes, which fail modern compliance standards.",
    businessImpact:
      "Easier fingerprinting for known Nginx CVEs and weaker transport encryption.",
    fixTitle: "Harden Nginx TLS & hide server tokens",
    fixSnippet: `server_tokens off;\nssl_protocols TLSv1.2 TLSv1.3;\n# Then test & reload:\nsudo nginx -t && sudo systemctl reload nginx`,
  },
  {
    id: "vps-docker",
    severity: "Pass",
    category: "Docker & Permissions",
    title: "Docker Socket & /etc/shadow Permissions Hardened",
    location: "/var/run/docker.sock · /etc/shadow",
    plainEnglish:
      "Docker daemon socket access is properly restricted to root/docker group and sensitive system password files have strict 640 permissions.",
    businessImpact: "No local privilege escalation misconfigurations detected here.",
    fixTitle: "Status",
    fixSnippet: `# Verified read-only snapshot.\n# /var/run/docker.sock -> srw-rw---- root:docker\n# /etc/shadow -> -rw-r----- root:shadow`,
  },
];

const VPS_LOGS = [
  "[*] Heisenberg Read-Only Collector v1.0 (Mock Preview)",
  "[+] Inspecting /etc/ssh/sshd_config ...",
  "[!] CRITICAL: PermitRootLogin=yes, PasswordAuthentication=yes",
  "[+] Inspecting UFW / iptables & listening sockets ...",
  "[!] HIGH: Port 5432 (PostgreSQL) listening on 0.0.0.0:5432",
  "[+] Auditing Nginx TLS & Docker daemon socket ...",
  "[!] MEDIUM: Nginx server_tokens on; TLS 1.1 enabled",
  "[OK] Docker socket & /etc/shadow permissions hardened",
  "[*] Correlating signals with Agentic AI engine ...",
  "[OK] Plain-English Hardening Report Ready",
];

function severityBadge(sev: Finding["severity"]) {
  switch (sev) {
    case "Critical":
      return "bg-red-50 text-red-700 border-red-200";
    case "High":
      return "bg-amber-50 text-amber-700 border-amber-200";
    case "Medium":
      return "bg-blue-50 text-blue-700 border-blue-200";
    case "Pass":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
}

function severityDot(sev: Finding["severity"]) {
  switch (sev) {
    case "Critical":
      return "bg-red-600";
    case "High":
      return "bg-amber-500";
    case "Medium":
      return "bg-blue-600";
    case "Pass":
      return "bg-emerald-600";
  }
}

export default function HeisenbergDemoPage() {
  const [activeTab, setActiveTab] = useState<Tab>("web");

  // Web Scanner Mock State
  const [targetUrl, setTargetUrl] = useState("https://app.example-bd.com");
  const [dnsVerified, setDnsVerified] = useState(true);
  const [webScanState, setWebScanState] = useState<"idle" | "scanning" | "done">("done");
  const [webProgress, setWebProgress] = useState(100);
  const [selectedWebId, setSelectedWebId] = useState<string>(WEB_FINDINGS[0].id);

  // VPS Auditor Mock State
  const [vpsRunState, setVpsRunState] = useState<"idle" | "running" | "done">("done");
  const [vpsLogCount, setVpsLogCount] = useState<number>(VPS_LOGS.length);
  const [selectedVpsId, setSelectedVpsId] = useState<string>(VPS_FINDINGS[0].id);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const vpsCommand = "curl -sSL https://heisenberg.sh/audit | sudo bash";

  const handleCopy = (key: string, text: string) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  // Simulated Web Scan Animation
  useEffect(() => {
    if (webScanState !== "scanning") return;
    setWebProgress(8);
    const timer = setInterval(() => {
      setWebProgress((prev) => {
        if (prev >= 100) {
          clearInterval(timer);
          setWebScanState("done");
          return 100;
        }
        return prev + 12;
      });
    }, 180);
    return () => clearInterval(timer);
  }, [webScanState]);

  // Simulated VPS Log Stream Animation
  useEffect(() => {
    if (vpsRunState !== "running") return;
    setVpsLogCount(1);
    const timer = setInterval(() => {
      setVpsLogCount((prev) => {
        if (prev >= VPS_LOGS.length) {
          clearInterval(timer);
          setVpsRunState("done");
          return VPS_LOGS.length;
        }
        return prev + 1;
      });
    }, 240);
    return () => clearInterval(timer);
  }, [vpsRunState]);

  const activeWebFinding =
    WEB_FINDINGS.find((f) => f.id === selectedWebId) ?? WEB_FINDINGS[0];
  const activeVpsFinding =
    VPS_FINDINGS.find((f) => f.id === selectedVpsId) ?? VPS_FINDINGS[0];

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-20 bg-[#FAFAFB]/90 backdrop-blur border-b border-zinc-200/80">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-xl font-bold tracking-tight text-zinc-950">
              Heisenberg<span className="text-blue-600">.</span>
            </span>
            <span className="hidden sm:inline-block text-xs text-zinc-500 border-l border-zinc-200 pl-3">
              by Team NoobDal
            </span>
          </div>

          <nav className="flex items-center gap-1 bg-zinc-100 p-1 rounded-lg border border-zinc-200/70">
            <button
              onClick={() => setActiveTab("web")}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-all ${
                activeTab === "web"
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Web Scanner
            </button>
            <button
              onClick={() => setActiveTab("vps")}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-all ${
                activeTab === "vps"
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              VPS Auditor
            </button>
            <button
              onClick={() => setActiveTab("pricing")}
              className={`px-3.5 py-1.5 text-sm font-medium rounded-md transition-all ${
                activeTab === "pricing"
                  ? "bg-white text-zinc-950 shadow-sm"
                  : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Architecture & Pricing
            </button>
          </nav>

          <div className="hidden md:flex items-center gap-2 text-xs text-zinc-500">
            <span className="w-2 h-2 rounded-full bg-blue-600" />
            <span>Aethermind 2026 · UI Prototype</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10">
        {/* Hero Strip */}
        <section className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 mb-2">
              Industry & Enterprise Automation · UN SDG 9.1
            </p>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-zinc-950">
              Autonomous security, explained in plain English.
            </h1>
            <p className="mt-2.5 text-zinc-600 max-w-2xl text-base">
              Audit any web service for OWASP Top 10+ vulnerabilities or inspect a Linux VPS with
              one command—turning raw security signals into clear, copy-paste fixes in minutes.
            </p>
          </div>
          <div className="flex items-center gap-6 shrink-0 border-t md:border-t-0 pt-4 md:pt-0 border-zinc-200">
            <div>
              <div className="text-2xl font-bold text-zinc-950">90%+</div>
              <div className="text-xs text-zinc-500">Lower cost vs. pentest</div>
            </div>
            <div className="h-8 w-px bg-zinc-200" />
            <div>
              <div className="text-2xl font-bold text-blue-600">Minutes</div>
              <div className="text-xs text-zinc-500">Plain-English report</div>
            </div>
          </div>
        </section>

        {/* TAB 1: WEB SCANNER */}
        {activeTab === "web" && (
          <div className="space-y-6">
            {/* URL Input & DNS TXT Verification Card */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
              <div className="flex flex-col lg:flex-row lg:items-center gap-4">
                <div className="flex-1">
                  <label className="block text-xs font-medium text-zinc-500 mb-1.5">
                    Target Web Service URL
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={targetUrl}
                      onChange={(e) => setTargetUrl(e.target.value)}
                      placeholder="https://your-service.com"
                      className="flex-1 px-4 py-2.5 rounded-xl border border-zinc-200 bg-zinc-50 text-sm font-mono text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-600/20 focus:border-blue-600"
                    />
                    <button
                      onClick={() => {
                        setDnsVerified(true);
                        setWebScanState("scanning");
                      }}
                      className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shrink-0"
                    >
                      {webScanState === "scanning" ? "Auditing..." : "Run Demo Audit"}
                    </button>
                  </div>
                </div>

                {/* DNS TXT Verification Pill */}
                <div className="lg:w-[370px] bg-zinc-50 border border-zinc-200 rounded-xl p-3.5">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-semibold text-zinc-700">
                      Domain Ownership (DNS TXT)
                    </span>
                    <button
                      onClick={() => setDnsVerified(!dnsVerified)}
                      className={`text-xs font-medium px-2 py-0.5 rounded-full border ${
                        dnsVerified
                          ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                          : "bg-zinc-100 text-zinc-600 border-zinc-200"
                      }`}
                    >
                      {dnsVerified ? "Verified" : "Click to Verify"}
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-2 text-xs font-mono text-zinc-500">
                    <span className="truncate">_heisenberg-verify=hs_9f4a2c8e</span>
                    <button
                      onClick={() => handleCopy("dns", "_heisenberg-verify=hs_9f4a2c8e")}
                      className="text-blue-600 hover:underline shrink-0 font-sans font-medium"
                    >
                      {copiedKey === "dns" ? "Copied" : "Copy"}
                    </button>
                  </div>
                </div>
              </div>

              {/* Scan Progress Bar */}
              <div className="mt-5 pt-4 border-t border-zinc-100">
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-zinc-600 font-medium">
                    {webScanState === "scanning"
                      ? "Agentic crawler mapping endpoints & testing OWASP Top 10+..."
                      : "Audit complete · 42 endpoints mapped · 3 issues & 1 verified pass"}
                  </span>
                  <span className="font-mono text-zinc-500">{webProgress}%</span>
                </div>
                <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-blue-600 rounded-full transition-all duration-200"
                    style={{ width: `${webProgress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Findings Split View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Left: Findings List */}
              <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-900">OWASP Top 10+ Findings</h2>
                  <span className="text-xs text-zinc-500">Select to inspect</span>
                </div>
                <div className="divide-y divide-zinc-100">
                  {WEB_FINDINGS.map((item) => {
                    const selected = item.id === activeWebFinding.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedWebId(item.id)}
                        className={`w-full text-left px-5 py-4 transition-colors flex items-start gap-3 ${
                          selected ? "bg-blue-50/50" : "hover:bg-zinc-50"
                        }`}
                      >
                        <span
                          className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${severityDot(
                            item.severity
                          )}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono text-zinc-500">
                              {item.category}
                            </span>
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${severityBadge(
                                item.severity
                              )}`}
                            >
                              {item.severity}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-zinc-900 mt-1">
                            {item.title}
                          </div>
                          <div className="text-xs font-mono text-zinc-500 truncate mt-0.5">
                            {item.location}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Right: Plain-English Report Detail */}
              <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <span className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600">
                      Plain-English Explanation
                    </span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${severityBadge(
                        activeWebFinding.severity
                      )}`}
                    >
                      {activeWebFinding.severity} · {activeWebFinding.category}
                    </span>
                  </div>

                  <h3 className="text-xl font-bold text-zinc-950">{activeWebFinding.title}</h3>
                  <p className="text-xs font-mono text-zinc-500 mt-1">
                    {activeWebFinding.location}
                  </p>

                  <div className="mt-5 space-y-4">
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                        What is happening
                      </h4>
                      <p className="text-sm text-zinc-700 leading-relaxed">
                        {activeWebFinding.plainEnglish}
                      </p>
                    </div>

                    <div className="bg-zinc-50 border border-zinc-200/80 rounded-xl p-4">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                        Why it matters to your business
                      </h4>
                      <p className="text-sm text-zinc-800">{activeWebFinding.businessImpact}</p>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                          {activeWebFinding.fixTitle}
                        </h4>
                        <button
                          onClick={() => handleCopy("web-fix", activeWebFinding.fixSnippet)}
                          className="text-xs font-medium text-blue-600 hover:underline"
                        >
                          {copiedKey === "web-fix" ? "Copied" : "Copy fix"}
                        </button>
                      </div>
                      <pre className="bg-zinc-950 text-zinc-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                        {activeWebFinding.fixSnippet}
                      </pre>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: ONE-COMMAND VPS AUDITOR */}
        {activeTab === "vps" && (
          <div className="space-y-6">
            {/* One-Command Terminal Card */}
            <div className="bg-zinc-950 text-zinc-100 rounded-2xl overflow-hidden shadow-sm border border-zinc-800">
              <div className="px-5 py-3 bg-zinc-900 border-b border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
                  <span className="w-2.5 h-2.5 rounded-full bg-zinc-600" />
                  <span className="ml-2 text-xs font-mono text-zinc-400">
                    ubuntu@prod-vps-dhaka:~
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => handleCopy("vps-cmd", vpsCommand)}
                    className="text-xs font-medium text-zinc-300 hover:text-white px-2.5 py-1 rounded-md bg-zinc-800"
                  >
                    {copiedKey === "vps-cmd" ? "Copied Command" : "Copy Command"}
                  </button>
                  <button
                    onClick={() => setVpsRunState("running")}
                    className="text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 px-3 py-1 rounded-md transition-colors"
                  >
                    {vpsRunState === "running" ? "Running..." : "Simulate Audit"}
                  </button>
                </div>
              </div>

              <div className="p-5 font-mono text-xs sm:text-sm space-y-2">
                <div className="text-white font-semibold">$ {vpsCommand}</div>
                <div className="pt-2 space-y-1.5 text-xs">
                  {VPS_LOGS.slice(0, vpsLogCount).map((line, idx) => {
                    const color = line.includes("CRITICAL")
                      ? "text-red-400"
                      : line.includes("HIGH") || line.includes("MEDIUM")
                      ? "text-amber-300"
                      : line.includes("[OK]")
                      ? "text-emerald-400"
                      : "text-zinc-400";
                    return (
                      <div key={idx} className={color}>
                        {line}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* VPS Findings Split View */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white border border-zinc-200 rounded-2xl overflow-hidden shadow-sm">
                <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
                  <h2 className="text-sm font-semibold text-zinc-900">
                    VPS Misconfiguration Checks
                  </h2>
                  <span className="text-xs text-zinc-500">Read-only collector</span>
                </div>
                <div className="divide-y divide-zinc-100">
                  {VPS_FINDINGS.map((item) => {
                    const selected = item.id === activeVpsFinding.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => setSelectedVpsId(item.id)}
                        className={`w-full text-left px-5 py-4 transition-colors flex items-start gap-3 ${
                          selected ? "bg-blue-50/50" : "hover:bg-zinc-50"
                        }`}
                      >
                        <span
                          className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 ${severityDot(
                            item.severity
                          )}`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-mono text-zinc-500">
                              {item.category}
                            </span>
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-full border ${severityBadge(
                                item.severity
                              )}`}
                            >
                              {item.severity}
                            </span>
                          </div>
                          <div className="text-sm font-semibold text-zinc-900 mt-1">
                            {item.title}
                          </div>
                          <div className="text-xs font-mono text-zinc-500 truncate mt-0.5">
                            {item.location}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <span className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600">
                    Plain-English Hardening Guide
                  </span>
                  <span
                    className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${severityBadge(
                      activeVpsFinding.severity
                    )}`}
                  >
                    {activeVpsFinding.severity} · {activeVpsFinding.category}
                  </span>
                </div>

                <h3 className="text-xl font-bold text-zinc-950">{activeVpsFinding.title}</h3>
                <p className="text-xs font-mono text-zinc-500 mt-1">{activeVpsFinding.location}</p>

                <div className="mt-5 space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1">
                      What was detected
                    </h4>
                    <p className="text-sm text-zinc-700 leading-relaxed">
                      {activeVpsFinding.plainEnglish}
                    </p>
                  </div>

                  <div className="bg-zinc-50 border border-zinc-200/80 rounded-xl p-4">
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-1">
                      Risk if left unfixed
                    </h4>
                    <p className="text-sm text-zinc-800">{activeVpsFinding.businessImpact}</p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                        {activeVpsFinding.fixTitle}
                      </h4>
                      <button
                        onClick={() => handleCopy("vps-fix", activeVpsFinding.fixSnippet)}
                        className="text-xs font-medium text-blue-600 hover:underline"
                      >
                        {copiedKey === "vps-fix" ? "Copied" : "Copy command"}
                      </button>
                    </div>
                    <pre className="bg-zinc-950 text-zinc-100 rounded-xl p-4 text-xs font-mono overflow-x-auto leading-relaxed">
                      {activeVpsFinding.fixSnippet}
                    </pre>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: ARCHITECTURE & BDT PRICING */}
        {activeTab === "pricing" && (
          <div className="space-y-8">
            {/* 4-Stage Architecture */}
            <div className="bg-white border border-zinc-200 rounded-2xl p-6 shadow-sm">
              <p className="text-xs font-mono font-semibold uppercase tracking-wider text-blue-600 mb-1">
                System Architecture
              </p>
              <h2 className="text-xl font-bold text-zinc-950">
                Deterministic probes first. Agentic AI second.
              </h2>
              <p className="text-sm text-zinc-600 mt-1 mb-6">
                Heisenberg is engineered as a multi-agent security pipeline—not a basic prompt
                wrapper.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                  {
                    step: "01",
                    title: "Next.js Dashboard",
                    desc: "URL submission, DNS TXT ownership verification, and VPS audit tokens.",
                  },
                  {
                    step: "02",
                    title: "FastAPI Orchestrator",
                    desc: "Scope guards, job queue, and isolated multi-agent tool routing.",
                  },
                  {
                    step: "03",
                    title: "Sandboxed Probes",
                    desc: "Deterministic web scanners & read-only Linux collectors gather verified evidence.",
                  },
                  {
                    step: "04",
                    title: "AI Reasoning Engine",
                    desc: "Chains findings, removes false positives, and writes plain-English fixes.",
                  },
                ].map((stage) => (
                  <div
                    key={stage.step}
                    className="p-4 rounded-xl bg-zinc-50 border border-zinc-200/80"
                  >
                    <div className="text-xs font-mono font-semibold text-blue-600">
                      STAGE {stage.step}
                    </div>
                    <div className="text-base font-bold text-zinc-950 mt-1">{stage.title}</div>
                    <p className="text-xs text-zinc-600 mt-1.5 leading-relaxed">{stage.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Pricing Tiers in BDT */}
            <div>
              <h2 className="text-xl font-bold text-zinc-950 mb-4">
                Transparent SaaS Pricing (BDT)
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {[
                  {
                    name: "Free Starter",
                    price: "BDT 0",
                    period: "/ month",
                    desc: "For Bangladeshi students, university teams & early-stage startups.",
                    features: [
                      "2 Web or VPS audits per month",
                      "Plain-English vulnerability summaries",
                      "DNS TXT domain ownership verification",
                    ],
                    highlight: false,
                  },
                  {
                    name: "Pro Developer",
                    price: "BDT 2,200",
                    period: "/ month",
                    desc: "For growing startups and SaaS teams shipping weekly.",
                    features: [
                      "Unlimited Web & VPS security audits",
                      "Scheduled weekly posture monitoring",
                      "Exportable plain-English PDF & JSON reports",
                    ],
                    highlight: true,
                  },
                  {
                    name: "Enterprise & Agency",
                    price: "BDT 12,000+",
                    period: "/ month",
                    desc: "For agencies, fintechs & RMG/enterprise IT fleets.",
                    features: [
                      "Multi-server VPS fleet dashboards",
                      "CI/CD GitHub Actions security gates",
                      "Team RBAC & compliance summaries",
                    ],
                    highlight: false,
                  },
                ].map((tier) => (
                  <div
                    key={tier.name}
                    className={`rounded-2xl p-6 border flex flex-col justify-between ${
                      tier.highlight
                        ? "bg-white border-blue-600 ring-1 ring-blue-600/20 shadow-sm"
                        : "bg-white border-zinc-200"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-base font-bold text-zinc-950">{tier.name}</h3>
                        {tier.highlight && (
                          <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700">
                            Most Popular
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex items-baseline gap-1">
                        <span className="text-3xl font-bold text-zinc-950">{tier.price}</span>
                        <span className="text-xs text-zinc-500">{tier.period}</span>
                      </div>
                      <p className="text-xs text-zinc-600 mt-2">{tier.desc}</p>
                      <ul className="mt-5 space-y-2.5 text-sm text-zinc-700">
                        {tier.features.map((f) => (
                          <li key={f} className="flex items-center gap-2">
                            <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0" />
                            <span>{f}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-zinc-200/80 bg-white mt-12">
        <div className="max-w-6xl mx-auto px-6 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-500">
          <div>
            <span className="font-semibold text-zinc-800">Heisenberg</span> · Built by{" "}
            <span className="font-semibold text-zinc-800">Team NoobDal</span> for Aethermind 2026
          </div>
          <div>Round 1 Static Frontend Mockup · UN SDG 9, Target 9.1 · MIT License</div>
        </div>
      </footer>
    </div>
  );
}
