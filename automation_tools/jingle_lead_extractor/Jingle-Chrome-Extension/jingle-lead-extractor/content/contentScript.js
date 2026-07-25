(function () {
  if (window.__JLE_CONTENT_SCRIPT_READY__) {
    return;
  }
  window.__JLE_CONTENT_SCRIPT_READY__ = true;

  const EMAIL_REGEX = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g;

  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message?.type === "JLE_EXTRACT_VISIBLE_EMAILS") {
      sendResponse(extractVisibleEmails());
      return true;
    }

    if (message?.action === "CAPTURE_VISIBLE_MAPS_RESULTS" || message?.type === "JLE_CAPTURE_VISIBLE_MAPS") {
      sendResponse(captureVisibleGoogleMapsResults());
      return true;
    }

    return false;
  });

  function extractVisibleEmails() {
    try {
      const visibleText = document.body?.innerText || "";
      const mailtoEmails = Array.from(document.querySelectorAll('a[href^="mailto:"]'))
        .map((link) => link.getAttribute("href") || "")
        .map((href) => href.replace(/^mailto:/i, "").split("?")[0]);
      const textEmails = visibleText.match(EMAIL_REGEX) || [];
      const emails = cleanEmails([...textEmails, ...mailtoEmails]);

      return {
        ok: true,
        title: document.title,
        website: location.href,
        emails
      };
    } catch (error) {
      return { ok: false, error: error.message || "Could not extract emails." };
    }
  }

  function captureVisibleGoogleMapsResults() {
    if (!isGoogleMapsPage()) {
      return {
        success: false,
        ok: false,
        message: "Please open Google Maps and search for businesses first.",
        leads: []
      };
    }

    if (isGoogleVerificationPage()) {
      return {
        success: false,
        ok: false,
        message: "Google verification page detected. Please solve it manually or use API sources.",
        leads: []
      };
    }

    try {
      const cards = findVisibleResultCards();
      const leads = dedupeLeads(cards.map(cardToLead).filter(Boolean));

      if (!leads.length) {
        return {
          success: false,
          ok: false,
          message: "No visible business results found. Make sure Google Maps search results are open.",
          leads: []
        };
      }

      return {
        success: true,
        ok: true,
        message: `Captured ${leads.length} visible businesses.`,
        leads,
        results: leads
      };
    } catch (error) {
      return {
        success: false,
        ok: false,
        message: error.message || "Google Maps layout changed. Please try API sources or capture again after results load.",
        leads: []
      };
    }
  }

  function isGoogleMapsPage() {
    const href = location.href.toLowerCase();
    const hostname = location.hostname.toLowerCase();
    return (
      href.includes("google.com/maps") ||
      hostname === "maps.google.com" ||
      (hostname.endsWith(".google.com") && location.pathname.startsWith("/maps")) ||
      (hostname.startsWith("www.google.") && location.pathname.startsWith("/maps"))
    );
  }

  function isGoogleVerificationPage() {
    const text = normalizeText(document.body?.innerText || "").toLowerCase();
    return text.includes("captcha") || text.includes("unusual traffic") || text.includes("verify you are human");
  }

  function findVisibleResultCards() {
    const selectors = [
      'div[role="article"]',
      "div.Nv2PK",
      "div.THOPZb",
      'div[jsaction*="mouseover:pane"]',
      "a.hfpxzc",
      "a[aria-label]"
    ];

    const seen = new Set();
    const cards = [];

    selectors.forEach((selector) => {
      document.querySelectorAll(selector).forEach((element) => {
        if (!isVisible(element)) return;

        const card = element.matches("a") ? element.closest('div[role="article"], div.Nv2PK, div.THOPZb, div[jsaction*="mouseover:pane"]') || element : element;
        if (!card || seen.has(card)) return;
        seen.add(card);
        cards.push(card);
      });
    });

    return cards.filter((card) => findBusinessName(card));
  }

  function cardToLead(card) {
    const businessName = findBusinessName(card);
    if (!businessName || businessName.length < 2) return null;

    const website = findVisibleWebsite(card);

    return {
      businessName,
      website,
      emails: [],
      primaryEmail: "",
      source: "Manual Google Maps Capture",
      niche: "",
      market: "",
      city: "",
      country: "",
      status: website ? "Website Found" : "Website Missing",
      createdAt: new Date().toISOString()
    };
  }

  function findBusinessName(card) {
    const ariaCandidates = [
      card.getAttribute?.("aria-label"),
      ...Array.from(card.querySelectorAll?.("a.hfpxzc[aria-label], a[aria-label], div[aria-label]") || [])
        .filter(isVisible)
        .map((element) => element.getAttribute("aria-label"))
    ];

    for (const value of ariaCandidates) {
      const name = cleanBusinessName(value);
      if (name) return name;
    }

    const titleSelectors = [
      ".qBF1Pd",
      ".fontHeadlineSmall",
      '[role="heading"]',
      "h1",
      "h2",
      "h3"
    ];

    for (const selector of titleSelectors) {
      const title = Array.from(card.querySelectorAll?.(selector) || [])
        .filter(isVisible)
        .map((element) => cleanBusinessName(element.innerText || element.textContent || ""))
        .find(Boolean);
      if (title) return title;
    }

    const firstLine = String(card.innerText || card.textContent || "")
      .split(/\n/)
      .map(cleanBusinessName)
      .find(Boolean);

    return firstLine || "";
  }

  function findVisibleWebsite(card) {
    const websiteButton = Array.from(card.querySelectorAll?.('button[aria-label*="Website"], a[data-value="Website"]') || [])
      .find(isVisible);

    if (websiteButton?.tagName === "A") {
      const direct = normalizeVisibleWebsite(websiteButton.href || websiteButton.getAttribute("href") || "");
      if (direct) return direct;
    }

    const links = Array.from(card.querySelectorAll?.('a[href*="http"], a[href^="https://"]') || [])
      .filter(isVisible)
      .map((link) => normalizeVisibleWebsite(link.href || link.getAttribute("href") || ""))
      .filter(Boolean);

    return links[0] || "";
  }

  function normalizeVisibleWebsite(rawUrl) {
    if (!rawUrl) return "";

    try {
      const url = new URL(rawUrl, location.href);

      if (url.hostname.toLowerCase().includes("google.") && url.searchParams.has("q")) {
        const nested = normalizeVisibleWebsite(url.searchParams.get("q"));
        if (nested) return nested;
      }

      if (!["http:", "https:"].includes(url.protocol)) return "";
      url.hash = "";
      url.hostname = url.hostname.toLowerCase();

      for (const key of [...url.searchParams.keys()]) {
        if (key.toLowerCase().startsWith("utm_") || ["fbclid", "gclid", "gbraid", "wbraid"].includes(key.toLowerCase())) {
          url.searchParams.delete(key);
        }
      }

      const normalized = `${url.protocol}//${url.hostname}${url.port ? `:${url.port}` : ""}${url.pathname === "/" ? "" : url.pathname.replace(/\/+$/, "")}${url.search}`;
      return isBlockedWebsite(normalized) ? "" : normalized;
    } catch {
      return "";
    }
  }

  function isBlockedWebsite(url) {
    try {
      const parsed = new URL(url);
      const domain = parsed.hostname.toLowerCase().replace(/^www\./, "");
      const path = parsed.pathname.toLowerCase();
      const blocked = [
        "google.com",
        "maps.google.com",
        "gstatic.com",
        "googleusercontent.com",
        "facebook.com",
        "instagram.com",
        "twitter.com",
        "x.com",
        "linkedin.com",
        "yelp.com",
        "tripadvisor.com"
      ];

      if (domain === "google.com" && path.startsWith("/maps")) return true;
      return blocked.some((item) => domain === item || domain.endsWith(`.${item}`));
    } catch {
      return true;
    }
  }

  function dedupeLeads(leads) {
    const seenNames = new Set();
    const seenDomains = new Set();
    const unique = [];

    for (const lead of leads) {
      const nameKey = lead.businessName.toLowerCase();
      const domainKey = getDomain(lead.website);
      if (domainKey && seenDomains.has(domainKey)) continue;
      if (!domainKey && seenNames.has(nameKey)) continue;

      seenNames.add(nameKey);
      if (domainKey) seenDomains.add(domainKey);
      unique.push(lead);
    }

    return unique;
  }

  function getDomain(url) {
    if (!url) return "";
    try {
      return new URL(url).hostname.toLowerCase().replace(/^www\./, "");
    } catch {
      return "";
    }
  }

  function cleanBusinessName(value) {
    const text = normalizeText(value)
      .replace(/^sponsored\s+/i, "")
      .replace(/\b\d+(\.\d+)?\s*\(\d+[\d,]*\).*$/i, "")
      .replace(/\b(open|closed)\s*(now)?\b.*$/i, "")
      .replace(/\b(website|directions|save|nearby|send to phone|share|call|route|menu|order online)\b.*$/i, "")
      .replace(/\s+\$\$?.*$/i, "")
      .trim();

    if (!text || text.length < 2) return "";
    if (looksLikeNoise(text)) return "";
    return text;
  }

  function looksLikeNoise(text) {
    return /^(google maps|search|settings|sign in|account|layers|zoom|collapse side panel|website|directions|save|nearby|share|call|route|menu|order online|reviews?|stars?|open|closed)$/i.test(text);
  }

  function isVisible(element) {
    if (!element) return false;

    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden" || Number(style.opacity) === 0) return false;

    const rect = element.getBoundingClientRect();
    const nearViewport = rect.bottom >= -80 && rect.right >= -80 && rect.top <= window.innerHeight + 80 && rect.left <= window.innerWidth + 80;

    return rect.width > 0 && rect.height > 0 && nearViewport;
  }

  function cleanEmails(emails) {
    return [...new Set(emails.map((email) => email.trim().toLowerCase()))]
      .filter((email) => isValidEmail(email))
      .filter((email) => !/(example|test|placeholder|yourname|name@domain)/i.test(email));
  }

  function isValidEmail(email) {
    return /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/.test(email);
  }

  function normalizeText(text) {
    return String(text || "").replace(/\s+/g, " ").trim();
  }
})();
