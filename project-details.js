(function () {
  "use strict";

  var P = {
    dialnexa: {
      kicker: "Magppie · AI Integration",
      title: "DialNexa AI Calling with Zoho CRM",
      overview: "An integration that places an AI voice call to every new lead as soon as it enters Zoho CRM. The outcome of each call is written back to the lead record, the lead is assigned to a sales owner by round robin, and the owner is notified.",
      flow: [["New lead", "A lead is created in Zoho CRM"], ["AI call", "DialNexa calls the lead"], ["CRM updated", "Call details are saved on the record"], ["Round robin", "Lead is assigned to the next owner"], ["Owner notified", "The owner receives an alert"]],
      features: ["Automatic first contact the moment a lead is created", "Call outcome and details stored against the CRM record", "Fair, rotating lead assignment across the sales team", "Instant notification so the owner can follow up"],
      role: "Designed and built the integration end to end: the CRM trigger, the DialNexa connection, the write-back of call details, the round robin assignment logic and the owner notification.",
      tech: ["Zoho CRM", "DialNexa", "AI Calling", "Deluge"]
    },
    estimate: {
      kicker: "Magppie · AI Integration",
      title: "Claude AI Estimate Assistant",
      overview: "An AI assistant, built on Claude and the Model Context Protocol (MCP), that reads a Zoho CRM deal, finds the matching items and prices in Zoho Books and prepares an estimate. Nothing is created until a person reviews the preview and approves it.",
      flow: [["CRM deal", "The assistant reads the deal and its requirements"], ["Books items", "Matching items and prices are found in Zoho Books"], ["Preview", "A draft estimate is shown for review"], ["Approval", "A person confirms the estimate"], ["Draft Estimate", "The estimate is created in Zoho Books"]],
      features: ["Reads deal data directly from Zoho CRM", "Matches products against the Zoho Books item master and prices", "Preview step before anything is written", "Human approval required, so the assistant never creates an estimate on its own"],
      role: "Built the MCP-based assistant and its connections to Zoho CRM and Zoho Books, the item and price matching, and the preview and approval flow.",
      tech: ["Claude AI", "MCP", "Zoho CRM", "Zoho Books"]
    },
    bridge: {
      kicker: "Magppie · Integration",
      title: "Magppie to Sunrooof CRM Bridge",
      overview: "A web application that moves a closed deal from the Magppie Zoho CRM organization into the Sunrooof Zoho CRM organization. The operator searches a qualified lead, reviews its product rows, completes the order form and submits. The application creates the contact, opportunity, order and payment milestones in Sunrooof and links them back to Magppie, without creating duplicates.",
      flow: [["Search lead", "Find a qualified lead in Magppie"], ["Match products", "Map each design SKU to the Sunrooof product catalogue"], ["Complete form", "Review quantities, prices, tax and freight"], ["Create records", "Contact, opportunity, order and milestones"], ["Verify and close", "Attach files, then move the opportunity to Closure"]],
      features: ["Contact matching by exact email and normalised phone, rejecting ambiguous matches", "Durable submission IDs and a unique source-lead reservation, so a repeated request never creates a second opportunity", "Safe retry after a confirmed API failure; uncertain writes are flagged for an administrator instead of being guessed", "Closure form and every payment receipt copied into the opportunity's Attachments", "Order form and All Orders tabs to reopen and update a saved submission", "Credentials kept server-side only, with no open CRM proxy"],
      role: "Designed and developed the full application: the OAuth connections to both CRM organizations, the matching and duplicate-protection logic, the order form and pricing calculations, the file handling and the order edit flow.",
      tech: ["Next.js", "TypeScript", "Cloudflare Workers", "Zoho CRM API", "OAuth"]
    },
    dialer: {
      kicker: "Magppie · Telephony",
      title: "PSM Auto-Dialer",
      overview: "A calling workspace for the Post-Sales Managers (PSM) team. It dials CRM leads through Ozonetel, tracks follow-ups and work time, and writes every stage change back to Zoho CRM, which remains the single source of truth.",
      flow: [["CRM lead", "Leads and follow-ups come from Zoho CRM"], ["Ozonetel call", "The dialer places the call on the agent's line"], ["Stage change", "The agent marks the lead Prospect or Qualified"], ["CRM updated", "The change is written back to Zoho CRM"]],
      features: ["Auto dialer with a lead pop-up and a filter by lead status", "Work modes with timers: Dialer, WhatsApp, Break, Meeting and wrap time", "First response time (FRT) tracking against a 15-minute SLA", "Overdue calls, all leads, call history and AI calls views with priority filters", "Every stage change synced to Zoho CRM"],
      role: "Built the application: the Python and FastAPI backend, the Supabase data layer, the Ozonetel calling integration and the Zoho CRM write-back.",
      tech: ["Python", "FastAPI", "Supabase", "Ozonetel", "Zoho CRM"]
    },
    widgets: {
      kicker: "Magppie · Customization",
      title: "Custom Zoho CRM Widgets",
      overview: "A set of custom widgets that run inside Zoho CRM Blueprint transitions. Each widget collects the right information at the right stage, saves it to the record and then moves the deal to the next stage.",
      flow: [["Blueprint stage", "The user starts a transition"], ["Widget form", "A custom form collects and validates the data"], ["Save to CRM", "Records, files and milestones are written"], ["Next stage", "The Blueprint proceeds to the next stage"]],
      features: ["Team handover forms, such as handover to the post-sales and installation teams", "Payment milestone creation and editing with approval rules", "Order booking forms with live pricing", "Quote forms and quote approval and revision", "E-way bill upload before the order moves forward"],
      extra: { title: "Payment Approval Flow and Process", steps: [["Payment submitted", "Sales records the payment details and receipt against a payment milestone"], ["Accounts opens the widget", "The payment confirmation widget opens from the CRM record"], ["Verify details", "Client, reference number and attached receipt are checked"], ["Confirm amounts", "Amount confirmed plus TDS received gives the total amount"], ["Decide", "Approved or Rejected, With or Without Management Discount (MD)"], ["Milestone updated", "The decision is saved against the payment milestone"]], notes: ["The widget shows the milestone ID, the current deal stage and the milestone being paid (for example, Order Booking Amount).", "Accounts checks the submitted details and the payment attachment before confirming any amount.", "Total Amount is calculated automatically as Amount Confirmed by Accounts + TDS Amount Received.", "Management Discount and the received date are shown for review alongside the amounts.", "Four outcomes are available: Approved With MD, Approved Without MD, Rejected With MD and Rejected Without MD."] },
      role: "Designed and developed each widget in JavaScript with Deluge functions behind it, and connected them to the Blueprint transitions.",
      tech: ["JavaScript", "Deluge", "Blueprints", "Zoho CRM"]
    }
  };

  var order = ["dialnexa", "estimate", "bridge", "dialer", "widgets"];
  var cards = document.querySelectorAll("#work .project");
  var dlg = document.getElementById("project-dialog");
  if (!dlg || !cards.length) return;
  var lastFocus = null;

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  function render(id, img) {
    var d = P[id];
    var steps = d.flow.map(function (s, i) {
      return '<li><span class="pd__n mono">' + (i + 1) + '</span><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>';
    }).join("");
    dlg.querySelector(".pd__content").innerHTML =
      '<p class="project__kicker mono">' + esc(d.kicker) + '</p>' +
      '<h3 id="pd-title">' + esc(d.title) + '</h3>' +
      '<figure class="pd__media"><img src="' + esc(img.getAttribute("src")) + '" alt="' + esc(img.getAttribute("alt")) + '"></figure>' +
      '<h4>Overview</h4><p>' + esc(d.overview) + '</p>' +
      '<h4>Workflow</h4><ol class="pd__flow">' + steps + '</ol>' +
      (d.extra ? '<h4>' + esc(d.extra.title) + '</h4><ol class="pd__flow pd__flow--3">' + d.extra.steps.map(function (s, i) { return '<li><span class="pd__n mono">' + (i + 1) + '</span><b>' + esc(s[0]) + '</b><span>' + esc(s[1]) + '</span></li>'; }).join("") + '</ol><ul class="pd__list pd__notes">' + d.extra.notes.map(function (n) { return "<li>" + esc(n) + "</li>"; }).join("") + '</ul>' : "") +
      (d.shots ? '<h4>Screenshots</h4><div class="pd__shots">' + d.shots.map(function (x) { return '<figure><img src="' + esc(x[0]) + '" alt="' + esc(x[1]) + '" loading="lazy"><figcaption>' + esc(x[1]) + '</figcaption></figure>'; }).join("") + '</div>' : "") +
      '<h4>Key Capabilities</h4><ul class="pd__list">' + d.features.map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + '</ul>' +
      '<h4>My Contribution</h4><p>' + esc(d.role) + '</p>' +
      '<h4>Technology</h4><ul class="tags">' + d.tech.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul>';
    dlg.querySelector(".pd__scroll").scrollTop = 0;
  }

  function open(i, trigger) {
    var id = order[i]; if (!P[id]) return;
    lastFocus = trigger || document.activeElement;
    render(id, cards[i].querySelector(".project__media img"));
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
    document.documentElement.classList.add("pd-open");
  }
  function close() {
    if (dlg.close) dlg.close(); else dlg.removeAttribute("open");
  }
  dlg.addEventListener("close", function () {
    document.documentElement.classList.remove("pd-open");
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest(".pd__close")) close(); });

  cards.forEach(function (card, i) {
    var body = card.querySelector(".project__body");
    var b = document.createElement("button");
    b.type = "button"; b.className = "pd__open mono"; b.innerHTML = "View Project Details <span aria-hidden=\"true\">&rarr;</span>";
    b.setAttribute("aria-label", "View details of " + card.querySelector("h3").textContent);
    body.appendChild(b);
    b.addEventListener("click", function () { open(i, b); });
    var fig = card.querySelector(".project__media");
    fig.classList.add("is-clickable");
    fig.addEventListener("click", function () { open(i, b); });
  });

  /* ---------- Experience and Education details ---------- */
  var X = {
    magppie: {
      logo: "magppie", flow: [["CRM Customization", "Widgets, Blueprints and Deluge functions for handovers, milestones, quotes and orders"], ["AI and Telephony", "DialNexa AI calling, Claude estimate assistant and the PSM Auto-Dialer"], ["System Integration", "Magppie to Sunrooof bridge using APIs, OAuth and webhooks"], ["Campaigns and Billing", "Zoho Campaigns, Zoho Books invoicing and reporting"]], mono: "M", org: "Magppie Silver Stone", kicker: "Experience · 2025 – Present",
      title: "Zoho Developer",
      overview: "Zoho Developer on the Magppie team, owning the Zoho One setup that runs sales, post-sales and billing. The work covers CRM customization, integrations between systems, AI-assisted workflows and automation across Zoho CRM, Books and Campaigns.",
      sections: [
        ["Responsibilities", ["Build and maintain custom Zoho CRM widgets, Blueprints and Deluge functions for team handovers, payment milestones, order booking, quotes and e-way bill upload", "Integrate Zoho CRM with external systems through APIs, OAuth and webhooks", "Automate invoicing and reporting with Deluge, Blueprints and Zoho Books integrated with CRM", "Run email campaigns in Zoho Campaigns integrated with CRM and track open and click rates"]],
        ["Key Projects", ["DialNexa AI Calling with Zoho CRM: a new lead triggers an AI call, call details update the CRM, the lead is assigned by round robin and the owner is notified", "Claude AI Estimate Assistant (MCP): reads a CRM deal, matches Zoho Books items and prices, and creates a Draft Estimate after approval", "Magppie to Sunrooof CRM Bridge (Next.js, TypeScript): syncs leads, deals and orders between two Zoho CRM organizations with no duplicate records", "PSM Auto-Dialer (Python, FastAPI, Supabase): dials CRM leads through Ozonetel and writes every stage change back to Zoho CRM"]]
      ],
      tech: ["Zoho One", "Zoho CRM", "Zoho Books", "Zoho Campaigns", "Deluge", "Blueprints", "JavaScript", "TypeScript", "Python", "Claude AI", "MCP"]
    },
    ocube: {
      logo: "ocube", flow: [["Zoho Creator", "Finance Tracker with Deluge and Zoho Books integration"], ["Zoho Books", "GST Sales Register Report extension with Excel export"], ["Zoho CRM", "IQLIQ referral website synced with CRM"], ["Payments", "Razorpay payment gateway integration"], ["Zoho Campaigns", "Email campaigns built in HTML, sent after approval and tracked"]], mono: "O", org: "Ocube Services", kicker: "Experience · 2024 – 2025",
      title: "Zoho Developer",
      overview: "Zoho Developer working on Zoho-based business applications, finance tooling, website integrations and email campaign management for clients.",
      sections: [
        ["Responsibilities", ["Built a Finance Tracker in Zoho Creator with Deluge and Zoho Books integration", "Built a GST Sales Register Report extension for Zoho Books", "Integrated the IQLIQ referral website with Zoho CRM", "Integrated the Razorpay payment gateway"]],
        ["Key Contributions", ["Finance Tracker: improved financial management speed by 45%", "GST Sales Register Report: filters, CGST, SGST and IGST split, and Excel export", "IQLIQ integration: sign-ups, inquiries and site data sync to Zoho CRM automatically", "Razorpay integration: improved the payment experience by 30%"]],
        ["Zoho Campaigns: Email Campaign Management", ["Received the campaign content from the team", "Built each email campaign in Zoho Campaigns using HTML, CSS and JavaScript", "Managed the complete design and layout of the email", "Sent the campaign to management for approval", "After approval, sent the campaign to the hot contacts", "Tracked click rate, open rate and cold contacts for every campaign", "Analysed performance, for example why a click rate dropped, and decided what to improve", "Managed campaign management end to end"]],
      ],
      tech: ["Zoho Creator", "Zoho Books", "Zoho CRM", "Zoho Campaigns", "HTML", "CSS", "JavaScript", "Deluge", "Razorpay", "REST APIs"]
    },
    madgical: {
      logo: "madgical", flow: [["API Integrations", "Zoho, Azure and ClickUp APIs with Google Sheets"], ["Front End and Back End", "UI rebuilt with React, Express and MongoDB"], ["Real-time and Auth", "Socket.IO team chat and Firebase role-based authentication"], ["Test Automation", "Selenium and Robot Framework in Python"]], mono: "M", org: "Madgical Techdom", kicker: "Experience · 2023 – 2024",
      title: "Software Developer",
      overview: "Software Developer on a web product team, working across the front end, back end, API integrations and test automation.",
      sections: [
        ["Responsibilities", ["Integrated Zoho, Azure and ClickUp APIs with Google Sheets", "Rebuilt the user interface with React, Express and MongoDB", "Built real-time team chat with Socket.IO and Express, and role-based authentication with Firebase", "Automated testing with Selenium and Robot Framework in Python", "Fixed bugs and delivered features in React, Express and JavaScript"]],
        ["Key Contributions", ["API integrations: improved task scheduling efficiency by 40%", "UI rebuild: improved performance and user satisfaction by 40%", "Test automation: cut manual testing time by over 65%", "Bug fixes and features: reduced post-deployment issues by 25%"]]
      ],
      tech: ["React.js", "Express.js", "MongoDB", "Socket.IO", "Firebase", "Python", "Selenium", "Robot Framework"]
    },
    navgurukul: {
      logo: "navgurukul", flow: [["Foundations", "18-month residential programme"], ["Projects", "Hands-on full-stack web development projects"], ["CodeChef", "Regular problem-solving challenges"], ["Diploma", "Software Programming"]], mono: "NG", org: "NavGurukul, DSEU Dwarka Campus", kicker: "Education · 2022 – 2023",
      title: "Diploma in Software Programming",
      overview: "An 18-month, project-based residential programme in software programming with a focus on full-stack web development.",
      sections: [
        ["Programme", ["Residential, project-based learning over 18 months", "Full-stack web development with hands-on projects", "Regular problem solving through CodeChef challenges"]]
      ],
      tech: ["Full-Stack Web Development", "Project-Based Learning", "CodeChef"]
    },
    college: {
      logo: "du", flow: [["NCWEB", "Studied through the University of Delhi"], ["Zoho and Programming", "Built a foundation through practical learning"], ["Projects", "Project-based practice alongside the degree"], ["Result", "First Division, 7.33 CGPA"]], mono: "MA", org: "Maharaja Agrasen College, University of Delhi", kicker: "Education · 2020 – 2023",
      title: "Bachelor's Degree (NCWEB)",
      overview: "Graduated with First Division (7.33 CGPA) through the Non-Collegiate Women's Education Board (NCWEB), University of Delhi. Alongside academics, built a strong foundation in Zoho development and software programming through practical, project-based learning.",
      sections: [
        ["Highlights", ["First Division, 7.33 CGPA", "Studied through NCWEB, University of Delhi", "Built practical Zoho development and programming skills alongside the degree"]]
      ],
      tech: ["First Division", "7.33 CGPA", "University of Delhi"]
    }
  };

  function badge(x) {
    return '<span class="mono-badge" aria-hidden="true">' + esc(x.mono) + '</span>';
  }
  function openX(key, trigger) {
    var x = X[key]; if (!x) return;
    lastFocus = trigger || document.activeElement;
    dlg.querySelector(".pd__content").innerHTML =
      '<div class="pd__org">' + badge(x) + '<div><p class="project__kicker mono">' + esc(x.kicker) + '</p><p class="pd__orgname">' + esc(x.org) + '</p></div></div>' +
      '<h3 id="pd-title">' + esc(x.title) + '</h3>' +
      (x.img ? '<figure class="pd__media"><img src="' + esc(x.img) + '" alt="' + esc(x.title + ", " + x.org + ": work flow diagram") + '"></figure>' : "") +
      '<h4>Overview</h4><p>' + esc(x.overview) + '</p>' +
      (x.flow ? '<h4>Workflow</h4><ol class="pd__flow">' + x.flow.map(function (st, i) { return '<li><span class="pd__n mono">' + (i + 1) + '</span><b>' + esc(st[0]) + '</b><span>' + esc(st[1]) + '</span></li>'; }).join("") + '</ol>' : "") +
      x.sections.map(function (sec) { return '<h4>' + esc(sec[0]) + '</h4><ul class="pd__list">' + sec[1].map(function (f) { return "<li>" + esc(f) + "</li>"; }).join("") + "</ul>"; }).join("") +
      '<h4>Tools and Skills</h4><ul class="tags">' + x.tech.map(function (t) { return "<li>" + esc(t) + "</li>"; }).join("") + '</ul>';
    dlg.querySelector(".pd__scroll").scrollTop = 0;
    if (!dlg.open) { if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); }
    document.documentElement.classList.add("pd-open");
  }
  function wire(el, key, headTarget) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "pd__open mono"; b.innerHTML = "View Details <span aria-hidden=\"true\">&rarr;</span>";
    b.setAttribute("aria-label", "View details: " + X[key].title + ", " + X[key].org);
    el.appendChild(b);
    b.addEventListener("click", function () { openX(key, b); });
    var h = el.querySelector(".timeline__head") || el.querySelector("h3");
    h.insertAdjacentHTML("beforebegin", badge(X[key]));
    el.classList.add("has-logo");
  }
  var expKeys = ["magppie", "ocube", "madgical"];
  document.querySelectorAll("#experience .timeline > li").forEach(function (li, i) { if (expKeys[i]) wire(li, expKeys[i]); });
  var eduKeys = ["navgurukul", "college"];
  document.querySelectorAll("#education + .grid .card").forEach(function (c, i) { if (eduKeys[i]) wire(c, eduKeys[i]); });

})();
