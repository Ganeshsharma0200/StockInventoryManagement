# SEO Optimizer System: PinBlog AI Automator

## Document Metadata

- Product: PinBlog AI Automator
- Role: SEO optimizer, publish-readiness validator, and content quality gate
- Target content: Gemini-generated Blogger posts with Pinterest traffic assets
- Backend stack: Next.js API routes, Prisma, Supabase PostgreSQL
- Frontend stack: Next.js, React, TypeScript, Tailwind CSS, Shadcn UI, Lucide icons
- Final statuses: `Draft`, `Needs Improvement`, `Publish Ready`

## SEO Optimizer Purpose

The SEO Optimizer checks whether a generated blog post is ready for Blogger publishing and Pinterest promotion. It scores SEO quality out of 100, identifies failed checks, gives actionable improvement suggestions, and returns a final publish status.

The system should follow people-first SEO principles. It should reward useful, clear, original content and prevent low-quality automation patterns such as keyword stuffing, thin content, misleading Pinterest CTAs, duplicate headings, and generic AI filler.

## System Inputs

Required:

- `post_id`
- `seo_title`
- `meta_description`
- `focus_keyword`
- `url_slug`
- `article_html` or `article_markdown`
- `blogger_labels`
- `image_alt_text`
- `pinterest_cta` or `pinterest_pin_description`

Recommended:

- `related_keywords`
- `target_word_count`
- `niche`
- `target_audience`
- `language`
- `blogger_post_url`
- `internal_link_candidates`
- `external_link_policy`
- `existing_project_headings`
- `existing_project_slugs`

## SEO Analysis Pipeline

```text
Load post
  -> Parse article HTML/Markdown
  -> Extract title, headings, intro, body, links, images, FAQ, CTA
  -> Normalize focus keyword and related keywords
  -> Run deterministic SEO checks
  -> Run readability and repetition checks
  -> Run optional AI-assisted quality review
  -> Calculate weighted score out of 100
  -> Generate failed messages and suggestions
  -> Save seo_metadata
  -> Return JSON response
```

## Final Status Rules

`Draft`:

- Post is missing required fields.
- Score is below 60.
- Hard blocker exists.
- Content has not been reviewed yet.

`Needs Improvement`:

- Score is 60 to 79.
- No severe blocker exists.
- One or more important checks failed.

`Publish Ready`:

- Score is 80 or higher.
- No hard blockers exist.
- Required Blogger and Pinterest fields exist.
- Keyword usage is natural.
- Content has enough depth for the topic.

Hard blockers:

- Missing SEO title.
- Missing article body.
- Missing focus keyword.
- Missing H1.
- More than one H1.
- Severe keyword stuffing.
- Missing Blogger labels.
- Missing image alt text when image exists.
- No Blogger destination URL during Pinterest Pin creation.
- Content includes ad-click encouragement.
- Content is unsafe, deceptive, or policy-risky.

## SEO Score Out Of 100

| No. | Check | Weight |
| --- | --- | ---: |
| 1 | SEO title length | 7 |
| 2 | Meta description length | 7 |
| 3 | Focus keyword usage | 9 |
| 4 | URL slug quality | 5 |
| 5 | H1 usage | 6 |
| 6 | H2/H3 structure | 6 |
| 7 | Intro quality | 6 |
| 8 | Content depth | 8 |
| 9 | Word count | 5 |
| 10 | FAQ section | 5 |
| 11 | Internal links | 4 |
| 12 | External links | 3 |
| 13 | Image alt text | 4 |
| 14 | Keyword stuffing | 7 |
| 15 | Readability | 6 |
| 16 | Duplicate headings | 3 |
| 17 | Pinterest CTA | 3 |
| 18 | Blogger label quality | 3 |
| 19 | Publish readiness | 3 |
| | Total | 100 |

## Scoring Rules And Failed Messages

## 1. SEO Title Length

Weight: 7

Rules:

- 7 points: title is 45 to 65 characters and clearly describes the post.
- 5 points: title is 35 to 75 characters and still clear.
- 2 points: title exists but is too short, too long, vague, or clickbait-like.
- 0 points: title missing.

Failed messages:

- `SEO title is missing.`
- `SEO title is too short to describe the topic clearly.`
- `SEO title is too long and may be truncated in search results.`
- `SEO title is vague or misleading.`

Suggestions:

- Keep the title clear, specific, and close to 45-65 characters.
- Include the focus keyword naturally if it fits.
- Remove filler words and exaggerated claims.

## 2. Meta Description Length

Weight: 7

Rules:

- 7 points: meta description is 120 to 160 characters and summarizes the benefit.
- 5 points: 100 to 180 characters and useful.
- 2 points: exists but too short, too long, generic, or repeated from title.
- 0 points: missing.

Failed messages:

- `Meta description is missing.`
- `Meta description is too short.`
- `Meta description is too long.`
- `Meta description does not clearly explain the post value.`

Suggestions:

- Write a concise summary of what the reader will learn.
- Use the focus keyword naturally once.
- Avoid duplicate title wording.

## 3. Focus Keyword Usage

Weight: 9

Rules:

- 9 points: focus keyword appears naturally in SEO title, intro, one heading, and body.
- 7 points: appears in title, intro, and body.
- 5 points: appears in body and at least one important location.
- 2 points: appears only once or awkwardly.
- 0 points: missing or irrelevant.

Failed messages:

- `Focus keyword is missing.`
- `Focus keyword does not appear in the introduction.`
- `Focus keyword is not used in any heading.`
- `Focus keyword usage feels unnatural.`

Suggestions:

- Add the focus keyword once in the intro.
- Add it to one H2 only if natural.
- Use related phrases instead of repeating the exact keyword too often.

## 4. URL Slug Quality

Weight: 5

Rules:

- 5 points: lowercase, hyphen-separated, readable, 3 to 8 words.
- 4 points: readable but slightly long or short.
- 2 points: contains stopword clutter, dates, numbers without need, or awkward wording.
- 0 points: missing, duplicate, uppercase, spaces, special characters.

Failed messages:

- `URL slug is missing.`
- `URL slug contains invalid characters.`
- `URL slug is too long.`
- `URL slug is not readable.`
- `URL slug is already used in this project.`

Suggestions:

- Use lowercase words separated by hyphens.
- Keep the slug short and descriptive.
- Include the main topic, not every keyword.

## 5. H1 Usage

Weight: 6

Rules:

- 6 points: exactly one H1 and it matches the article topic.
- 3 points: one H1 exists but is vague or mismatched.
- 0 points: missing H1 or more than one H1.

Failed messages:

- `Article must include exactly one H1.`
- `Multiple H1 headings found.`
- `H1 does not match the topic.`

Suggestions:

- Use one H1 as the main blog title.
- Convert extra H1 headings to H2.

## 6. H2/H3 Structure

Weight: 6

Rules:

- 6 points: logical H2 sections with helpful H3 subpoints where needed.
- 4 points: H2 structure exists but needs better grouping.
- 2 points: headings are shallow, repetitive, or poorly ordered.
- 0 points: no meaningful heading structure.

Failed messages:

- `Article needs clearer H2 sections.`
- `H3 headings are used without a parent H2.`
- `Heading structure is too shallow for the topic.`

Suggestions:

- Add H2 headings for major sections.
- Use H3 headings only for subtopics.
- Keep headings descriptive and reader-focused.

## 7. Intro Quality

Weight: 6

Rules:

- 6 points: intro explains the reader problem, topic promise, and what the post covers.
- 4 points: intro is clear but generic.
- 2 points: intro is too short, repetitive, or keyword-heavy.
- 0 points: missing intro.

Failed messages:

- `Introduction is missing.`
- `Introduction does not explain why the post is useful.`
- `Introduction feels generic or keyword-stuffed.`

Suggestions:

- Start with the reader's problem.
- Explain what the post will help them do.
- Mention the focus keyword naturally once.

## 8. Content Depth

Weight: 8

Rules:

- 8 points: content fully answers the topic with examples, steps, details, and useful context.
- 6 points: content is useful but could use more examples or specifics.
- 3 points: content is thin or generic.
- 0 points: content does not satisfy the topic.

Failed messages:

- `Content is too thin for the topic.`
- `Article needs more practical examples.`
- `Article does not fully answer the search intent.`

Suggestions:

- Add examples, steps, pros/cons, mistakes to avoid, or checklists.
- Expand sections that only contain generic advice.
- Answer the main reader questions directly.

## 9. Word Count

Weight: 5

Rules:

- 5 points: word count is within target range.
- 4 points: slightly below or above target but still useful.
- 2 points: too short for topic depth.
- 0 points: extremely short or empty.

Recommended ranges:

- Short post: 700 to 1,000 words.
- Medium post: 1,000 to 1,700 words.
- Long post: 1,700 to 2,500 words.

Failed messages:

- `Article word count is below the selected target.`
- `Article is much longer than requested and may need trimming.`

Suggestions:

- Expand useful sections, not filler.
- Trim repeated ideas and long introductions.

## 10. FAQ Section

Weight: 5

Rules:

- 5 points: 4 to 6 useful FAQs with direct answers.
- 3 points: FAQ exists but has weak or repetitive questions.
- 1 point: fewer than 3 FAQs.
- 0 points: missing FAQ section.

Failed messages:

- `FAQ section is missing.`
- `FAQ section has too few questions.`
- `FAQ answers are repetitive or too vague.`

Suggestions:

- Add questions a beginner would actually ask.
- Keep answers concise and specific.
- Avoid repeating article headings as FAQ questions.

## 11. Internal Links

Weight: 4

Rules:

- 4 points: includes 1 to 3 relevant internal links.
- 2 points: internal links exist but are weak or generic.
- 0 points: no internal links when candidates exist.

Failed messages:

- `No internal links found.`
- `Internal link anchor text is too generic.`

Suggestions:

- Link to related posts using descriptive anchor text.
- Add internal links only when relevant.
- Do not force unrelated links.

## 12. External Links

Weight: 3

Rules:

- 3 points: includes relevant external source links when claims need support.
- 2 points: external links exist but need better context.
- 1 point: no external links, but article has no factual claims requiring sources.
- 0 points: unsupported factual claims or low-quality external links.

Failed messages:

- `Article includes factual claims without supporting links.`
- `External links are not relevant or trustworthy.`

Suggestions:

- Link to trustworthy sources for factual claims.
- Remove unsupported claims if no source is available.
- Avoid linking to spammy or unrelated pages.

## 13. Image Alt Text

Weight: 4

Rules:

- 4 points: alt text describes the image accurately and naturally.
- 2 points: alt text exists but is generic or keyword-heavy.
- 0 points: missing alt text when image exists.

Failed messages:

- `Image alt text is missing.`
- `Image alt text is too generic.`
- `Image alt text appears keyword-stuffed.`

Suggestions:

- Describe what is visible in the image.
- Keep alt text useful for accessibility and image understanding.
- Avoid repeating keywords unnaturally.

## 14. Keyword Stuffing

Weight: 7

Rules:

- 7 points: keyword use is natural.
- 5 points: mild repetition but readable.
- 2 points: noticeable overuse.
- 0 points: severe stuffing or unnatural phrasing.

Detection signals:

- Exact focus keyword density above configured threshold.
- Same phrase repeated in most headings.
- Related keywords repeated in unnatural clusters.
- Sentences written for keyword placement rather than meaning.

Failed messages:

- `Focus keyword appears too often.`
- `Headings repeat the same keyword unnaturally.`
- `Article appears optimized for search engines instead of readers.`

Suggestions:

- Replace repeated exact-match keywords with natural variations.
- Rewrite headings for clarity.
- Remove repetitive sentences.

## 15. Readability

Weight: 6

Rules:

- 6 points: easy to scan, short paragraphs, clear sentences, audience-appropriate language.
- 4 points: readable but some dense sections.
- 2 points: hard to scan or too complex for audience.
- 0 points: confusing, rambling, or poorly structured.

Failed messages:

- `Article is hard to scan.`
- `Some paragraphs are too long.`
- `Sentences are too complex for the target audience.`

Suggestions:

- Break long paragraphs.
- Use simpler wording.
- Add bullets or numbered steps where helpful.

## 16. Duplicate Headings

Weight: 3

Rules:

- 3 points: no duplicate headings.
- 1 point: one minor duplicate.
- 0 points: repeated headings across multiple sections.

Failed messages:

- `Duplicate headings found.`
- `Several headings are too similar.`

Suggestions:

- Rename repeated headings.
- Merge duplicate sections.
- Make each heading describe a unique idea.

## 17. Pinterest CTA

Weight: 3

Rules:

- 3 points: clear CTA to save, read, or visit the full post.
- 2 points: CTA exists but is generic.
- 0 points: missing, misleading, or ad-click-oriented CTA.

Failed messages:

- `Pinterest CTA is missing.`
- `Pinterest CTA is too generic.`
- `Pinterest CTA must not encourage ad clicks.`

Suggestions:

- Add a natural CTA such as saving the Pin or reading the full guide.
- Keep the CTA truthful and aligned with the blog post.

## 18. Blogger Label Quality

Weight: 3

Rules:

- 3 points: 2 to 5 relevant Blogger labels.
- 2 points: labels exist but need cleanup.
- 0 points: missing labels or labels are irrelevant/spammy.

Failed messages:

- `Blogger labels are missing.`
- `Too many Blogger labels.`
- `Some Blogger labels are not relevant.`

Suggestions:

- Use 2 to 5 concise labels.
- Include niche and topic labels.
- Remove duplicate or overly broad labels.

## 19. Publish Readiness

Weight: 3

Rules:

- 3 points: no blockers, score threshold met, required publish fields exist.
- 1 point: minor warnings remain.
- 0 points: publish blockers exist.

Failed messages:

- `Post is not ready to publish.`
- `Required publishing fields are missing.`
- `Manual review is required before publishing.`

Suggestions:

- Fix all hard blockers first.
- Re-run SEO optimizer after edits.
- Publish only after final status is `Publish Ready`.

## Improvement Suggestion Generator

For each failed check, generate:

- `field`: affected field.
- `priority`: `high`, `medium`, or `low`.
- `message`: what failed.
- `suggestion`: what to change.
- `example`: optional improved example.
- `auto_fixable`: boolean.

Priority rules:

- High: hard blockers, missing title, missing article, missing H1, keyword stuffing, unsafe content.
- Medium: metadata length, weak intro, content depth, missing FAQ, no alt text.
- Low: minor label cleanup, mild slug length, missing optional external link.

## Database Fields

Use existing `seo_metadata` table as the primary storage location.

Recommended fields:

```sql
seo_metadata.id uuid primary key
seo_metadata.user_id uuid not null
seo_metadata.post_id uuid not null unique
seo_metadata.seo_title text not null
seo_metadata.meta_description text not null
seo_metadata.canonical_url text
seo_metadata.focus_keyword text
seo_metadata.keyword_density numeric(5,2)
seo_metadata.seo_score integer not null
seo_metadata.readability_score integer
seo_metadata.word_count integer not null
seo_metadata.heading_summary jsonb not null
seo_metadata.passed_checks jsonb not null
seo_metadata.failed_checks jsonb not null
seo_metadata.suggestions jsonb not null
seo_metadata.status seo_status not null
seo_metadata.created_at timestamptz not null
seo_metadata.updated_at timestamptz not null
```

Recommended `heading_summary` JSON:

```json
{
  "h1Count": 1,
  "h2Count": 6,
  "h3Count": 4,
  "duplicateHeadings": [],
  "outlineDepth": "good",
  "headings": [
    {
      "level": "H1",
      "text": "10 Budget-Friendly Small Apartment Decor Ideas"
    }
  ]
}
```

Recommended `passed_checks` JSON item:

```json
{
  "id": "seo_title_length",
  "label": "SEO title length",
  "pointsEarned": 7,
  "pointsPossible": 7,
  "message": "SEO title length is within the recommended range."
}
```

Recommended `failed_checks` JSON item:

```json
{
  "id": "meta_description_length",
  "label": "Meta description length",
  "pointsEarned": 2,
  "pointsPossible": 7,
  "message": "Meta description is too short.",
  "severity": "medium"
}
```

Recommended `suggestions` JSON item:

```json
{
  "id": "improve_meta_description",
  "field": "meta_description",
  "priority": "medium",
  "suggestion": "Expand the meta description to summarize what the reader will learn.",
  "example": "Discover beginner-friendly small apartment decor ideas that make your space feel stylish, organized, and comfortable on a budget.",
  "autoFixable": true
}
```

Related tables:

- `posts`: source article, title, slug, Blogger labels, publish status.
- `blog_images`: image URLs and alt text.
- `pinterest_pins`: Pinterest CTA, title, description, and destination URL.
- `ads_readiness_checklist`: policy and ad-safety status.
- `ai_generation_logs`: optional AI-assisted analysis log.
- `error_logs`: failed optimizer run logs.

Optional future table:

```sql
create table public.seo_check_runs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  post_id uuid not null references public.posts(id) on delete cascade,
  seo_metadata_id uuid references public.seo_metadata(id) on delete set null,
  score integer not null check (score between 0 and 100),
  final_status text not null,
  checks jsonb not null,
  suggestions jsonb not null,
  analyzer_version text not null,
  created_at timestamptz not null default now()
);
```

## API Endpoint

## Analyze SEO

- Endpoint: `/api/seo/analyze`
- Method: `POST`
- Authentication: user
- Tables used:
  - `posts`
  - `seo_metadata`
  - `blog_images`
  - `pinterest_pins`
  - `ads_readiness_checklist`
  - `ai_generation_logs`
  - `error_logs`

Request body:

```json
{
  "postId": "post_001",
  "targetWordCount": 1400,
  "minPublishScore": 80,
  "runAiQualityReview": true,
  "saveResult": true
}
```

Validation rules:

- `postId` is required.
- Post must belong to current user.
- `targetWordCount` must be 300 to 5000.
- `minPublishScore` must be 0 to 100.
- Article body must exist.
- If `runAiQualityReview = true`, Gemini account must be connected.

Success response:

```json
{
  "ok": true,
  "data": {
    "postId": "post_001",
    "seoMetadataId": "seo_001",
    "score": 84,
    "finalStatus": "Publish Ready",
    "passedCount": 16,
    "failedCount": 3,
    "hardBlockers": [],
    "checks": [],
    "suggestions": []
  }
}
```

Error response:

```json
{
  "ok": false,
  "error": {
    "code": "SEO_ANALYSIS_FAILED",
    "message": "Unable to analyze SEO for this post.",
    "retryable": true,
    "correlationId": "req_seo_001"
  }
}
```

Example request:

```json
{
  "postId": "post_001",
  "targetWordCount": 1400,
  "minPublishScore": 80,
  "runAiQualityReview": false,
  "saveResult": true
}
```

## Optional Auto-Fix Endpoint

- Endpoint: `/api/seo/autofix`
- Method: `POST`
- Authentication: user

Request body:

```json
{
  "postId": "post_001",
  "fixes": ["meta_description_length", "intro_quality", "blogger_label_quality"]
}
```

Rules:

- Only fix low-risk fields automatically.
- Do not auto-publish after auto-fix.
- Save a new SEO analysis result after changes.

## JSON Response Format

Complete SEO analysis response:

```json
{
  "ok": true,
  "data": {
    "postId": "post_001",
    "seoMetadataId": "seo_001",
    "score": 84,
    "finalStatus": "Publish Ready",
    "scoreBreakdown": {
      "seoTitleLength": 7,
      "metaDescriptionLength": 5,
      "focusKeywordUsage": 9,
      "urlSlugQuality": 5,
      "h1Usage": 6,
      "h2H3Structure": 6,
      "introQuality": 4,
      "contentDepth": 8,
      "wordCount": 5,
      "faqSection": 5,
      "internalLinks": 2,
      "externalLinks": 1,
      "imageAltText": 4,
      "keywordStuffing": 7,
      "readability": 6,
      "duplicateHeadings": 3,
      "pinterestCta": 3,
      "bloggerLabelQuality": 3,
      "publishReadiness": 3
    },
    "checks": [
      {
        "id": "seo_title_length",
        "label": "SEO title length",
        "status": "passed",
        "severity": "low",
        "pointsEarned": 7,
        "pointsPossible": 7,
        "message": "SEO title length is within the recommended range.",
        "suggestion": null
      },
      {
        "id": "internal_links",
        "label": "Internal links",
        "status": "failed",
        "severity": "low",
        "pointsEarned": 2,
        "pointsPossible": 4,
        "message": "No strong internal links found.",
        "suggestion": "Add one relevant internal link using descriptive anchor text."
      }
    ],
    "hardBlockers": [],
    "suggestions": [
      {
        "id": "add_internal_link",
        "field": "article_html",
        "priority": "low",
        "suggestion": "Add one internal link to a related post if available.",
        "example": "See our guide to small apartment storage ideas.",
        "autoFixable": false
      }
    ],
    "metrics": {
      "titleLength": 52,
      "metaDescriptionLength": 142,
      "wordCount": 1378,
      "h1Count": 1,
      "h2Count": 6,
      "h3Count": 4,
      "internalLinkCount": 0,
      "externalLinkCount": 0,
      "imageAltTextCount": 1,
      "focusKeywordCount": 6,
      "focusKeywordDensity": 0.44,
      "duplicateHeadingCount": 0,
      "readabilityScore": 82
    },
    "publishGate": {
      "minPublishScore": 80,
      "canAutoPublish": true,
      "requiresHumanReview": false,
      "reason": "Score is above threshold and no hard blockers were found."
    },
    "analyzerVersion": "seo-optimizer-v1"
  }
}
```

## Frontend Checklist UI

Route:

- `/projects/[projectId]/seo/[postId]`

Layout:

- Top summary: score, final status, publish gate, last analyzed time.
- Left column: checklist grouped by category.
- Right column: suggestions, metadata preview, publish button state.
- Bottom actions: re-run analysis, apply auto-fixes, back to editor, approve publish.

Components:

- `SeoScoreCard`
- `PublishStatusBadge`
- `SeoChecklistGroup`
- `SeoCheckRow`
- `SuggestionPanel`
- `MetadataPreview`
- `HeadingStructurePreview`
- `ReadabilityCard`
- `PublishGateAlert`
- `AutoFixDialog`

Checklist groups:

- Metadata: title, description, slug, focus keyword.
- Structure: H1, H2/H3, duplicate headings, FAQ.
- Content quality: intro, depth, word count, readability.
- Links and media: internal links, external links, image alt text.
- Distribution: Pinterest CTA, Blogger labels.
- Publish gate: hard blockers and final status.

UI states:

- Loading: skeleton score card and checklist rows.
- Empty: "Run SEO analysis to check this draft."
- Error: alert with retry button.
- Passed: green status badge.
- Warning: amber status badge.
- Failed: red status badge with suggestion.

Primary buttons:

- `Run SEO analysis`
- `Apply auto-fix`
- `Back to editor`
- `Approve publish`
- `Publish to Blogger`

Button rules:

- Disable `Publish to Blogger` when hard blockers exist.
- Show `Approve publish` when status is `Needs Improvement` but user can manually override.
- Show `Apply auto-fix` only for auto-fixable suggestions.

Mobile behavior:

- Score card stays at top.
- Checklist rows become accordion sections.
- Suggestions panel moves below checklist.
- Publish action becomes sticky bottom button.

## Backend Implementation Notes

Recommended modules:

```text
lib/services/seo-optimizer.service.ts
lib/services/readability.service.ts
lib/services/keyword-density.service.ts
lib/services/html-parser.service.ts
lib/validation/seo.schema.ts
app/api/seo/analyze/route.ts
app/api/seo/autofix/route.ts
```

Core TypeScript shape:

```ts
type SeoFinalStatus = "Draft" | "Needs Improvement" | "Publish Ready";

type SeoCheck = {
  id: string;
  label: string;
  status: "passed" | "warning" | "failed";
  severity: "low" | "medium" | "high";
  pointsEarned: number;
  pointsPossible: number;
  message: string;
  suggestion?: string | null;
};

type SeoAnalysisResult = {
  score: number;
  finalStatus: SeoFinalStatus;
  checks: SeoCheck[];
  hardBlockers: string[];
  suggestions: SeoSuggestion[];
  metrics: SeoMetrics;
};
```

Analyzer pseudo-code:

```ts
export async function analyzeSeo(input: AnalyzeSeoInput): Promise<SeoAnalysisResult> {
  const post = await loadPostForUser(input.postId, input.userId);
  const parsed = parseArticle(post.articleHtml || post.articleMarkdown);

  const checks = [
    checkSeoTitle(post, parsed),
    checkMetaDescription(post),
    checkFocusKeyword(post, parsed),
    checkSlug(post),
    checkH1(parsed),
    checkHeadingStructure(parsed),
    checkIntro(parsed),
    checkContentDepth(parsed),
    checkWordCount(parsed, input.targetWordCount),
    checkFaq(parsed),
    checkInternalLinks(parsed),
    checkExternalLinks(parsed),
    checkImageAltText(post),
    checkKeywordStuffing(post, parsed),
    checkReadability(parsed),
    checkDuplicateHeadings(parsed),
    checkPinterestCta(post),
    checkBloggerLabels(post),
    checkPublishReadiness(post)
  ];

  const score = checks.reduce((sum, check) => sum + check.pointsEarned, 0);
  const hardBlockers = collectHardBlockers(checks, post);
  const finalStatus = getFinalStatus(score, hardBlockers);

  return {
    score,
    finalStatus,
    checks,
    hardBlockers,
    suggestions: buildSuggestions(checks),
    metrics: buildMetrics(parsed, post)
  };
}
```

## Gemini-Assisted SEO Audit Prompt

Use this only as a secondary review after deterministic checks:

```text
You are an expert SEO auditor for Blogger posts.

Analyze the following blog post for helpfulness, readability, search intent satisfaction, keyword naturalness, Pinterest CTA quality, and publish readiness.

Rules:
- Return JSON only.
- Do not claim guaranteed rankings or traffic.
- Do not reward keyword stuffing.
- Prioritize helpful, people-first content.
- Flag unsupported claims, thin content, misleading Pinterest CTAs, duplicate headings, and ad-click language.

Input:
- SEO title: {{seo_title}}
- Meta description: {{meta_description}}
- Focus keyword: {{focus_keyword}}
- URL slug: {{url_slug}}
- Blogger labels: {{blogger_labels}}
- Pinterest CTA: {{pinterest_cta}}
- Article content: {{article_content}}

Return JSON:
{
  "quality_score": 0,
  "readability_score": 0,
  "search_intent_score": 0,
  "keyword_naturalness_score": 0,
  "pinterest_cta_score": 0,
  "publish_readiness_notes": ["string"],
  "failed_checks": ["string"],
  "improvement_suggestions": ["string"],
  "requires_human_review": false
}
```

## References

- Google Search Central, SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Google Search Central, helpful people-first content: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Google Search Central, image SEO best practices: https://developers.google.com/search/docs/appearance/google-images
- Google Search Central, URL structure best practices: https://developers.google.com/search/docs/crawling-indexing/url-structure
