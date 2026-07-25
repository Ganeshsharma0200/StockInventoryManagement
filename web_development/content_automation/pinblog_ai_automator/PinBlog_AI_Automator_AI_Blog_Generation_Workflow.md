# AI Blog Generation Workflow: PinBlog AI Automator

## Document Metadata

- Product: PinBlog AI Automator
- Role: AI content workflow engineer and SEO blog strategist
- AI provider: Gemini API
- Output target: Blogger post + Pinterest Pin
- Scheduler target: daily automation at user-configured schedule, default 9:00 AM IST
- Primary goal: generate useful, original, SEO-ready blog content and Pinterest traffic assets without publishing low-quality, misleading, duplicated, or ad-policy-risky content

## Current Guidance Assumptions

- Google Search guidance prioritizes helpful, reliable, people-first content over search-engine-first content.
- SEO checks should improve clarity and discoverability, not force keyword stuffing.
- Gemini API should be called with structured output where possible, using `response_mime_type: "application/json"` and a response schema supported by the Gemini API.
- All AI outputs must be validated server-side before saving, publishing, or creating Pins.

## User Inputs

Required inputs:

- `niche`
- `topic`
- `target_audience`
- `language`
- `tone`
- `word_count`
- `blogger_labels`
- `pinterest_board`
- `schedule_time`

Recommended additional context:

- `project_id`
- `automation_order_id`
- `existing_post_titles`
- `existing_slugs`
- `blocked_topics`
- `brand_voice_notes`
- `site_url`
- `internal_links`
- `ads_readiness_required`
- `min_publish_ready_score`

## AI Outputs

The workflow must generate:

1. Blog topic
2. SEO title
3. Focus keyword
4. Related keywords
5. URL slug
6. Meta description
7. Blog outline
8. Full blog article
9. FAQ section
10. Conclusion
11. Blogger labels
12. Image alt text
13. Blog image prompt
14. Pinterest Pin title
15. Pinterest Pin description
16. Pinterest text overlay
17. Pinterest image prompt

## Step-By-Step Workflow

## 1. Input Normalization

Purpose:

- Convert user settings into clean, safe, predictable prompt variables.

Actions:

- Trim whitespace.
- Normalize language and tone.
- Clamp `word_count` to product-supported range.
- Convert Blogger labels to a unique list.
- Validate schedule time and timezone.
- Load project history: previous titles, slugs, focus keywords, and published topics.
- Load blocked topics and policy-risk categories.

Database reads:

- `projects`
- `automation_orders`
- `posts`
- `user_settings`
- `ads_readiness_checklist`

Validation:

- `niche` must not be empty.
- `target_audience` must not be empty.
- `word_count` must be within allowed range, recommended MVP range: 800 to 2500.
- `schedule_time` must be valid time.
- `pinterest_board` must exist before Pin creation, but not before draft generation.

Output:

```json
{
  "normalizedInput": {
    "niche": "Home decor",
    "topic": "Small apartment decor ideas",
    "targetAudience": "Beginners decorating small apartments",
    "language": "English",
    "tone": "Helpful",
    "wordCount": 1400,
    "bloggerLabels": ["Home Decor", "Small Spaces"],
    "pinterestBoard": "Home Decor Ideas",
    "scheduleTime": "09:00:00",
    "timezone": "Asia/Kolkata"
  }
}
```

## 2. Topic Generation Or Topic Refinement

Purpose:

- If user supplied a topic, refine it into a useful blog angle.
- If topic is missing or generic, generate a topic based on niche, audience, and previous posts.

Gemini task:

- Generate one selected topic plus alternatives.
- Identify search intent, focus keyword, reader problem, and originality angle.

Quality gate:

- Topic must be specific.
- Topic must match niche and audience.
- Topic must not duplicate recent posts.
- Topic must avoid unrealistic claims.

Database writes:

- `ai_generation_logs`

## 3. SEO Content Brief

Purpose:

- Create a structured brief before article writing.

Gemini task:

- Generate SEO title candidates.
- Generate focus keyword and related keywords.
- Generate URL slug.
- Generate meta description.
- Generate audience pain points.
- Generate outline.

Quality gate:

- Title should be clear and not clickbait.
- Slug must be lowercase and URL-safe.
- Meta description should be concise and useful.
- Outline should match search intent.

Database writes:

- `seo_metadata`
- `ai_generation_logs`

## 4. Blog Outline Generation

Purpose:

- Create article structure that can be validated before long-form writing.

Gemini task:

- Generate H1, H2/H3 structure, section goals, key points, examples, and CTA placement.

Quality gate:

- Exactly one H1.
- Minimum 4 H2 sections for medium/long posts.
- No duplicate headings.
- FAQ and conclusion planned.

## 5. Full Blog Article Generation

Purpose:

- Generate the complete article in Blogger-ready structure.

Gemini task:

- Use the approved outline.
- Write article in requested language and tone.
- Include intro, body, examples, FAQ placeholder/section, conclusion, and Pinterest-ready CTA.
- Produce both `article_markdown` and `article_html` if feasible.

Quality gate:

- Word count within +/- 15% of requested value.
- Content must be useful and readable.
- No fake citations, fake statistics, or fake personal experience.
- No instruction to click ads.
- No keyword stuffing.
- No unsafe claims.

Database writes:

- `posts`
- `ai_generation_logs`

## 6. FAQ Generation

Purpose:

- Add helpful Q&A content that supports reader intent.

Gemini task:

- Generate 4 to 6 FAQs.
- Each answer should be concise, direct, and non-repetitive.

Quality gate:

- FAQs must not repeat section headings exactly.
- Answers must not introduce unsupported claims.
- FAQ content must match article topic.

Database writes:

- `posts.raw_ai_output`
- `seo_metadata`

## 7. SEO Metadata Generation

Purpose:

- Produce final SEO title, meta description, slug, keywords, labels, and score inputs.

Gemini task:

- Generate final SEO fields based on the completed article.
- Compare metadata against content.
- Recommend improvements.

Quality gate:

- SEO title length target: 45 to 65 characters.
- Meta description target: 120 to 160 characters.
- Slug target: 3 to 8 words.
- Focus keyword appears naturally in title, intro, and at least one heading.
- Related keywords used naturally.

Database writes:

- `seo_metadata`

## 8. Image Prompt Generation

Purpose:

- Generate image prompts for blog image and Pinterest vertical image.

Gemini task:

- Generate blog image prompt.
- Generate Pinterest image prompt.
- Generate alt text.
- Generate text overlay guidance for Pin image.

Quality gate:

- Prompt must match topic.
- No copyrighted character/brand requests.
- No misleading before/after claims.
- Pinterest image prompt should support vertical 1000x1500 layout.
- Alt text should describe the image, not stuff keywords.

Database writes:

- `blog_images`

## 9. Pinterest Pin Content Generation

Purpose:

- Generate Pinterest traffic assets tied to the Blogger post URL.

Gemini task:

- Generate Pin title, description, hashtags, text overlay, and board fit.

Quality gate:

- Pin title must be clear and not misleading.
- Pin description must not be spammy.
- Destination URL must be the Blogger post URL after publishing.
- Hashtags limited to useful, relevant tags.

Database writes:

- `pinterest_pins`

## 10. Publish-Ready Evaluation

Purpose:

- Score the generated package before Blogger publishing and Pinterest creation.

Checks:

- Schema validity.
- Required fields present.
- SEO quality.
- Readability.
- Originality.
- Content policy.
- Blogger readiness.
- Pinterest readiness.
- Ads readiness.

Output:

- `publish_ready_score`
- `final_status`: `draft`, `needs_review`, `publish_ready`, `blocked`
- `blocking_reasons`
- `improvement_suggestions`

## 11. Human Review Option

Purpose:

- Allow user review before publishing, especially when auto-publish is disabled or score is below threshold.

Review modes:

- `auto_publish`: publish if score passes and no blockers.
- `review_required`: save as draft and notify user.
- `manual_only`: never publish without user action.

Reviewer can:

- Edit title.
- Edit slug.
- Edit article.
- Edit labels.
- Edit image prompt.
- Regenerate sections.
- Approve publish.
- Reject draft.

## Prompt Chain

Recommended chain:

```text
Input normalization
  -> Topic generation/refinement
  -> SEO content brief
  -> Blog outline
  -> Full blog post
  -> FAQ
  -> SEO metadata
  -> Image prompts
  -> Pinterest Pin content
  -> Quality scoring
  -> Human review or publish
```

Prompt execution rules:

- Use low temperature for metadata and JSON tasks: `0.2` to `0.4`.
- Use moderate temperature for writing: `0.5` to `0.7`.
- Use structured output where possible.
- Set `response_mime_type` to `application/json`.
- Validate every response with Zod.
- If JSON parsing fails, run one repair prompt.
- If quality fails, run one targeted improvement prompt.
- If severe policy/ad-safety fails, stop and require human review.

## Quality Checks

## Required Field Checks

Fail if missing:

- `topic`
- `seo_title`
- `focus_keyword`
- `url_slug`
- `meta_description`
- `outline`
- `article_html`
- `faq`
- `conclusion`
- `blogger_labels`
- `image_alt_text`
- `blog_image_prompt`
- `pinterest_pin_title`
- `pinterest_pin_description`
- `pinterest_text_overlay`
- `pinterest_image_prompt`

## Content Quality Checks

Score from 0 to 100:

- Clear topic and intent: 10 points
- Audience fit: 10 points
- Useful outline: 10 points
- Helpful article depth: 15 points
- Readability: 10 points
- Examples and practical value: 10 points
- FAQ usefulness: 5 points
- Conclusion and CTA quality: 5 points
- Originality and non-duplication: 10 points
- Policy and ads safety: 15 points

Blockers:

- Harmful or prohibited content.
- Fake claims or fake source references.
- Instructions to click ads.
- Misleading Pinterest content.
- Empty or thin article.
- Duplicate content from prior posts.
- Missing Blogger destination URL for Pin creation.

## SEO Checks

Score from 0 to 100:

- SEO title present and clear: 10
- Title length target met: 5
- Meta description present: 10
- Meta description length target met: 5
- Focus keyword selected: 10
- Focus keyword appears naturally in title: 5
- Focus keyword appears naturally in intro: 5
- Focus keyword appears in at least one heading: 5
- Related keywords included naturally: 5
- One H1 only: 5
- Logical H2/H3 structure: 10
- URL slug short and readable: 5
- FAQ section present: 5
- Image alt text useful: 5
- No keyword stuffing: 10

Status thresholds:

- `90-100`: publish_ready
- `75-89`: publish_ready with minor suggestions
- `60-74`: needs_review
- `0-59`: blocked from auto-publish

## Originality Improvement Method

## Pre-Generation Originality

Before generating:

- Retrieve last 50 project post titles.
- Retrieve existing slugs and focus keywords.
- Build a topic exclusion list.
- Ask Gemini to choose a distinct angle.
- Reject topic if it overlaps too closely with recent posts.

Similarity checks:

- Compare new title against existing titles.
- Compare slug against existing slugs.
- Compare focus keyword against recent focus keywords.
- Optional PostgreSQL support: use `pg_trgm` similarity in future.

## During Generation

Require Gemini to:

- Use a specific audience problem.
- Include practical examples.
- Avoid generic filler.
- Avoid copied phrasing from common templates.
- Avoid unsupported statistics.
- Avoid fake personal experience.

## Post-Generation Improvement

Run these checks:

- N-gram repetition check.
- Heading duplication check.
- Generic phrase density check.
- Similarity against existing project posts.
- Claim verification flagging.

If content is too generic:

- Regenerate only weak sections.
- Add niche-specific examples.
- Add decision criteria, checklists, mistakes to avoid, or step-by-step guidance.
- Add original framing such as "for renters", "for beginners", "under a budget", or "for small spaces" if it matches the input.

## Human Review Option

Human review is required when:

- Publish-ready score is below user threshold.
- SEO score is below threshold.
- Ads readiness is incomplete and `ads_check_required = true`.
- Content includes sensitive topics.
- Gemini output includes uncertain claims.
- Blogger/Pinterest integration is not connected.
- User has disabled auto-publish.

Human review UI should show:

- Overall score.
- SEO score.
- Originality warning.
- Ads readiness warning.
- Missing fields.
- Suggested fixes.
- Buttons: `Approve`, `Edit`, `Regenerate section`, `Save draft`, `Reject`.

## Publish-Ready Score

Recommended formula:

```text
publish_ready_score =
  content_quality_score * 0.35
  + seo_score * 0.30
  + originality_score * 0.15
  + pinterest_readiness_score * 0.10
  + ads_safety_score * 0.10
```

Scoring:

- `90-100`: publish ready
- `80-89`: publish ready, minor warnings
- `70-79`: needs human review
- `0-69`: blocked from auto-publish

Hard blockers override score:

- Missing article.
- Missing Blogger labels.
- Missing destination URL during Pinterest step.
- Unsafe or prohibited content.
- Direct instruction to click ads.
- Duplicate post.
- Invalid image URL.
- Invalid Pinterest board.

## JSON Output Format

Final workflow output:

```json
{
  "workflow_version": "1.0",
  "input": {
    "niche": "Home decor",
    "topic": "Small apartment decor ideas",
    "target_audience": "Beginners decorating small apartments",
    "language": "English",
    "tone": "Helpful",
    "word_count": 1400,
    "blogger_labels": ["Home Decor", "Small Spaces"],
    "pinterest_board": {
      "id": "987654321",
      "name": "Home Decor Ideas"
    },
    "schedule_time": "09:00:00",
    "timezone": "Asia/Kolkata"
  },
  "topic_package": {
    "selected_topic": "10 Budget-Friendly Small Apartment Decor Ideas",
    "search_intent": "informational",
    "audience_problem": "The reader wants simple decor ideas that fit a small space and limited budget.",
    "originality_angle": "Focus on beginner-friendly changes that do not require renovation."
  },
  "seo_metadata": {
    "seo_title": "10 Budget-Friendly Small Apartment Decor Ideas",
    "focus_keyword": "small apartment decor ideas",
    "related_keywords": ["budget apartment decor", "small space decorating", "renter-friendly decor"],
    "url_slug": "budget-friendly-small-apartment-decor-ideas",
    "meta_description": "Discover beginner-friendly small apartment decor ideas that make a small space feel stylish, organized, and comfortable on a budget.",
    "seo_score": 86,
    "seo_status": "publish_ready"
  },
  "blog_content": {
    "h1": "10 Budget-Friendly Small Apartment Decor Ideas",
    "outline": [
      {
        "heading": "Start With One Clear Decor Goal",
        "level": "H2",
        "summary": "Help readers avoid buying random decor."
      }
    ],
    "article_markdown": "# 10 Budget-Friendly Small Apartment Decor Ideas\n\n...",
    "article_html": "<h1>10 Budget-Friendly Small Apartment Decor Ideas</h1><p>...</p>",
    "faq": [
      {
        "question": "How can I decorate a small apartment on a low budget?",
        "answer": "Start with..."
      }
    ],
    "conclusion": "Small apartment decorating works best when...",
    "blogger_labels": ["Home Decor", "Small Spaces", "Apartment Living"]
  },
  "image_assets": {
    "image_alt_text": "A bright small apartment living room with simple budget-friendly decor.",
    "blog_image_prompt": "Create a clean editorial blog image...",
    "pinterest_image_prompt": "Create a vertical 1000x1500 Pinterest image..."
  },
  "pinterest_assets": {
    "pinterest_pin_title": "10 Small Apartment Decor Ideas on a Budget",
    "pinterest_pin_description": "Save these simple small apartment decor ideas for a stylish, beginner-friendly room refresh.",
    "pinterest_text_overlay": "Small Apartment Decor Ideas",
    "pinterest_board": "Home Decor Ideas"
  },
  "quality_report": {
    "content_quality_score": 88,
    "seo_score": 86,
    "originality_score": 84,
    "pinterest_readiness_score": 90,
    "ads_safety_score": 95,
    "publish_ready_score": 88,
    "final_status": "publish_ready",
    "blocking_reasons": [],
    "warnings": ["Add one internal link if available."],
    "improvement_suggestions": ["Add a link to a related storage ideas post."]
  }
}
```

## Exact Gemini Prompts

## Global System Instruction

Use this system instruction for every content-generation request:

```text
You are an expert SEO blog strategist, Blogger editor, and Pinterest content planner for PinBlog AI Automator.

Create helpful, reliable, people-first content for the specified audience. SEO should improve clarity and discoverability, not manipulate rankings.

Rules:
- Return valid JSON only. Do not wrap JSON in markdown fences.
- Do not include fake statistics, fake citations, fake expert quotes, or fake personal experience.
- Do not copy or closely imitate existing content.
- Do not use keyword stuffing.
- Do not make misleading Pinterest claims.
- Do not tell readers to click ads or interact with ads.
- Avoid prohibited, unsafe, hateful, adult, illegal, or deceptive content.
- If a required field cannot be generated safely, return a clear blocker in the JSON.
- Match the requested language and tone.
```

## Prompt 1: Topic Generation

```text
Task: Generate or refine one SEO-friendly blog topic for a Blogger post and Pinterest traffic workflow.

Input:
- Niche: {{niche}}
- User topic: {{topic}}
- Target audience: {{target_audience}}
- Language: {{language}}
- Tone: {{tone}}
- Desired word count: {{word_count}}
- Blogger labels: {{blogger_labels}}
- Pinterest board: {{pinterest_board}}
- Schedule time: {{schedule_time}}
- Existing post titles to avoid: {{existing_post_titles}}
- Existing slugs to avoid: {{existing_slugs}}
- Blocked topics: {{blocked_topics}}

Instructions:
1. If the user topic is specific and useful, refine it.
2. If the user topic is broad, make it more specific for the target audience.
3. Avoid topics that duplicate existing titles or slugs.
4. Choose a people-first angle that solves a real reader problem.
5. Avoid clickbait, fake claims, and overly generic topics.

Return JSON only with this exact shape:
{
  "selected_topic": "string",
  "topic_variants": ["string", "string", "string"],
  "focus_keyword": "string",
  "related_keywords": ["string"],
  "search_intent": "informational | commercial | navigational | transactional",
  "audience_problem": "string",
  "originality_angle": "string",
  "why_this_topic_fits": "string",
  "duplicate_risk": "low | medium | high",
  "blocked": false,
  "blocking_reason": null
}
```

## Prompt 2: Blog Outline

```text
Task: Create a complete SEO blog outline for a Blogger article.

Input:
- Niche: {{niche}}
- Topic: {{selected_topic}}
- Focus keyword: {{focus_keyword}}
- Related keywords: {{related_keywords}}
- Target audience: {{target_audience}}
- Language: {{language}}
- Tone: {{tone}}
- Desired word count: {{word_count}}
- Blogger labels: {{blogger_labels}}
- Originality angle: {{originality_angle}}

Instructions:
1. Create one H1 only.
2. Create a logical H2/H3 outline that satisfies the search intent.
3. Include an introduction goal, section goals, examples to include, FAQ plan, conclusion plan, and Pinterest CTA placement.
4. Keep headings natural and useful.
5. Do not repeat the same keyword awkwardly in every heading.

Return JSON only with this exact shape:
{
  "h1": "string",
  "intro_goal": "string",
  "outline": [
    {
      "level": "H2",
      "heading": "string",
      "section_goal": "string",
      "key_points": ["string"],
      "examples_to_include": ["string"],
      "subheadings": [
        {
          "level": "H3",
          "heading": "string",
          "key_points": ["string"]
        }
      ]
    }
  ],
  "faq_plan": ["string"],
  "conclusion_plan": "string",
  "pinterest_cta_plan": "string",
  "estimated_word_count": 1400,
  "outline_quality_notes": ["string"]
}
```

## Prompt 3: Full Blog Post

```text
Task: Write a complete Blogger-ready SEO blog article using the approved outline.

Input:
- Niche: {{niche}}
- Topic: {{selected_topic}}
- H1: {{h1}}
- Outline: {{outline}}
- Focus keyword: {{focus_keyword}}
- Related keywords: {{related_keywords}}
- Target audience: {{target_audience}}
- Language: {{language}}
- Tone: {{tone}}
- Desired word count: {{word_count}}
- Blogger labels: {{blogger_labels}}
- Originality angle: {{originality_angle}}

Writing requirements:
1. Write for the target audience first.
2. Use the requested language and tone.
3. Include a short, useful introduction.
4. Follow the H2/H3 outline.
5. Include practical examples and beginner-friendly explanations.
6. Use the focus keyword naturally in the title, intro, and at least one heading.
7. Use related keywords naturally where they fit.
8. Include a conclusion.
9. Include a Pinterest-ready CTA that invites saving or reading the post, not clicking ads.
10. Do not include fake claims, fake citations, or unsupported statistics.
11. Do not include markdown code fences.

Return JSON only with this exact shape:
{
  "title": "string",
  "slug_suggestion": "string",
  "excerpt": "string",
  "article_markdown": "string",
  "article_html": "string",
  "conclusion": "string",
  "pinterest_ready_cta": "string",
  "blogger_labels": ["string"],
  "word_count_estimate": 1400,
  "content_notes": ["string"]
}
```

## Prompt 4: SEO Metadata

```text
Task: Generate final SEO metadata for the completed Blogger article.

Input:
- Article title: {{article_title}}
- Article content: {{article_markdown}}
- Niche: {{niche}}
- Topic: {{selected_topic}}
- Target audience: {{target_audience}}
- Language: {{language}}
- Focus keyword: {{focus_keyword}}
- Related keywords: {{related_keywords}}
- Blogger labels: {{blogger_labels}}

Instructions:
1. Generate a clear SEO title, ideally 45 to 65 characters.
2. Generate a useful meta description, ideally 120 to 160 characters.
3. Generate a short URL slug, lowercase and hyphen-separated.
4. Confirm the focus keyword fits the article.
5. Suggest related keywords that appear natural.
6. Avoid clickbait and keyword stuffing.

Return JSON only with this exact shape:
{
  "seo_title": "string",
  "focus_keyword": "string",
  "related_keywords": ["string"],
  "url_slug": "string",
  "meta_description": "string",
  "blogger_labels": ["string"],
  "title_length": 55,
  "meta_description_length": 145,
  "seo_checks": {
    "title_clear": true,
    "meta_description_clear": true,
    "slug_readable": true,
    "keyword_natural": true,
    "keyword_stuffing_detected": false
  },
  "seo_score": 85,
  "improvement_suggestions": ["string"]
}
```

## Prompt 5: FAQ

```text
Task: Generate a helpful FAQ section for the completed Blogger article.

Input:
- Topic: {{selected_topic}}
- Article content: {{article_markdown}}
- Target audience: {{target_audience}}
- Language: {{language}}
- Tone: {{tone}}
- Focus keyword: {{focus_keyword}}

Instructions:
1. Generate 4 to 6 FAQs.
2. Questions should match what a real beginner might ask.
3. Answers should be concise and useful.
4. Do not repeat the same answer in different wording.
5. Do not add unsupported claims or fake facts.

Return JSON only with this exact shape:
{
  "faq": [
    {
      "question": "string",
      "answer": "string"
    }
  ],
  "faq_intro": "string",
  "faq_html": "string",
  "faq_quality_notes": ["string"]
}
```

## Prompt 6: Image Prompt

```text
Task: Generate image prompts and alt text for the blog post and Pinterest Pin.

Input:
- Topic: {{selected_topic}}
- SEO title: {{seo_title}}
- Niche: {{niche}}
- Target audience: {{target_audience}}
- Language: {{language}}
- Tone: {{tone}}
- Focus keyword: {{focus_keyword}}
- Pinterest board: {{pinterest_board}}

Instructions:
1. Create one blog image prompt suitable for a Blogger article.
2. Create one vertical Pinterest image prompt suitable for 1000x1500 layout.
3. Create accurate alt text that describes the image naturally.
4. Create Pinterest overlay guidance with short readable text.
5. Do not request copyrighted characters, brand logos, celebrity likenesses, or misleading visuals.
6. Keep visuals directly relevant to the article.

Return JSON only with this exact shape:
{
  "image_alt_text": "string",
  "blog_image_prompt": "string",
  "blog_image_style": "string",
  "pinterest_image_prompt": "string",
  "pinterest_image_style": "string",
  "pinterest_text_overlay": "string",
  "negative_prompt": "string",
  "image_safety_notes": ["string"]
}
```

## Prompt 7: Pinterest Pin Content

```text
Task: Generate Pinterest Pin content for the completed Blogger post.

Input:
- Blog title: {{seo_title}}
- Blog topic: {{selected_topic}}
- Blogger post URL: {{blogger_post_url}}
- Niche: {{niche}}
- Target audience: {{target_audience}}
- Language: {{language}}
- Tone: {{tone}}
- Pinterest board: {{pinterest_board}}
- Focus keyword: {{focus_keyword}}
- Related keywords: {{related_keywords}}
- Image alt text: {{image_alt_text}}

Instructions:
1. Create a clear Pinterest Pin title.
2. Create a natural Pinterest description that encourages saving or reading the post.
3. The destination URL must be exactly the Blogger post URL.
4. Generate short text overlay suitable for a vertical Pin.
5. Generate 3 to 6 relevant hashtags.
6. Avoid misleading claims, spammy wording, excessive hashtags, and ad-click language.

Return JSON only with this exact shape:
{
  "pinterest_pin_title": "string",
  "pinterest_pin_description": "string",
  "pinterest_text_overlay": "string",
  "hashtags": ["string"],
  "destination_url": "{{blogger_post_url}}",
  "pinterest_board": "{{pinterest_board}}",
  "pin_quality_notes": ["string"],
  "blocked": false,
  "blocking_reason": null
}
```

## JSON Repair Prompt

Use only when Gemini returns malformed JSON:

```text
Task: Repair the following invalid JSON response.

Rules:
- Return valid JSON only.
- Preserve the original meaning.
- Do not add new content unless required to satisfy the schema.
- Do not wrap the result in markdown fences.

Expected schema:
{{expected_schema}}

Invalid response:
{{invalid_response}}
```

## Targeted Improvement Prompt

Use when quality checks fail but there is no hard blocker:

```text
Task: Improve the weak parts of this generated blog package.

Input:
- Failed checks: {{failed_checks}}
- Improvement suggestions: {{improvement_suggestions}}
- Original blog package: {{blog_package_json}}

Rules:
1. Only change the fields needed to fix the failed checks.
2. Preserve the topic, target audience, language, and tone.
3. Improve usefulness, specificity, readability, and SEO naturally.
4. Do not add fake claims, fake statistics, or fake sources.
5. Return the complete corrected JSON package.

Return JSON only.
```

## Implementation Notes

Recommended service modules:

```text
lib/services/ai-workflow.service.ts
lib/services/seo-score.service.ts
lib/services/originality.service.ts
lib/services/content-quality.service.ts
lib/providers/gemini.provider.ts
lib/validation/ai-blog.schema.ts
```

Recommended database writes:

- Save each Gemini request to `ai_generation_logs`.
- Save draft content to `posts`.
- Save metadata to `seo_metadata`.
- Save image prompt and URLs to `blog_images`.
- Save Pin draft to `pinterest_pins`.
- Save failures to `error_logs`.

Recommended API routes:

- `POST /api/ai/topics/generate`
- `POST /api/ai/blogs/generate`
- `POST /api/ai/seo/generate`
- `POST /api/ai/images/prompt`
- `POST /api/pinterest/pins/create`

## References

- Google Search Central, people-first content: https://developers.google.com/search/docs/fundamentals/creating-helpful-content
- Google Search Central, SEO Starter Guide: https://developers.google.com/search/docs/fundamentals/seo-starter-guide
- Gemini API structured output: https://ai.google.dev/gemini-api/docs/structured-output
- Gemini API text generation: https://ai.google.dev/gemini-api/docs/text-generation
