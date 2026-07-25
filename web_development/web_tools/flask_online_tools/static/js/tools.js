(function () {
  "use strict";

  var timerId = null;
  var FAVORITES_KEY = "tool1Favorites";
  var RECENT_KEY = "tool1RecentTools";
  var THEME_KEY = "tool1Theme";

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $all(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function esc(value) {
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#039;");
  }

  function slugify(value) {
    return String(value).toLowerCase().trim().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }

  function words(text) {
    return text.match(/[A-Za-z0-9]+(?:['-][A-Za-z0-9]+)?/g) || [];
  }

  function sentences(text) {
    var clean = text.trim();
    if (!clean) return [];
    return clean.match(/[^.!?\n]+[.!?]+|[^.!?\n]+$/g) || [];
  }

  function paragraphs(text) {
    return text.trim().split(/\n\s*\n/).filter(function (part) { return part.trim(); });
  }

  function copyText(text) {
    if (!text) return;
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text);
    } else {
      var area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
    }
  }

  function downloadText(filename, text) {
    var blob = new Blob([text || ""], { type: "text/plain;charset=utf-8" });
    var url = URL.createObjectURL(blob);
    var link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  }

  function downloadDataUrl(filename, dataUrl) {
    if (!dataUrl) return;
    var link = document.createElement("a");
    link.href = dataUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function readStore(key) {
    try {
      return JSON.parse(localStorage.getItem(key) || "[]");
    } catch (err) {
      return [];
    }
  }

  function writeStore(key, value) {
    localStorage.setItem(key, JSON.stringify(value.slice(0, 12)));
  }

  function toolItem(tool, url) {
    return {
      slug: tool.slug,
      name: tool.name,
      icon: tool.icon || "T1",
      url: url || ("/tools/" + tool.slug)
    };
  }

  function uniqueTools(items) {
    var seen = {};
    return items.filter(function (item) {
      if (!item || !item.slug || seen[item.slug]) return false;
      seen[item.slug] = true;
      return true;
    });
  }

  function resultCard(label, value) {
    return '<div class="result-card"><strong>' + esc(value) + '</strong><span>' + esc(label) + '</span></div>';
  }

  function outputActions(filename) {
    return '<div class="toolbar"><button class="btn" type="button" data-copy-output>Copy Output</button><button class="btn" type="button" data-download-output="' + esc(filename) + '">Download</button><button class="btn danger" type="button" data-clear-tool>Clear</button></div>';
  }

  function bindOutputActions(root, getOutput, clear) {
    var copy = $("[data-copy-output]", root);
    var download = $("[data-download-output]", root);
    var clearButton = $("[data-clear-tool]", root);
    if (copy) copy.addEventListener("click", function () { copyText(getOutput()); });
    if (download) download.addEventListener("click", function () { downloadText(download.dataset.downloadOutput || "tool-output.txt", getOutput()); });
    if (clearButton) clearButton.addEventListener("click", clear);
  }

  function basicTextUi(root, inputId, outputId, placeholder, filename) {
    root.innerHTML = '<div class="tool-app-grid">' +
      '<div class="field-group"><label for="' + inputId + '">Input</label><textarea class="textarea" id="' + inputId + '" placeholder="' + esc(placeholder) + '"></textarea><div class="toolbar" id="primaryActions"></div></div>' +
      '<div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="' + outputId + '">Result will appear here.</div>' + outputActions(filename) + '</div>' +
      '</div>';
  }

  function setupNavigation() {
    var menu = $(".menu-toggle");
    if (!menu) return;
    menu.addEventListener("click", function () {
      document.body.classList.toggle("nav-open");
    });
    document.addEventListener("click", function (event) {
      if (document.body.classList.contains("nav-open") && !event.target.closest(".nav-links") && !event.target.closest(".menu-toggle")) {
        document.body.classList.remove("nav-open");
      }
    });
  }

  function setupTheme() {
    var button = $("#themeToggle");
    var saved = localStorage.getItem(THEME_KEY);
    var theme = saved || (window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    function apply(next) {
      theme = next;
      document.documentElement.dataset.theme = theme;
      localStorage.setItem(THEME_KEY, theme);
      if (button) button.textContent = theme === "dark" ? "Light" : "Dark";
    }
    apply(theme);
    if (button) {
      button.addEventListener("click", function () {
        apply(theme === "dark" ? "light" : "dark");
      });
    }
  }

  function setupHomeFilter() {
    var search = $("#homeSearch");
    var filters = $("#categoryFilters");
    var cards = $all("[data-tool-card]");
    if (!cards.length) return;
    function render() {
      var active = $("[data-category].active", filters);
      var category = active ? active.dataset.category : "all";
      var q = search ? search.value.toLowerCase() : "";
      cards.forEach(function (card) {
        var categoryOk = category === "all" || card.dataset.category === category;
        var searchOk = !q || card.dataset.search.toLowerCase().indexOf(q) !== -1;
        card.classList.toggle("hide", !(categoryOk && searchOk));
      });
    }
    if (filters) {
      filters.addEventListener("click", function (event) {
        var button = event.target.closest("[data-category]");
        if (!button) return;
        $all("[data-category]", filters).forEach(function (item) { item.classList.remove("active"); });
        button.classList.add("active");
        render();
      });
    }
    if (search) search.addEventListener("input", render);
    render();
  }

  function renderPersonalTools() {
    var grid = $("#personalToolGrid");
    if (!grid) return;
    var cards = $all("[data-tool-card]").map(function (card) {
      return {
        slug: card.dataset.toolSlug,
        name: card.dataset.toolName,
        icon: card.dataset.toolIcon,
        url: card.dataset.toolUrl
      };
    });
    var lookup = {};
    cards.forEach(function (item) { lookup[item.slug] = item; });
    var favorites = readStore(FAVORITES_KEY).map(function (item) { return lookup[item.slug] || item; });
    var recent = readStore(RECENT_KEY).map(function (item) { return lookup[item.slug] || item; });
    var items = uniqueTools(favorites.concat(recent)).slice(0, 8);
    if (!items.length) return;
    grid.innerHTML = items.map(function (item) {
      var isFavorite = favorites.some(function (fav) { return fav.slug === item.slug; });
      return '<article class="tool-card"><span class="tool-icon">' + esc(item.icon || "T1") + '</span><h3>' + esc(item.name) + '</h3><p>' + (isFavorite ? "Favorite tool" : "Recently used tool") + '</p><a class="btn" href="' + esc(item.url) + '">Open Tool</a></article>';
    }).join("");
  }

  function setupToolPageActions() {
    var dataNode = $("#tool-data");
    if (!dataNode) return;
    var tool = JSON.parse(dataNode.textContent);
    var current = toolItem(tool, window.location.pathname);
    writeStore(RECENT_KEY, uniqueTools([current].concat(readStore(RECENT_KEY))));

    var favoriteButton = $("#favoriteTool");
    function syncFavoriteButton() {
      if (!favoriteButton) return;
      var saved = readStore(FAVORITES_KEY).some(function (item) { return item.slug === current.slug; });
      favoriteButton.textContent = saved ? "Saved" : "Save Favorite";
      favoriteButton.classList.toggle("primary", saved);
    }
    if (favoriteButton) {
      favoriteButton.addEventListener("click", function () {
        var favorites = readStore(FAVORITES_KEY);
        var exists = favorites.some(function (item) { return item.slug === current.slug; });
        writeStore(FAVORITES_KEY, exists ? favorites.filter(function (item) { return item.slug !== current.slug; }) : uniqueTools([current].concat(favorites)));
        syncFavoriteButton();
      });
      syncFavoriteButton();
    }

    var shareButton = $("#shareTool");
    if (shareButton) {
      shareButton.addEventListener("click", function () {
        var url = window.location.href;
        if (navigator.share) {
          navigator.share({ title: tool.title || tool.name, text: tool.description || tool.name, url: url }).catch(function () {});
        } else {
          copyText(url);
          shareButton.textContent = "Link Copied";
          window.setTimeout(function () { shareButton.textContent = "Share Tool"; }, 1400);
        }
      });
    }
  }

  function wordCounter(root, tool, mode) {
    basicTextUi(root, "textInput", "textOutput", "Paste or type your text here...", tool.slug + ".txt");
    var input = $("#textInput");
    var result = $("#resultGrid");
    var output = $("#textOutput");
    function update() {
      var text = input.value;
      var wordCount = words(text).length;
      var sentenceCount = sentences(text).filter(function (item) { return item.trim(); }).length;
      var paragraphCount = paragraphs(text).length;
      var noSpaces = text.replace(/\s/g, "").length;
      var spaces = (text.match(/ /g) || []).length;
      var lines = text ? text.split(/\r?\n/).length : 0;
      var avg = sentenceCount ? (wordCount / sentenceCount).toFixed(1) : "0";
      var reading = Math.max(0, Math.ceil(wordCount / 200));
      if (mode === "character") {
        result.innerHTML = resultCard("Characters", text.length) + resultCard("Without spaces", noSpaces) + resultCard("Spaces", spaces) + resultCard("Words", wordCount) + resultCard("Lines", lines);
      } else if (mode === "sentence") {
        result.innerHTML = resultCard("Sentences", sentenceCount) + resultCard("Words", wordCount) + resultCard("Avg words/sentence", avg);
      } else {
        result.innerHTML = resultCard("Words", wordCount) + resultCard("Characters", text.length) + resultCard("Without spaces", noSpaces) + resultCard("Sentences", sentenceCount) + resultCard("Paragraphs", paragraphCount) + resultCard("Reading time", reading + " min");
      }
      output.textContent = "Words: " + wordCount + "\nCharacters: " + text.length + "\nCharacters without spaces: " + noSpaces + "\nSpaces: " + spaces + "\nSentences: " + sentenceCount + "\nParagraphs: " + paragraphCount + "\nLines: " + lines + "\nAverage words per sentence: " + avg + "\nReading time: " + reading + " min\nSpeaking time: " + Math.max(0, Math.ceil(wordCount / 130)) + " min";
    }
    input.addEventListener("input", update);
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; update(); input.focus(); });
    update();
  }

  function caseConverter(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="field-group"><label for="caseInput">Input</label><textarea class="textarea" id="caseInput" placeholder="Paste text to convert..."></textarea><div class="toolbar"><button class="btn" data-case="upper">UPPERCASE</button><button class="btn" data-case="lower">lowercase</button><button class="btn" data-case="title">Title Case</button><button class="btn" data-case="sentence">Sentence case</button><button class="btn" data-case="inverse">Inverse Case</button></div></div><div class="field-group"><label for="caseOutput">Output</label><textarea class="textarea" id="caseOutput" readonly></textarea>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var input = $("#caseInput");
    var output = $("#caseOutput");
    function title(text) { return text.toLowerCase().replace(/\b[a-z0-9]/g, function (c) { return c.toUpperCase(); }); }
    function sentence(text) { return text.toLowerCase().replace(/(^\s*[a-z])|([.!?]\s+[a-z])/g, function (m) { return m.toUpperCase(); }); }
    function inverse(text) { return Array.from(text).map(function (c) { return c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase(); }).join(""); }
    function convert(mode) {
      var text = input.value;
      if (mode === "upper") output.value = text.toUpperCase();
      if (mode === "lower") output.value = text.toLowerCase();
      if (mode === "title") output.value = title(text);
      if (mode === "sentence") output.value = sentence(text);
      if (mode === "inverse") output.value = inverse(text);
    }
    $all("[data-case]", root).forEach(function (button) { button.addEventListener("click", function () { convert(button.dataset.case); }); });
    input.addEventListener("input", function () { convert("sentence"); });
    bindOutputActions(root, function () { return output.value; }, function () { input.value = ""; output.value = ""; input.focus(); });
  }

  function duplicateLines(root, tool) {
    basicTextUi(root, "lineInput", "lineOutput", "One item per line...", tool.slug + ".txt");
    var input = $("#lineInput");
    var output = $("#lineOutput");
    var result = $("#resultGrid");
    $("#primaryActions").innerHTML = '<label><input type="checkbox" id="trimEmpty" checked> Trim empty lines</label><button class="btn primary" id="cleanLines" type="button">Remove Duplicates</button>';
    function clean() {
      var seen = {};
      var lines = input.value.split(/\r?\n/);
      var unique = [];
      lines.forEach(function (line) {
        var value = $("#trimEmpty").checked ? line.trim() : line;
        if ($("#trimEmpty").checked && !value) return;
        var key = value.toLowerCase();
        if (!seen[key]) {
          seen[key] = true;
          unique.push(value);
        }
      });
      output.textContent = unique.join("\n");
      var filled = lines.filter(function (line) { return line.trim(); }).length;
      result.innerHTML = resultCard("Input lines", filled) + resultCard("Unique lines", unique.length) + resultCard("Removed", Math.max(0, filled - unique.length));
    }
    input.addEventListener("input", clean);
    $("#trimEmpty").addEventListener("change", clean);
    $("#cleanLines").addEventListener("click", clean);
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; clean(); input.focus(); });
    clean();
  }

  function textReverser(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="field-group"><label for="reverseInput">Input</label><textarea class="textarea" id="reverseInput" placeholder="Paste text to reverse..."></textarea><div class="toolbar"><button class="btn" data-reverse="all">Reverse Text</button><button class="btn" data-reverse="words">Reverse Word Order</button><button class="btn" data-reverse="each">Reverse Each Word</button></div></div><div class="field-group"><label for="reverseOutput">Output</label><textarea class="textarea" id="reverseOutput" readonly></textarea>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var input = $("#reverseInput");
    var output = $("#reverseOutput");
    function convert(mode) {
      var text = input.value;
      if (mode === "words") output.value = text.split(/\s+/).filter(Boolean).reverse().join(" ");
      else if (mode === "each") output.value = text.split(/(\s+)/).map(function (part) { return /\s+/.test(part) ? part : Array.from(part).reverse().join(""); }).join("");
      else output.value = Array.from(text).reverse().join("");
    }
    $all("[data-reverse]", root).forEach(function (button) { button.addEventListener("click", function () { convert(button.dataset.reverse); }); });
    input.addEventListener("input", function () { convert("all"); });
    bindOutputActions(root, function () { return output.value; }, function () { input.value = ""; output.value = ""; input.focus(); });
  }

  function slugGenerator(root, tool) {
    basicTextUi(root, "slugInput", "slugOutput", "Enter title or heading...", tool.slug + ".txt");
    var input = $("#slugInput");
    var output = $("#slugOutput");
    var result = $("#resultGrid");
    function update() {
      var slug = slugify(input.value);
      output.textContent = slug;
      result.innerHTML = resultCard("Characters", slug.length) + resultCard("Words", slug ? slug.split("-").length : 0);
    }
    input.addEventListener("input", update);
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; update(); input.focus(); });
    update();
  }

  function keywordDensity(root, tool) {
    basicTextUi(root, "keywordInput", "keywordOutput", "Paste content to analyze keywords...", tool.slug + ".txt");
    var input = $("#keywordInput");
    var output = $("#keywordOutput");
    var result = $("#resultGrid");
    var stop = "the,and,for,that,with,this,from,you,your,are,was,were,have,has,will,can,into,about,what,how,why,who,a,an,to,of,in,on,is,it,as,or,by,at,be".split(",");
    function update() {
      var list = words(input.value).map(function (w) { return w.toLowerCase(); }).filter(function (w) { return w.length > 2 && stop.indexOf(w) === -1; });
      var counts = {};
      list.forEach(function (w) { counts[w] = (counts[w] || 0) + 1; });
      var rows = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; }).slice(0, 20);
      output.textContent = rows.map(function (w) { return w + ": " + counts[w] + " (" + ((counts[w] / Math.max(1, list.length)) * 100).toFixed(2) + "%)"; }).join("\n") || "No keyword data yet.";
      result.innerHTML = resultCard("Words checked", list.length) + resultCard("Unique keywords", Object.keys(counts).length);
    }
    input.addEventListener("input", update);
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; update(); input.focus(); });
    update();
  }

  function readability(root, tool) {
    basicTextUi(root, "readInput", "readOutput", "Paste text to estimate readability...", tool.slug + ".txt");
    var input = $("#readInput");
    var output = $("#readOutput");
    var result = $("#resultGrid");
    function syllables(word) {
      var count = (word.toLowerCase().match(/[aeiouy]+/g) || []).length;
      return Math.max(1, count);
    }
    function update() {
      var ws = words(input.value);
      var ss = sentences(input.value);
      var syllableCount = ws.reduce(function (sum, w) { return sum + syllables(w); }, 0);
      var score = ws.length && ss.length ? 206.835 - 1.015 * (ws.length / ss.length) - 84.6 * (syllableCount / ws.length) : 0;
      var level = score >= 70 ? "Easy" : score >= 50 ? "Medium" : score > 0 ? "Difficult" : "-";
      result.innerHTML = resultCard("Score", score ? score.toFixed(1) : "0") + resultCard("Level", level) + resultCard("Words", ws.length) + resultCard("Sentences", ss.length);
      output.textContent = "Readability score: " + (score ? score.toFixed(1) : "0") + "\nLevel: " + level + "\nTip: Shorter sentences and simpler words usually improve readability.";
    }
    input.addEventListener("input", update);
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; update(); input.focus(); });
    update();
  }

  function metaChecker(root, tool) {
    var cfg = tool.config || { label: "Meta text", min: 35, max: 60 };
    basicTextUi(root, "metaInput", "metaOutput", "Enter " + cfg.label.toLowerCase() + "...", tool.slug + ".txt");
    var input = $("#metaInput");
    var output = $("#metaOutput");
    var result = $("#resultGrid");
    function update() {
      var len = input.value.length;
      var status = len < cfg.min ? "Too short" : len > cfg.max ? "Too long" : "Good";
      result.innerHTML = resultCard("Characters", len) + resultCard("Status", status) + resultCard("Min", cfg.min) + resultCard("Max", cfg.max);
      output.textContent = cfg.label + ": " + input.value + "\nCharacters: " + len + "\nStatus: " + status;
    }
    input.addEventListener("input", update);
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; update(); input.focus(); });
    update();
  }

  function robotsGenerator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><div class="field-group"><label for="siteUrl">Website URL</label><input class="field" id="siteUrl" placeholder="https://example.com"></div><label><input type="checkbox" id="allowAll" checked> Allow all crawlers</label><button class="btn primary" id="makeRobots" type="button">Generate Robots.txt</button></div><div><div class="output-box" id="robotsOutput"></div>' + outputActions("robots.txt") + '</div></div>';
    var output = $("#robotsOutput");
    function generate() {
      var url = $("#siteUrl").value.trim() || "https://example.com";
      output.textContent = "User-agent: *\n" + ($("#allowAll").checked ? "Allow: /" : "Disallow: /") + "\n\nSitemap: " + url.replace(/\/$/, "") + "/sitemap.xml";
    }
    $("#makeRobots").addEventListener("click", generate);
    bindOutputActions(root, function () { return output.textContent; }, function () { $("#siteUrl").value = ""; generate(); });
    generate();
  }

  function jsonFormatter(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="field-group"><label for="jsonInput">JSON input</label><textarea class="textarea" id="jsonInput" placeholder="{ &quot;name&quot;: &quot;Tool 1&quot; }"></textarea><div class="toolbar"><button class="btn primary" id="formatJson" type="button">Format</button><button class="btn" id="minifyJson" type="button">Minify</button></div><p class="note" id="jsonStatus">Paste JSON and choose an action.</p></div><div class="field-group"><label for="jsonOutput">Output</label><textarea class="textarea" id="jsonOutput" readonly></textarea>' + outputActions(tool.slug + ".json") + '</div></div>';
    var input = $("#jsonInput");
    var output = $("#jsonOutput");
    var status = $("#jsonStatus");
    function transform(space) {
      try {
        output.value = JSON.stringify(JSON.parse(input.value), null, space);
        status.textContent = "Valid JSON";
      } catch (err) {
        status.textContent = "Invalid JSON: " + err.message;
      }
    }
    $("#formatJson").addEventListener("click", function () { transform(2); });
    $("#minifyJson").addEventListener("click", function () { transform(0); });
    bindOutputActions(root, function () { return output.value; }, function () { input.value = ""; output.value = ""; status.textContent = "Paste JSON and choose an action."; });
  }

  function codec(root, tool, type) {
    basicTextUi(root, "codecInput", "codecOutput", type === "base64" ? "Paste text or Base64..." : "Paste URL or encoded URL...", tool.slug + ".txt");
    var input = $("#codecInput");
    var output = $("#codecOutput");
    $("#primaryActions").innerHTML = '<button class="btn primary" id="encodeBtn" type="button">Encode</button><button class="btn" id="decodeBtn" type="button">Decode</button>';
    $("#encodeBtn").addEventListener("click", function () {
      output.textContent = type === "base64" ? btoa(unescape(encodeURIComponent(input.value))) : encodeURIComponent(input.value);
    });
    $("#decodeBtn").addEventListener("click", function () {
      try {
        output.textContent = type === "base64" ? decodeURIComponent(escape(atob(input.value.trim()))) : decodeURIComponent(input.value);
      } catch (err) {
        output.textContent = "Invalid input: " + err.message;
      }
    });
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; output.textContent = ""; });
  }

  function uuid(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="field-group"><label for="uuidCount">How many?</label><input class="field" id="uuidCount" type="number" min="1" max="100" value="5"><button class="btn primary" id="makeUuid" type="button">Generate UUIDs</button></div><div><div class="output-box" id="uuidOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#uuidOutput");
    function make() {
      var count = Math.min(100, Math.max(1, parseInt($("#uuidCount").value, 10) || 1));
      var values = [];
      for (var i = 0; i < count; i += 1) values.push(crypto.randomUUID ? crypto.randomUUID() : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) { var r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 3 | 8)).toString(16); }));
      output.textContent = values.join("\n");
    }
    $("#makeUuid").addEventListener("click", make);
    bindOutputActions(root, function () { return output.textContent; }, function () { output.textContent = ""; });
    make();
  }

  function timestamp(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><div class="field-group"><label for="timestampInput">Unix timestamp</label><input class="field" id="timestampInput" placeholder="1715000000"></div><div class="field-group"><label for="dateInput">Date and time</label><input class="field" id="dateInput" type="datetime-local"></div><div class="toolbar"><button class="btn primary" id="tsToDate" type="button">Timestamp to Date</button><button class="btn" id="dateToTs" type="button">Date to Timestamp</button></div></div><div><div class="output-box" id="timestampOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#timestampOutput");
    $("#tsToDate").addEventListener("click", function () {
      var ts = parseInt($("#timestampInput").value, 10);
      output.textContent = isNaN(ts) ? "Enter a valid timestamp." : new Date(ts * 1000).toString();
    });
    $("#dateToTs").addEventListener("click", function () {
      var value = $("#dateInput").value;
      output.textContent = value ? Math.floor(new Date(value).getTime() / 1000) : "Select a date.";
    });
    bindOutputActions(root, function () { return output.textContent; }, function () { $("#timestampInput").value = ""; $("#dateInput").value = ""; output.textContent = ""; });
  }

  function colorConverter(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><div class="field-group"><label for="hexInput">HEX</label><input class="field" id="hexInput" placeholder="#246f73"></div><div class="form-grid three"><input class="field" id="rInput" type="number" min="0" max="255" placeholder="R"><input class="field" id="gInput" type="number" min="0" max="255" placeholder="G"><input class="field" id="bInput" type="number" min="0" max="255" placeholder="B"></div><div class="toolbar"><button class="btn primary" id="hexToRgb" type="button">HEX to RGB</button><button class="btn" id="rgbToHex" type="button">RGB to HEX</button></div></div><div><div class="output-box" id="colorOutput"></div><div class="metric" id="colorPreview"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#colorOutput");
    var preview = $("#colorPreview");
    function setPreview(color) { preview.style.background = color; }
    $("#hexToRgb").addEventListener("click", function () {
      var hex = $("#hexInput").value.replace("#", "");
      if (hex.length === 3) hex = hex.split("").map(function (c) { return c + c; }).join("");
      var n = parseInt(hex, 16);
      if (isNaN(n)) { output.textContent = "Invalid HEX"; return; }
      var rgb = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
      output.textContent = "rgb(" + rgb.join(", ") + ")";
      setPreview("#" + hex);
    });
    $("#rgbToHex").addEventListener("click", function () {
      var rgb = ["rInput", "gInput", "bInput"].map(function (id) { return Math.max(0, Math.min(255, parseInt($("#" + id).value, 10) || 0)); });
      var hex = "#" + rgb.map(function (v) { return v.toString(16).padStart(2, "0"); }).join("");
      output.textContent = hex;
      setPreview(hex);
    });
    bindOutputActions(root, function () { return output.textContent; }, function () { output.textContent = ""; });
  }

  function ageCalculator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="field-group"><label for="birthDate">Date of birth</label><input class="field" id="birthDate" type="date"><button class="btn primary" id="calcAge" type="button">Calculate</button></div><div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="ageOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#ageOutput");
    var result = $("#resultGrid");
    function dim(y, m) { return new Date(y, m + 1, 0).getDate(); }
    function calc() {
      var value = $("#birthDate").value;
      if (!value) { output.textContent = "Select date of birth."; return; }
      var birth = new Date(value + "T00:00:00");
      var today = new Date();
      today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      if (birth > today) { output.textContent = "Birth date cannot be in future."; return; }
      var y = today.getFullYear() - birth.getFullYear();
      var m = today.getMonth() - birth.getMonth();
      var d = today.getDate() - birth.getDate();
      if (d < 0) { m -= 1; d += dim(today.getFullYear(), today.getMonth() - 1); }
      if (m < 0) { y -= 1; m += 12; }
      var total = Math.floor((today - birth) / 86400000);
      var next = new Date(today.getFullYear(), birth.getMonth(), birth.getDate());
      if (next < today) next.setFullYear(today.getFullYear() + 1);
      var birthday = Math.ceil((next - today) / 86400000);
      result.innerHTML = resultCard("Years", y) + resultCard("Months", m) + resultCard("Days", d) + resultCard("Total days", total);
      output.textContent = "Age: " + y + " years, " + m + " months, " + d + " days\nTotal days: " + total + "\nNext birthday in: " + birthday + " days";
    }
    $("#birthDate").addEventListener("change", calc);
    $("#calcAge").addEventListener("click", calc);
    bindOutputActions(root, function () { return output.textContent; }, function () { $("#birthDate").value = ""; output.textContent = ""; result.innerHTML = ""; });
  }

  function bmiCalculator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="form-grid"><div class="field-group"><label for="weightKg">Weight (kg)</label><input class="field" id="weightKg" type="number" placeholder="70"></div><div class="field-group"><label for="heightCm">Height (cm)</label><input class="field" id="heightCm" type="number" placeholder="175"></div></div><div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="bmiOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#bmiOutput");
    var result = $("#resultGrid");
    function cat(bmi) { return bmi < 18.5 ? "Underweight" : bmi < 25 ? "Normal" : bmi < 30 ? "Overweight" : "Obese"; }
    function calc() {
      var kg = parseFloat($("#weightKg").value);
      var cm = parseFloat($("#heightCm").value);
      if (!kg || !cm) { output.textContent = "Enter weight and height."; return; }
      var bmi = kg / Math.pow(cm / 100, 2);
      var label = cat(bmi);
      result.innerHTML = resultCard("BMI", bmi.toFixed(1)) + resultCard("Category", label);
      output.textContent = "BMI: " + bmi.toFixed(1) + "\nCategory: " + label + "\nNote: BMI is a general indicator, not medical advice.";
    }
    ["weightKg", "heightCm"].forEach(function (id) { $("#" + id).addEventListener("input", calc); });
    bindOutputActions(root, function () { return output.textContent; }, function () { $("#weightKg").value = ""; $("#heightCm").value = ""; output.textContent = ""; result.innerHTML = ""; });
  }

  function percentageCalculator(root, tool) {
    root.innerHTML = '<div class="main-stack"><div class="form-grid three"><div class="panel"><h3>X% of Y</h3><input class="field" id="percentA" type="number" placeholder="20"><input class="field" id="numberA" type="number" placeholder="500"></div><div class="panel"><h3>X is what % of Y?</h3><input class="field" id="partB" type="number" placeholder="50"><input class="field" id="wholeB" type="number" placeholder="200"></div><div class="panel"><h3>Change %</h3><input class="field" id="oldC" type="number" placeholder="100"><input class="field" id="newC" type="number" placeholder="120"></div></div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="percentOutput"></div>' + outputActions(tool.slug + ".txt") + '</div>';
    var ids = ["percentA", "numberA", "partB", "wholeB", "oldC", "newC"];
    var result = $("#resultGrid");
    var output = $("#percentOutput");
    function val(id) { return parseFloat($("#" + id).value); }
    function calc() {
      var one = !isNaN(val("percentA")) && !isNaN(val("numberA")) ? ((val("percentA") / 100) * val("numberA")).toFixed(2) : "-";
      var two = !isNaN(val("partB")) && val("wholeB") ? ((val("partB") / val("wholeB")) * 100).toFixed(2) + "%" : "-";
      var three = val("oldC") && !isNaN(val("newC")) ? (((val("newC") - val("oldC")) / val("oldC")) * 100).toFixed(2) + "%" : "-";
      result.innerHTML = resultCard("X% of Y", one) + resultCard("X is % of Y", two) + resultCard("Change", three);
      output.textContent = "X% of Y: " + one + "\nX is what percent of Y: " + two + "\nPercentage change: " + three;
    }
    ids.forEach(function (id) { $("#" + id).addEventListener("input", calc); });
    bindOutputActions(root, function () { return output.textContent; }, function () { ids.forEach(function (id) { $("#" + id).value = ""; }); calc(); });
    calc();
  }

  function emiCalculator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="form-grid"><div class="field-group"><label>Loan amount</label><input class="field" id="loanAmount" type="number" placeholder="500000"></div><div class="field-group"><label>Annual interest %</label><input class="field" id="interestRate" type="number" placeholder="10"></div><div class="field-group"><label>Tenure years</label><input class="field" id="loanTenure" type="number" placeholder="5"></div></div><div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="emiOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var result = $("#resultGrid");
    var output = $("#emiOutput");
    function money(v) { return "Rs " + Math.round(v).toLocaleString("en-IN"); }
    function calc() {
      var p = parseFloat($("#loanAmount").value);
      var annual = parseFloat($("#interestRate").value);
      var years = parseFloat($("#loanTenure").value);
      if (!p || !annual || !years) { output.textContent = "Enter loan details."; return; }
      var r = annual / 12 / 100;
      var n = years * 12;
      var emi = p * r * Math.pow(1 + r, n) / (Math.pow(1 + r, n) - 1);
      var total = emi * n;
      var interest = total - p;
      result.innerHTML = resultCard("Monthly EMI", money(emi)) + resultCard("Total interest", money(interest)) + resultCard("Total payment", money(total));
      output.textContent = "Monthly EMI: " + money(emi) + "\nTotal interest: " + money(interest) + "\nTotal payment: " + money(total);
    }
    ["loanAmount", "interestRate", "loanTenure"].forEach(function (id) { $("#" + id).addEventListener("input", calc); });
    bindOutputActions(root, function () { return output.textContent; }, function () { ["loanAmount", "interestRate", "loanTenure"].forEach(function (id) { $("#" + id).value = ""; }); output.textContent = ""; result.innerHTML = ""; });
  }

  function budgetCalculator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="form-grid"><input class="field" id="hardware" type="number" placeholder="Hardware cost"><input class="field" id="software" type="number" placeholder="Software cost"><input class="field" id="printing" type="number" placeholder="Printing/binding"><input class="field" id="travel" type="number" placeholder="Travel"><input class="field" id="extra" type="number" placeholder="Extra"></div><div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="budgetOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var ids = ["hardware", "software", "printing", "travel", "extra"];
    var result = $("#resultGrid");
    var output = $("#budgetOutput");
    function num(id) { return parseFloat($("#" + id).value) || 0; }
    function calc() {
      var total = ids.reduce(function (sum, id) { return sum + num(id); }, 0);
      result.innerHTML = resultCard("Total budget", "Rs " + total.toLocaleString("en-IN"));
      output.textContent = "Project Budget\n\nHardware: Rs " + num("hardware") + "\nSoftware: Rs " + num("software") + "\nPrinting/Binding: Rs " + num("printing") + "\nTravel: Rs " + num("travel") + "\nExtra: Rs " + num("extra") + "\n\nTotal: Rs " + total;
    }
    ids.forEach(function (id) { $("#" + id).addEventListener("input", calc); });
    bindOutputActions(root, function () { return output.textContent; }, function () { ids.forEach(function (id) { $("#" + id).value = ""; }); calc(); });
    calc();
  }

  function cgpa(root, tool, reverse) {
    root.innerHTML = '<div class="tool-app-grid"><div class="form-grid"><input class="field" id="mainValue" type="number" step="0.01" placeholder="' + (reverse ? "Percentage" : "CGPA") + '"><input class="field" id="factor" type="number" step="0.01" value="9.5" placeholder="Factor"></div><div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="cgpaOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var result = $("#resultGrid");
    var output = $("#cgpaOutput");
    function calc() {
      var value = parseFloat($("#mainValue").value);
      var factor = parseFloat($("#factor").value) || 9.5;
      if (isNaN(value)) { output.textContent = "Enter a value."; return; }
      var converted = reverse ? value / factor : value * factor;
      result.innerHTML = resultCard(reverse ? "CGPA" : "Percentage", converted.toFixed(2) + (reverse ? "" : "%"));
      output.textContent = (reverse ? "CGPA: " : "Percentage: ") + converted.toFixed(2) + (reverse ? "" : "%") + "\nFormula factor: " + factor + "\nNote: Check your university formula.";
    }
    ["mainValue", "factor"].forEach(function (id) { $("#" + id).addEventListener("input", calc); });
    bindOutputActions(root, function () { return output.textContent; }, function () { $("#mainValue").value = ""; output.textContent = ""; result.innerHTML = ""; });
  }

  function studyTimer(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="form-grid"><input class="field" id="focusMin" type="number" value="25" placeholder="Focus minutes"><input class="field" id="breakMin" type="number" value="5" placeholder="Break minutes"></div><div><div class="metric"><strong id="timerClock">25:00</strong><span id="timerLabel">Focus session</span></div><div class="toolbar"><button class="btn primary" id="startTimer" type="button">Start</button><button class="btn" id="pauseTimer" type="button">Pause</button><button class="btn danger" id="resetTimer" type="button">Reset</button></div></div></div>';
    var remaining = 0;
    var focus = true;
    function setClock(seconds) {
      $("#timerClock").textContent = String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
    }
    function reset() {
      clearInterval(timerId);
      timerId = null;
      focus = true;
      remaining = (parseInt($("#focusMin").value, 10) || 25) * 60;
      $("#timerLabel").textContent = "Focus session";
      setClock(remaining);
    }
    $("#startTimer").addEventListener("click", function () {
      if (!remaining) reset();
      if (timerId) return;
      timerId = setInterval(function () {
        remaining -= 1;
        if (remaining <= 0) {
          focus = !focus;
          remaining = (parseInt(focus ? $("#focusMin").value : $("#breakMin").value, 10) || (focus ? 25 : 5)) * 60;
          $("#timerLabel").textContent = focus ? "Focus session" : "Break session";
        }
        setClock(remaining);
      }, 1000);
    });
    $("#pauseTimer").addEventListener("click", function () { clearInterval(timerId); timerId = null; });
    $("#resetTimer").addEventListener("click", reset);
    ["focusMin", "breakMin"].forEach(function (id) { $("#" + id).addEventListener("input", reset); });
    reset();
  }

  function typingTest(root, tool) {
    var sample = "Final year project work improves practical problem solving, documentation skills and presentation confidence.";
    root.innerHTML = '<div class="tool-app-grid"><div><p class="note">' + sample + '</p><textarea class="textarea" id="typingInput" placeholder="Start typing the above text..."></textarea><div class="toolbar"><button class="btn danger" id="resetTyping" type="button">Reset</button></div></div><div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="typingOutput"></div></div></div>';
    var start = null;
    function update() {
      if (!start) start = Date.now();
      var typed = $("#typingInput").value;
      var mins = Math.max(1 / 60, (Date.now() - start) / 60000);
      var wpm = Math.round(words(typed).length / mins);
      var correct = 0;
      for (var i = 0; i < typed.length; i += 1) if (typed[i] === sample[i]) correct += 1;
      var accuracy = typed.length ? Math.round((correct / typed.length) * 100) : 100;
      $("#resultGrid").innerHTML = resultCard("WPM", wpm) + resultCard("Accuracy", accuracy + "%");
      $("#typingOutput").textContent = "WPM: " + wpm + "\nAccuracy: " + accuracy + "%";
    }
    $("#typingInput").addEventListener("input", update);
    $("#resetTyping").addEventListener("click", function () { start = null; $("#typingInput").value = ""; update(); });
    update();
  }

  function qrGenerator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><textarea class="textarea" id="qrText" placeholder="Enter text or link"></textarea><select class="select" id="qrSize"><option value="180">180 px</option><option value="240" selected>240 px</option><option value="320">320 px</option><option value="480">480 px</option></select><button class="btn primary" id="makeQr" type="button">Generate QR</button></div><div><div class="qr-preview" id="qrPreview">QR preview will appear here.</div><a class="btn primary hide" id="downloadQr" download="qr-code.png">Download QR</a></div></div>';
    function make() {
      var text = $("#qrText").value.trim();
      if (!text) return;
      var size = $("#qrSize").value;
      var url = "https://api.qrserver.com/v1/create-qr-code/?size=" + size + "x" + size + "&data=" + encodeURIComponent(text);
      $("#qrPreview").innerHTML = '<img src="' + esc(url) + '" alt="Generated QR code">';
      $("#downloadQr").href = url;
      $("#downloadQr").classList.remove("hide");
    }
    $("#makeQr").addEventListener("click", make);
    $("#qrText").addEventListener("input", make);
  }

  function templateGenerator(root, tool) {
    var cfg = tool.config || {};
    var fields = cfg.fields || [{ name: "topic", label: "Topic", type: "text", placeholder: "Enter topic" }];
    var template = cfg.template || "{topic}";
    root.innerHTML = '<div class="tool-app-grid"><form class="main-stack" id="templateForm">' + fields.map(function (field) {
      var tag = field.type === "textarea"
        ? '<textarea class="textarea" id="field_' + esc(field.name) + '" placeholder="' + esc(field.placeholder || "") + '"></textarea>'
        : '<input class="field" id="field_' + esc(field.name) + '" type="' + esc(field.type || "text") + '" placeholder="' + esc(field.placeholder || "") + '">';
      return '<div class="field-group"><label for="field_' + esc(field.name) + '">' + esc(field.label || field.name) + '</label>' + tag + '</div>';
    }).join("") + '<button class="btn primary" type="submit">Generate</button></form><div><div class="output-box" id="templateOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#templateOutput");
    function generate() {
      var text = template;
      fields.forEach(function (field) {
        var value = $("#field_" + field.name).value.trim() || "[" + (field.label || field.name) + "]";
        text = text.replace(new RegExp("\\{" + field.name + "\\}", "g"), value);
      });
      output.textContent = text;
    }
    $("#templateForm").addEventListener("submit", function (event) { event.preventDefault(); generate(); });
    fields.forEach(function (field) { $("#field_" + field.name).addEventListener("input", generate); });
    bindOutputActions(root, function () { return output.textContent; }, function () { fields.forEach(function (field) { $("#field_" + field.name).value = ""; }); generate(); });
    generate();
  }

  function literatureMatrix(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="paperCount" type="number" min="1" max="20" value="5"><button class="btn primary" id="makeMatrix" type="button">Create Matrix</button></div><div><div class="output-box" id="matrixOutput"></div>' + outputActions(tool.slug + ".md") + '</div></div>';
    var output = $("#matrixOutput");
    function make() {
      var count = Math.min(20, Math.max(1, parseInt($("#paperCount").value, 10) || 5));
      var rows = ["| No. | Author/Year | Title | Method | Findings | Gap |", "|---|---|---|---|---|---|"];
      for (var i = 1; i <= count; i += 1) rows.push("| " + i + " | Author " + i + " | Paper title | Method used | Main finding | Research gap |");
      output.textContent = rows.join("\n");
    }
    $("#makeMatrix").addEventListener("click", make);
    bindOutputActions(root, function () { return output.textContent; }, make);
    make();
  }

  function citationGenerator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="author" placeholder="Author"><input class="field" id="year" placeholder="Year"><input class="field" id="title" placeholder="Title"><input class="field" id="source" placeholder="Journal / Website / Publisher"><select class="select" id="style"><option value="apa">APA</option><option value="ieee">IEEE</option></select><button class="btn primary" id="makeCitation" type="button">Generate Citation</button></div><div><div class="output-box" id="citationOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#citationOutput");
    function make() {
      var a = $("#author").value || "Author";
      var y = $("#year").value || "Year";
      var t = $("#title").value || "Title";
      var s = $("#source").value || "Source";
      output.textContent = $("#style").value === "ieee" ? '[1] ' + a + ', "' + t + '," ' + s + ', ' + y + '.' : a + '. (' + y + '). ' + t + '. ' + s + '.';
    }
    $("#makeCitation").addEventListener("click", make);
    ["author", "year", "title", "source", "style"].forEach(function (id) { $("#" + id).addEventListener("input", make); });
    bindOutputActions(root, function () { return output.textContent; }, function () { ["author", "year", "title", "source"].forEach(function (id) { $("#" + id).value = ""; }); make(); });
    make();
  }

  function vivaGenerator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="projectTitle" placeholder="Project title"><input class="field" id="domain" placeholder="Domain"><input class="field" id="tech" placeholder="Technology stack"><button class="btn primary" id="makeViva" type="button">Generate Questions</button></div><div><div class="output-box" id="vivaOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#vivaOutput");
    function make() {
      var title = $("#projectTitle").value || "your project";
      var domain = $("#domain").value || "your domain";
      var tech = $("#tech").value || "your technology stack";
      output.textContent = [
        "1. What problem does " + title + " solve?",
        "2. Why did you choose " + domain + " as the project domain?",
        "3. Explain the architecture of " + title + ".",
        "4. Why did you use " + tech + "?",
        "5. What are the main modules of your project?",
        "6. How did you test the system?",
        "7. What are the limitations of your project?",
        "8. What future enhancements can be added?",
        "9. How is your project different from existing systems?",
        "10. What did you learn while building this project?"
      ].join("\n");
    }
    $("#makeViva").addEventListener("click", make);
    ["projectTitle", "domain", "tech"].forEach(function (id) { $("#" + id).addEventListener("input", make); });
    bindOutputActions(root, function () { return output.textContent; }, function () { ["projectTitle", "domain", "tech"].forEach(function (id) { $("#" + id).value = ""; }); make(); });
    make();
  }

  function timelineGenerator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="weeks" type="number" min="4" max="24" value="12"><input class="field" id="title" placeholder="Project title"><button class="btn primary" id="makeTimeline" type="button">Generate Timeline</button></div><div><div class="output-box" id="timelineOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var phases = ["Requirement analysis", "Literature review", "System design", "Database design", "Module development", "Integration", "Testing", "Report writing", "Presentation preparation", "Final submission"];
    function make() {
      var weeks = Math.min(24, Math.max(4, parseInt($("#weeks").value, 10) || 12));
      var title = $("#title").value || "Project";
      var rows = ["Timeline for " + title + "\n"];
      for (var i = 1; i <= weeks; i += 1) rows.push("Week " + i + ": " + phases[Math.min(phases.length - 1, Math.floor((i - 1) / weeks * phases.length))]);
      $("#timelineOutput").textContent = rows.join("\n");
    }
    $("#makeTimeline").addEventListener("click", make);
    bindOutputActions(root, function () { return $("#timelineOutput").textContent; }, make);
    make();
  }

  function invoiceGenerator(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="client" placeholder="Client name"><input class="field" id="service" placeholder="Service / Item"><input class="field" id="amount" type="number" placeholder="Amount"><input class="field" id="tax" type="number" placeholder="Tax %"><button class="btn primary" id="makeInvoice" type="button">Generate Invoice</button></div><div><div class="output-box" id="invoiceOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    function make() {
      var amount = parseFloat($("#amount").value) || 0;
      var tax = parseFloat($("#tax").value) || 0;
      var total = amount + amount * tax / 100;
      $("#invoiceOutput").textContent = "Invoice\n\nClient: " + ($("#client").value || "Client") + "\nService: " + ($("#service").value || "Service") + "\nAmount: Rs " + amount + "\nTax: " + tax + "%\nTotal: Rs " + total.toFixed(2);
    }
    $("#makeInvoice").addEventListener("click", make);
    bindOutputActions(root, function () { return $("#invoiceOutput").textContent; }, make);
    make();
  }

  function tagGenerator(root, tool, hashtag) {
    basicTextUi(root, "tagInput", "tagOutput", "Enter keywords, title or topic...", tool.slug + ".txt");
    var input = $("#tagInput");
    var output = $("#tagOutput");
    function update() {
      var list = words(input.value).map(function (w) { return w.toLowerCase(); });
      var unique = Array.from(new Set(list));
      var tags = unique.concat(unique.map(function (w) { return w + " tips"; }), unique.map(function (w) { return "best " + w; })).slice(0, 25);
      output.textContent = hashtag ? tags.map(function (t) { return "#" + slugify(t).replace(/-/g, ""); }).join(" ") : tags.join(", ");
    }
    input.addEventListener("input", update);
    bindOutputActions(root, function () { return output.textContent; }, function () { input.value = ""; update(); });
    update();
  }

  function imageConverter(root, tool) {
    var cfg = tool.config || { outputType: "image/png", extension: "png", quality: 0.9 };
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="imageFile" type="file" accept="image/*"><p class="note">Select an image. Conversion happens locally in your browser.</p><button class="btn primary" id="convertImage" type="button">Convert Image</button></div><div><div class="media-preview" id="imagePreview">Image preview will appear here.</div><div class="output-box" id="imageInfo"></div><div class="toolbar"><button class="btn" id="downloadImage" type="button">Download Image</button><button class="btn danger" id="clearImage" type="button">Clear</button></div></div></div>';
    var dataUrl = "";
    function convert() {
      var file = $("#imageFile").files[0];
      if (!file) {
        $("#imageInfo").textContent = "Choose an image first.";
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var img = new Image();
        img.onload = function () {
          var canvas = document.createElement("canvas");
          canvas.width = img.naturalWidth;
          canvas.height = img.naturalHeight;
          var ctx = canvas.getContext("2d");
          if (cfg.background) {
            ctx.fillStyle = cfg.background;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }
          ctx.drawImage(img, 0, 0);
          dataUrl = canvas.toDataURL(cfg.outputType, cfg.quality || 0.9);
          $("#imagePreview").innerHTML = '<img src="' + esc(dataUrl) + '" alt="Converted image preview">';
          $("#imageInfo").textContent = "Original: " + file.name + "\nSize: " + (file.size / 1024).toFixed(1) + " KB\nDimensions: " + img.naturalWidth + " x " + img.naturalHeight + "\nOutput: " + cfg.outputType;
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    }
    $("#convertImage").addEventListener("click", convert);
    $("#imageFile").addEventListener("change", convert);
    $("#downloadImage").addEventListener("click", function () { downloadDataUrl(tool.slug + "." + (cfg.extension || "png"), dataUrl); });
    $("#clearImage").addEventListener("click", function () { $("#imageFile").value = ""; $("#imagePreview").textContent = "Image preview will appear here."; $("#imageInfo").textContent = ""; dataUrl = ""; });
  }

  function imageResizer(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="resizeFile" type="file" accept="image/*"><div class="form-grid"><input class="field" id="resizeWidth" type="number" min="1" placeholder="Width px"><input class="field" id="resizeHeight" type="number" min="1" placeholder="Height px"></div><label><input type="checkbox" id="keepRatio" checked> Keep aspect ratio while editing width</label><button class="btn primary" id="resizeImage" type="button">Resize Image</button></div><div><div class="media-preview" id="resizePreview">Resized image preview will appear here.</div><div class="output-box" id="resizeInfo"></div><div class="toolbar"><button class="btn" id="downloadResize" type="button">Download Image</button><button class="btn danger" id="clearResize" type="button">Clear</button></div></div></div>';
    var source = null;
    var originalWidth = 0;
    var originalHeight = 0;
    var dataUrl = "";
    function resize() {
      if (!source) {
        $("#resizeInfo").textContent = "Choose an image first.";
        return;
      }
      var width = Math.max(1, parseInt($("#resizeWidth").value, 10) || originalWidth);
      var height = Math.max(1, parseInt($("#resizeHeight").value, 10) || originalHeight);
      var canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      canvas.getContext("2d").drawImage(source, 0, 0, width, height);
      dataUrl = canvas.toDataURL("image/png");
      $("#resizePreview").innerHTML = '<img src="' + esc(dataUrl) + '" alt="Resized image preview">';
      $("#resizeInfo").textContent = "Original: " + originalWidth + " x " + originalHeight + "\nNew size: " + width + " x " + height + "\nOutput: PNG";
    }
    $("#resizeFile").addEventListener("change", function () {
      var file = $("#resizeFile").files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        source = new Image();
        source.onload = function () {
          originalWidth = source.naturalWidth;
          originalHeight = source.naturalHeight;
          $("#resizeWidth").value = originalWidth;
          $("#resizeHeight").value = originalHeight;
          resize();
        };
        source.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
    $("#resizeWidth").addEventListener("input", function () {
      if ($("#keepRatio").checked && originalWidth) $("#resizeHeight").value = Math.round((parseInt($("#resizeWidth").value, 10) || originalWidth) * originalHeight / originalWidth);
      resize();
    });
    $("#resizeHeight").addEventListener("input", resize);
    $("#resizeImage").addEventListener("click", resize);
    $("#downloadResize").addEventListener("click", function () { downloadDataUrl(tool.slug + ".png", dataUrl); });
    $("#clearResize").addEventListener("click", function () { $("#resizeFile").value = ""; $("#resizeWidth").value = ""; $("#resizeHeight").value = ""; $("#resizePreview").textContent = "Resized image preview will appear here."; $("#resizeInfo").textContent = ""; source = null; dataUrl = ""; });
  }

  function imageBase64(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="imageBase64File" type="file" accept="image/*"><div class="media-preview" id="base64Preview">Image preview will appear here.</div></div><div class="field-group"><label for="base64ImageOutput">Base64 output</label><textarea class="textarea" id="base64ImageOutput" readonly></textarea>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#base64ImageOutput");
    function convert() {
      var file = $("#imageBase64File").files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        output.value = reader.result;
        $("#base64Preview").innerHTML = '<img src="' + esc(reader.result) + '" alt="Selected image preview">';
      };
      reader.readAsDataURL(file);
    }
    $("#imageBase64File").addEventListener("change", convert);
    bindOutputActions(root, function () { return output.value; }, function () { $("#imageBase64File").value = ""; output.value = ""; $("#base64Preview").textContent = "Image preview will appear here."; });
  }

  function base64Image(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="field-group"><label for="base64ImageInput">Base64 image input</label><textarea class="textarea" id="base64ImageInput" placeholder="Paste data:image/png;base64,... or raw Base64"></textarea><div class="toolbar"><button class="btn primary" id="previewBase64Image" type="button">Preview Image</button><button class="btn danger" id="clearBase64Image" type="button">Clear</button></div></div><div><div class="media-preview" id="decodedImagePreview">Decoded image preview will appear here.</div><div class="output-box" id="decodedImageInfo"></div><button class="btn" id="downloadDecodedImage" type="button">Download Image</button></div></div>';
    var dataUrl = "";
    var ext = "png";
    function normalize(value) {
      var text = value.trim();
      if (text.indexOf("data:image/") === 0) {
        var match = text.match(/^data:image\/([^;]+);base64,/);
        ext = match ? match[1].replace("jpeg", "jpg") : "png";
        return text;
      }
      if (text.indexOf("/9j/") === 0) { ext = "jpg"; return "data:image/jpeg;base64," + text; }
      if (text.indexOf("UklGR") === 0) { ext = "webp"; return "data:image/webp;base64," + text; }
      ext = "png";
      return "data:image/png;base64," + text;
    }
    function preview() {
      dataUrl = normalize($("#base64ImageInput").value);
      if (!$("#base64ImageInput").value.trim()) return;
      $("#decodedImagePreview").innerHTML = '<img src="' + esc(dataUrl) + '" alt="Decoded Base64 image" onerror="this.parentElement.textContent=\'Invalid image Base64.\'">';
      $("#decodedImageInfo").textContent = "Detected format: " + ext.toUpperCase() + "\nInput characters: " + $("#base64ImageInput").value.length;
    }
    $("#previewBase64Image").addEventListener("click", preview);
    $("#downloadDecodedImage").addEventListener("click", function () { downloadDataUrl(tool.slug + "." + ext, dataUrl); });
    $("#clearBase64Image").addEventListener("click", function () { $("#base64ImageInput").value = ""; $("#decodedImagePreview").textContent = "Decoded image preview will appear here."; $("#decodedImageInfo").textContent = ""; dataUrl = ""; });
  }

  function pdfPageCounter(root, tool) {
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><input class="field" id="pdfFile" type="file" accept="application/pdf"><p class="note">This lightweight checker reads PDF markers locally. Some compressed PDFs may show an estimated count.</p></div><div><div class="result-grid" id="resultGrid"></div><div class="output-box" id="pdfOutput"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    function check() {
      var file = $("#pdfFile").files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        var text = new TextDecoder("latin1").decode(new Uint8Array(reader.result));
        var pages = (text.match(/\/Type\s*\/Page\b/g) || []).length;
        var pageTrees = (text.match(/\/Type\s*\/Pages\b/g) || []).length;
        pages = Math.max(0, pages - pageTrees);
        $("#resultGrid").innerHTML = resultCard("Estimated pages", pages || "Unknown") + resultCard("File size", (file.size / 1024 / 1024).toFixed(2) + " MB");
        $("#pdfOutput").textContent = "PDF file: " + file.name + "\nEstimated pages: " + (pages || "Unknown") + "\nFile size: " + (file.size / 1024 / 1024).toFixed(2) + " MB\nNote: For strict academic submission, also verify in a PDF reader.";
      };
      reader.readAsArrayBuffer(file);
    }
    $("#pdfFile").addEventListener("change", check);
    bindOutputActions(root, function () { return $("#pdfOutput").textContent; }, function () { $("#pdfFile").value = ""; $("#resultGrid").innerHTML = ""; $("#pdfOutput").textContent = ""; });
  }

  function fileBase64(root, tool) {
    var cfg = tool.config || {};
    root.innerHTML = '<div class="tool-app-grid"><div class="main-stack"><label class="field-group"><span>' + esc(cfg.label || "File") + '</span><input class="field" id="fileBase64Input" type="file" accept="' + esc(cfg.accept || "*/*") + '"></label><p class="note">The file is read locally and converted to a Base64 data URL.</p></div><div class="field-group"><label for="fileBase64Output">Base64 output</label><textarea class="textarea" id="fileBase64Output" readonly></textarea><div class="result-grid" id="resultGrid"></div>' + outputActions(tool.slug + ".txt") + '</div></div>';
    var output = $("#fileBase64Output");
    function convert() {
      var file = $("#fileBase64Input").files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        output.value = reader.result;
        $("#resultGrid").innerHTML = resultCard("File size", (file.size / 1024 / 1024).toFixed(2) + " MB") + resultCard("Characters", output.value.length);
      };
      reader.readAsDataURL(file);
    }
    $("#fileBase64Input").addEventListener("change", convert);
    bindOutputActions(root, function () { return output.value; }, function () { $("#fileBase64Input").value = ""; output.value = ""; $("#resultGrid").innerHTML = ""; });
  }

  function planned(root, tool) {
    templateGenerator(root, Object.assign({}, tool, {
      config: {
        fields: [{ name: "topic", label: "Topic", type: "text", placeholder: "Enter topic" }, { name: "details", label: "Details", type: "textarea", placeholder: "Enter details" }],
        template: "{topic}\n\n{details}"
      }
    }));
  }

  function renderTool() {
    var dataNode = $("#tool-data");
    var root = $("#toolApp");
    if (!dataNode || !root) return;
    var tool = JSON.parse(dataNode.textContent);
    var handlers = {
      "word-counter": function () { wordCounter(root, tool, "word"); },
      "character-counter": function () { wordCounter(root, tool, "character"); },
      "sentence-counter": function () { wordCounter(root, tool, "sentence"); },
      "case-converter": function () { caseConverter(root, tool); },
      "duplicate-lines": function () { duplicateLines(root, tool); },
      "text-reverser": function () { textReverser(root, tool); },
      "slug-generator": function () { slugGenerator(root, tool); },
      "keyword-density": function () { keywordDensity(root, tool); },
      "readability": function () { readability(root, tool); },
      "meta-checker": function () { metaChecker(root, tool); },
      "robots-generator": function () { robotsGenerator(root, tool); },
      "json-formatter": function () { jsonFormatter(root, tool); },
      "base64": function () { codec(root, tool, "base64"); },
      "url-codec": function () { codec(root, tool, "url"); },
      "uuid": function () { uuid(root, tool); },
      "timestamp": function () { timestamp(root, tool); },
      "color-converter": function () { colorConverter(root, tool); },
      "age-calculator": function () { ageCalculator(root, tool); },
      "bmi-calculator": function () { bmiCalculator(root, tool); },
      "percentage-calculator": function () { percentageCalculator(root, tool); },
      "emi-calculator": function () { emiCalculator(root, tool); },
      "budget-calculator": function () { budgetCalculator(root, tool); },
      "cgpa-percentage": function () { cgpa(root, tool, false); },
      "percentage-cgpa": function () { cgpa(root, tool, true); },
      "study-timer": function () { studyTimer(root, tool); },
      "typing-test": function () { typingTest(root, tool); },
      "qr-generator": function () { qrGenerator(root, tool); },
      "template-generator": function () { templateGenerator(root, tool); },
      "literature-matrix": function () { literatureMatrix(root, tool); },
      "citation-generator": function () { citationGenerator(root, tool); },
      "viva-generator": function () { vivaGenerator(root, tool); },
      "timeline-generator": function () { timelineGenerator(root, tool); },
      "invoice-generator": function () { invoiceGenerator(root, tool); },
      "hashtag-generator": function () { tagGenerator(root, tool, true); },
      "tag-generator": function () { tagGenerator(root, tool, false); },
      "image-converter": function () { imageConverter(root, tool); },
      "image-resizer": function () { imageResizer(root, tool); },
      "image-base64": function () { imageBase64(root, tool); },
      "base64-image": function () { base64Image(root, tool); },
      "pdf-page-counter": function () { pdfPageCounter(root, tool); },
      "file-base64": function () { fileBase64(root, tool); },
      "planned": function () { planned(root, tool); }
    };
    (handlers[tool.kind] || handlers.planned)();
  }

  document.addEventListener("DOMContentLoaded", function () {
    setupNavigation();
    setupTheme();
    setupHomeFilter();
    renderPersonalTools();
    setupToolPageActions();
    renderTool();
  });
})();
