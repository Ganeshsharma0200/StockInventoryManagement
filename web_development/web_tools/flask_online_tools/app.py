import json
import os
import re
from datetime import date, datetime
from pathlib import Path

from flask import Flask, Response, flash, redirect, render_template, request, session, url_for


BASE_DIR = Path(__file__).resolve().parent
DATA_DIR = BASE_DIR / "data"
TOOLS_FILE = DATA_DIR / "tools.json"
CUSTOM_TOOLS_FILE = DATA_DIR / "custom_tools.json"
FEEDBACK_FILE = DATA_DIR / "feedback.json"

app = Flask(__name__)
app.secret_key = os.environ.get("TOOL1_SECRET_KEY", "dev-change-this-secret")


def slugify(value):
    value = value.lower().strip()
    value = re.sub(r"&", "and", value)
    value = re.sub(r"[^a-z0-9]+", "-", value)
    return value.strip("-")


def read_json(path, fallback):
    if not path.exists():
      return fallback
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return fallback


def write_json(path, data):
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False), encoding="utf-8")


def catalog():
    base = read_json(TOOLS_FILE, {"categories": [], "tools": []})
    custom = read_json(CUSTOM_TOOLS_FILE, [])
    tools = base.get("tools", []) + custom
    categories = base.get("categories", [])
    category_map = {item["slug"]: item for item in categories}
    for tool in tools:
        tool["category_data"] = category_map.get(tool.get("category"), {"name": "Tool", "slug": "tool"})
        tool.setdefault("url", f"/tools/{tool['slug']}")
        tool.setdefault("status", "live")
        tool.setdefault("features", [])
        tool.setdefault("faqs", [])
        tool.setdefault("kind", "template-generator")
    return categories, tools


def get_tool(slug):
    _, tools = catalog()
    return next((tool for tool in tools if tool["slug"] == slug), None)


def public_pages():
    return {
        "about": {
            "title": "About Tool 1",
            "description": "Tool 1 provides free online tools for students, creators, developers and small businesses.",
            "sections": [
                ("Our mission", "Tool 1 helps users finish small digital tasks quickly with useful, free and browser-friendly tools."),
                ("Who can use it", "Students, bloggers, developers, YouTubers, job seekers, teachers and final year project teams can use the tools without login."),
                ("Quality focus", "Every tool page includes a working tool, original explanation, FAQ, related tools and ad-safe spacing."),
            ],
        },
        "privacy-policy": {
            "title": "Privacy Policy",
            "description": "Privacy policy for Tool 1 browser tools, contact forms, analytics and ads.",
            "sections": [
                ("Browser processing", "Most tool input is processed in the browser and is not sent to a server."),
                ("Analytics and ads", "A production version may use Google Analytics, Search Console and AdSense. These services may use cookies according to their own policies."),
                ("Contact messages", "If you send a message, the site owner may use your email only to reply to your request."),
            ],
        },
        "terms": {
            "title": "Terms and Conditions",
            "description": "Terms for using Tool 1 free online tools and content.",
            "sections": [
                ("Use of tools", "Tool results are for general productivity and information. Always verify important results before relying on them."),
                ("Availability", "Tools and content may change over time. We try to keep the website useful but do not guarantee uninterrupted service."),
                ("Responsible use", "Do not use the website for illegal, harmful or abusive activity."),
            ],
        },
        "disclaimer": {
            "title": "Disclaimer",
            "description": "General disclaimer for Tool 1 calculators, text tools and report helpers.",
            "sections": [
                ("General information", "Tool results are for general use only. Health, finance, legal and academic decisions should be verified with qualified sources."),
                ("Academic use", "Report generators should be used as writing helpers. Students should follow their college format and write original project content."),
                ("No professional advice", "BMI, EMI and other calculator results are estimates and should not replace professional guidance."),
            ],
        },
        "cookie-policy": {
            "title": "Cookie Policy",
            "description": "Cookie policy for Tool 1 analytics, ads and browser preferences.",
            "sections": [
                ("What cookies are", "Cookies and local browser storage help websites remember preferences and understand basic usage."),
                ("How Tool 1 uses storage", "The website may save theme preference, favorite tools and recently used tools in your browser."),
                ("Analytics and advertising", "A production site may use Google Analytics and AdSense, which can use cookies according to their own policies."),
            ],
        },
        "contact": {
            "title": "Contact Us",
            "description": "Contact Tool 1 for feedback, tool suggestions and support questions.",
            "contact": True,
            "sections": [
                ("Send feedback", "Use the form to request a tool, report a bug or suggest a final year project helper."),
            ],
        },
    }


def blog_posts():
    return [
        {
            "slug": "how-to-use-word-counter",
            "title": "How to Use a Word Counter for Essays, Blogs and Reports",
            "description": "Learn how a word counter helps students, bloggers and report writers check length, reading time and structure.",
            "tool_slug": "word-counter",
            "sections": [
                ("Why word count matters", "Essays, assignments, blog posts and project reports usually have a target length. A word counter helps you stay close to that requirement without manually counting text."),
                ("Best way to use it", "Paste your draft, check words, characters, sentences and paragraphs, then improve the content if it is too short, too long or difficult to read."),
                ("Student tip", "Use the count as a guide only. Your final marks depend more on clarity, originality, structure and examples than on length alone."),
            ],
        },
        {
            "slug": "final-year-project-report-format",
            "title": "Final Year Project Report Format for Students",
            "description": "A practical chapter-wise format for final year project reports, synopsis, certificate, declaration and viva preparation.",
            "tool_slug": "report-outline-generator",
            "sections": [
                ("Common report chapters", "Most final year reports include introduction, literature review, system analysis, design, implementation, testing, conclusion and future scope."),
                ("Pages students often need", "Certificate, declaration, acknowledgement, abstract, synopsis and bibliography pages are usually required before the main chapters."),
                ("Use tools carefully", "Generators should help with structure. Always edit the output according to your college format and add original project details."),
            ],
        },
        {
            "slug": "free-json-formatter-guide",
            "title": "Free JSON Formatter Guide for Developers",
            "description": "Understand how JSON formatting, minifying and validation helps students and developers debug API data faster.",
            "tool_slug": "json-formatter",
            "sections": [
                ("What JSON formatter does", "A JSON formatter turns compact data into readable indentation, making objects, arrays and keys easier to inspect."),
                ("When to minify", "Minifying removes extra spaces and line breaks. It is useful when you need a compact JSON string for storage, testing or transfer."),
                ("Common JSON errors", "Missing commas, single quotes, trailing commas and unmatched brackets are common reasons JSON validation fails."),
            ],
        },
        {
            "slug": "seo-title-description-checklist",
            "title": "SEO Title and Meta Description Checklist",
            "description": "Simple checklist for writing clear SEO titles and descriptions before publishing tool pages or blog posts.",
            "tool_slug": "meta-title-checker",
            "sections": [
                ("Title checklist", "Keep the title clear, descriptive and relevant to the page. Avoid repeating keywords unnaturally."),
                ("Description checklist", "Write a short summary that explains what users can do on the page and why it is useful."),
                ("Helpful content matters", "A page should include a working tool, original explanation, FAQs and examples so users get real value."),
            ],
        },
        {
            "slug": "resume-summary-for-freshers",
            "title": "Resume Summary Tips for Freshers",
            "description": "Write a fresher resume summary that highlights degree, skills, project work and career goal honestly.",
            "tool_slug": "resume-summary-generator",
            "sections": [
                ("What to include", "Mention your degree, strongest skills, best academic project and the type of role you are applying for."),
                ("What to avoid", "Avoid fake experience, copied summaries and long generic paragraphs that do not match your real profile."),
                ("Improve the draft", "Use a generator for first structure, then personalize it with real technologies, achievements and project outcomes."),
            ],
        },
    ]


def get_blog_post(slug):
    return next((post for post in blog_posts() if post["slug"] == slug), None)


def save_feedback(kind):
    messages = read_json(FEEDBACK_FILE, [])
    messages.append({
        "type": kind,
        "name": request.form.get("name", "").strip() or "Visitor",
        "email": request.form.get("email", "").strip(),
        "tool": request.form.get("tool", "").strip(),
        "message": request.form.get("message", "").strip(),
        "createdAt": datetime.utcnow().isoformat(timespec="seconds") + "Z",
    })
    write_json(FEEDBACK_FILE, messages)


@app.context_processor
def inject_globals():
    categories, tools = catalog()
    return {
        "site_name": "Tool 1",
        "site_url": request.url_root.rstrip("/"),
        "categories": categories,
        "all_tools": tools,
        "today": date.today().isoformat(),
    }


@app.route("/")
def home():
    categories, tools = catalog()
    live_tools = [tool for tool in tools if tool.get("status") == "live"]
    return render_template("index.html", tools=tools, live_count=len(live_tools), categories=categories, posts=blog_posts()[:3])


@app.route("/category/<slug>")
def category_page(slug):
    categories, tools = catalog()
    category = next((item for item in categories if item["slug"] == slug), None)
    if not category:
        return render_template("404.html"), 404
    category_tools = [tool for tool in tools if tool.get("category") == slug]
    return render_template("category.html", category=category, tools=category_tools)


@app.route("/tools/<slug>")
def tool_page(slug):
    tool = get_tool(slug)
    if not tool:
        return render_template("404.html"), 404
    _, tools = catalog()
    related = [item for item in tools if item.get("category") == tool.get("category") and item["slug"] != slug][:8]
    return render_template("tool.html", tool=tool, related=related)


@app.route("/tools/<slug>.html")
def old_tool_page(slug):
    return redirect(url_for("tool_page", slug=slug), code=301)


@app.route("/pages/<slug>")
def info_page(slug):
    page = public_pages().get(slug)
    if not page:
        return render_template("404.html"), 404
    return render_template("page.html", page=page, slug=slug)


@app.route("/blog")
def blog_index():
    return render_template("blog.html", posts=blog_posts())


@app.route("/blog/<slug>")
def blog_detail(slug):
    post = get_blog_post(slug)
    if not post:
        return render_template("404.html"), 404
    tool = get_tool(post.get("tool_slug"))
    related = []
    if tool:
        _, tools = catalog()
        related = [item for item in tools if item.get("category") == tool.get("category") and item["slug"] != tool["slug"]][:6]
    return render_template("blog_post.html", post=post, tool=tool, related=related)


@app.route("/pages/<slug>.html")
def old_info_page(slug):
    return redirect(url_for("info_page", slug=slug), code=301)


@app.route("/contact", methods=["POST"])
def contact_submit():
    save_feedback("contact")
    flash("Message saved. Admin can review it from the dashboard.", "success")
    return redirect(url_for("info_page", slug="contact"))


@app.route("/suggest-tool", methods=["POST"])
def suggest_tool():
    save_feedback("tool-suggestion")
    flash("Tool suggestion saved. Nice, this one goes into the build list.", "success")
    return redirect(url_for("home") + "#suggest-tool")


@app.route("/admin", methods=["GET", "POST"])
def admin():
    if request.method == "POST":
        if request.form.get("password") == "admin123":
            session["admin"] = True
            return redirect(url_for("admin"))
        flash("Wrong password.", "error")
    if not session.get("admin"):
        return render_template("admin_login.html")
    custom_tools = read_json(CUSTOM_TOOLS_FILE, [])
    feedback_messages = read_json(FEEDBACK_FILE, [])
    return render_template("admin.html", custom_tools=custom_tools, feedback_messages=feedback_messages[-12:], kind_options=kind_options())


@app.route("/admin/logout")
def admin_logout():
    session.pop("admin", None)
    return redirect(url_for("home"))


@app.route("/admin/tools/new", methods=["POST"])
def add_tool():
    if not session.get("admin"):
        return redirect(url_for("admin"))
    name = request.form.get("name", "").strip()
    if not name:
        flash("Tool name is required.", "error")
        return redirect(url_for("admin"))
    custom_tools = read_json(CUSTOM_TOOLS_FILE, [])
    slug = slugify(request.form.get("slug") or name)
    custom_tools = [tool for tool in custom_tools if tool.get("slug") != slug]
    custom_tools.append({
        "slug": slug,
        "name": name,
        "category": request.form.get("category", "student"),
        "kind": request.form.get("kind", "template-generator"),
        "icon": request.form.get("icon", "NEW")[:4].upper(),
        "title": request.form.get("title") or f"Free {name} Online",
        "description": request.form.get("description") or f"Use this free {name.lower()} tool online.",
        "keywords": request.form.get("keywords") or slug.replace("-", ", "),
        "features": ["Admin-created tool page", "SEO-ready template", "Easy to edit from JSON"],
        "faqs": [["Is this tool live?", "This page is created from the admin panel and can be connected to a live module."]],
        "config": {
            "fields": [
                {"name": "topic", "label": "Topic", "type": "text", "placeholder": "Enter topic"},
                {"name": "details", "label": "Details", "type": "textarea", "placeholder": "Enter details"}
            ],
            "template": "{topic}\n\n{details}"
        }
    })
    write_json(CUSTOM_TOOLS_FILE, custom_tools)
    flash("Tool added. You can edit data/custom_tools.json for advanced changes.", "success")
    return redirect(url_for("tool_page", slug=slug))


def kind_options():
    return [
        ("template-generator", "Template Generator"),
        ("word-counter", "Word Counter"),
        ("case-converter", "Case Converter"),
        ("json-formatter", "JSON Formatter"),
        ("citation-generator", "Citation Generator"),
        ("timeline-generator", "Timeline Generator"),
        ("budget-calculator", "Budget Calculator"),
        ("image-converter", "Image Converter"),
        ("image-resizer", "Image Resizer"),
        ("image-base64", "Image to Base64"),
        ("base64-image", "Base64 to Image"),
        ("pdf-page-counter", "PDF Page Counter"),
        ("file-base64", "File to Base64"),
        ("planned", "Planned Placeholder"),
    ]


@app.route("/robots.txt")
def robots():
    body = f"User-agent: *\nAllow: /\n\nSitemap: {request.url_root.rstrip('/')}/sitemap.xml\n"
    return Response(body, mimetype="text/plain")


@app.route("/sitemap.xml")
def sitemap():
    categories, tools = catalog()
    urls = [
        (url_for("home", _external=True), "1.0"),
        *[(url_for("category_page", slug=category["slug"], _external=True), "0.7") for category in categories],
        *[(url_for("tool_page", slug=tool["slug"], _external=True), "0.9") for tool in tools],
        (url_for("blog_index", _external=True), "0.7"),
        *[(url_for("blog_detail", slug=post["slug"], _external=True), "0.7") for post in blog_posts()],
        *[(url_for("info_page", slug=slug, _external=True), "0.5") for slug in public_pages().keys()],
    ]
    xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for loc, priority in urls:
        xml.append(f"  <url><loc>{loc}</loc><priority>{priority}</priority></url>")
    xml.append("</urlset>")
    return Response("\n".join(xml), mimetype="application/xml")


if __name__ == "__main__":
    app.run(debug=True)
