# Frontend UI/UX Plan: PinBlog AI Automator

## Document Metadata

- Product: PinBlog AI Automator
- Stack: Next.js App Router, React, TypeScript, Tailwind CSS, Shadcn UI, Lucide icons
- Design style: clean SaaS, calm operational dashboard, content automation workspace
- Primary users: bloggers, Pinterest marketers, small publishers, admins
- Core workflow: connect Gemini, Blogger, Pinterest, create automation order, generate blog, publish on Blogger, create Pinterest Pin, track logs

## Product UX Principles

- Make setup feel guided, not technical.
- Keep the main dashboard operational and scannable.
- Show automation state clearly at every step.
- Never hide failures. Every failed job needs a reason and next action.
- Treat external connections as health checks: connected, needs reconnect, invalid, quota limited.
- Keep generated content editable before publishing.
- Use compact layouts for repeated workflows.
- Avoid marketing-heavy dashboards. This is a work tool.

## Route Map

```text
/
/login
/signup
/dashboard
/projects/new
/projects/[projectId]
/projects/[projectId]/automation
/projects/[projectId]/gemini
/projects/[projectId]/blogger
/projects/[projectId]/pinterest
/projects/[projectId]/pinterest/boards
/projects/[projectId]/editor/[postId]
/projects/[projectId]/seo/[postId]
/projects/[projectId]/images/[postId]
/projects/[projectId]/pins/[postId]
/projects/[projectId]/logs
/projects/[projectId]/ads-readiness
/projects/[projectId]/analytics
/settings
/admin
```

## Shared Layout Architecture

### Public Layout

- Top navbar with logo, product links, login button, signup button.
- Landing page uses a first-viewport product visual with text overlay.
- Auth pages use a focused centered panel with minimal navigation.

### App Layout

- Desktop: fixed left sidebar, top project switcher bar, main content area.
- Tablet: collapsible sidebar with icon rail.
- Mobile: top navbar with menu drawer and bottom quick actions for primary workflows.

### Admin Layout

- Separate admin sidebar with system metrics, jobs, errors, users, settings.
- Admin UI uses warning/status-heavy tables and filters.

## Shared Component Inventory

Shadcn UI:

- `Button`
- `Card`
- `Badge`
- `Input`
- `Textarea`
- `Select`
- `Tabs`
- `Dialog`
- `Sheet`
- `DropdownMenu`
- `Table`
- `Skeleton`
- `Alert`
- `Progress`
- `Tooltip`
- `Switch`
- `Checkbox`
- `RadioGroup`
- `Calendar`
- `Popover`
- `Toast`

Lucide icons:

- `LayoutDashboard`
- `FolderKanban`
- `Bot`
- `Newspaper`
- `Image`
- `Share2`
- `Pin`
- `CalendarClock`
- `Plug`
- `Settings`
- `ShieldCheck`
- `Activity`
- `AlertTriangle`
- `CheckCircle2`
- `XCircle`
- `RefreshCcw`
- `ExternalLink`
- `Plus`
- `Save`
- `Play`
- `Pause`
- `RotateCcw`
- `Eye`
- `Edit3`
- `Search`
- `Filter`
- `Download`
- `Copy`
- `Lock`

## Clean SaaS Design System

### Colors

Base palette:

- Background: `#F8FAFC`
- Surface: `#FFFFFF`
- Surface muted: `#F1F5F9`
- Border: `#E2E8F0`
- Text primary: `#0F172A`
- Text secondary: `#475569`
- Text muted: `#64748B`

Brand palette:

- Brand primary: `#2563EB`
- Brand hover: `#1D4ED8`
- Brand soft: `#DBEAFE`
- Accent teal: `#0D9488`
- Accent teal soft: `#CCFBF1`

Status palette:

- Success: `#16A34A`
- Success soft: `#DCFCE7`
- Warning: `#D97706`
- Warning soft: `#FEF3C7`
- Error: `#DC2626`
- Error soft: `#FEE2E2`
- Info: `#0284C7`
- Info soft: `#E0F2FE`

Usage rules:

- Use blue for primary actions and active navigation.
- Use teal for connected/integrated states.
- Use amber for warnings, drafts, and review-needed states.
- Use red only for destructive actions or failed states.
- Avoid gradient-heavy UI and one-color themes.

### Typography

Font:

- Primary: Inter or system sans-serif.
- Fallback: `ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif`

Scale:

- Page title: `text-2xl font-semibold`
- Section title: `text-lg font-semibold`
- Card title: `text-sm font-medium`
- Body: `text-sm`
- Caption: `text-xs`
- Table text: `text-sm`

Rules:

- No negative letter spacing.
- Avoid viewport-based font sizing.
- Use sentence case for labels and buttons.
- Keep dashboard headings compact.

### Cards

- Border radius: `rounded-lg` or 8px.
- Border: `border-slate-200`.
- Background: white.
- Shadow: minimal, preferably `shadow-sm` only where elevation matters.
- Do not nest cards inside cards.
- Use cards for individual metrics, repeated objects, modals, and framed tools.
- Use unframed full-width page sections for page structure.

### Buttons

Button hierarchy:

- Primary: blue filled, used for save, connect, generate, create.
- Secondary: white with border, used for alternate actions.
- Ghost: icon or quiet navigation actions.
- Destructive: red, used only for delete, disconnect, cancel automation.

Icon rules:

- Use Lucide icons for action buttons.
- Icon-only buttons require tooltips.
- Use `Save`, `Play`, `Pause`, `RefreshCcw`, `ExternalLink`, `Copy`, `Edit3`, `Plus`.

### Sidebar

Desktop sidebar:

- Width: 260px.
- Sections: Workspace, Automation, Content, Integrations, Insights, Admin.
- Active item has blue left border or soft blue background.
- Include project switcher at top.

Navigation items:

- Dashboard
- Projects
- Automation
- Blog Editor
- Images
- Pins
- Publishing Logs
- Ads Readiness
- Analytics
- Integrations
- Settings

### Navbar

App top bar:

- Breadcrumbs.
- Project selector.
- Global status chip: next run or current job status.
- User menu.
- Optional command/search button.

Public navbar:

- Logo.
- Product links.
- Login.
- Start free.

### Tables

Table style:

- Compact rows.
- Sticky header for long lists.
- Status badges.
- Row actions via dropdown menu.
- Search and filters above the table.
- Cursor pagination.

Common columns:

- Name/title.
- Status.
- Provider.
- Created/published date.
- Last error.
- Actions.

### Forms

Form style:

- Label above field.
- Helper text below field.
- Validation message below helper text.
- Required fields marked in label text.
- Use segmented controls for modes.
- Use switches for binary settings.
- Use select menus for providers, model, language, board, blog.

Form actions:

- Sticky footer on long forms.
- Primary save button.
- Secondary cancel/back button.
- Dirty state warning on navigation.

### Modals

Use dialogs for:

- Confirm disconnect.
- Retry failed job.
- Delete/archive project.
- Preview generated Pin.
- Publish confirmation.

Use sheets for:

- Mobile navigation.
- Job detail side panel.
- Filter panels.

### Toast Notifications

Success:

- "Project created."
- "Gemini key verified."
- "Retry scheduled."

Warning:

- "SEO score is below your publish threshold."
- "Pinterest board needs refresh."

Error:

- "Blogger connection expired."
- "Image URL is not publicly accessible."

Rules:

- Toasts must be short.
- Include "View logs" action for job failures.
- Do not expose raw API secrets or provider payloads.

## Shared States

### Empty State Pattern

Components:

- Lucide icon.
- One sentence explaining what is missing.
- Primary action.
- Optional secondary action.

Example:

- Icon: `Plug`
- Text: "Connect Blogger to publish generated posts."
- Button: "Connect Blogger"

### Loading State Pattern

Components:

- Skeleton rows for tables.
- Skeleton cards for metrics.
- Button spinner for mutation.
- Progress indicator for multi-step generation.

### Error State Pattern

Components:

- `Alert` with severity badge.
- Human-readable message.
- Provider/source label.
- Retry/reconnect button where relevant.
- "View logs" link.

## Page Specifications

## 1. Landing Page

Purpose:

- Explain PinBlog AI Automator and convert visitors to signup.
- Show the product as a real automation dashboard, not only a marketing concept.

Layout:

- Public navbar at top.
- First viewport: full-width product visual background showing a dashboard screenshot/mockup with overlay headline and CTAs.
- Below first fold: workflow band, feature grid, integration strip, trust/compliance notes, CTA footer.
- Keep a hint of the next section visible on desktop and mobile.

Components:

- Public navbar.
- Hero content block.
- Product screenshot/media.
- Workflow timeline.
- Integration badges for Gemini, Blogger, Pinterest.
- Feature cards.
- FAQ accordion.
- Footer.

Buttons:

- Primary: "Start free"
- Secondary: "View workflow"
- Navbar: "Login"

Forms:

- Optional email capture form in CTA footer.
- Fields: email.

Empty states:

- Not applicable for public content.

Loading states:

- Image skeleton for product visual.
- Button spinner for email capture.

Error states:

- Email validation error.
- Signup service unavailable toast.

Mobile responsive design:

- Navbar collapses into menu sheet.
- Hero text remains over the product visual.
- Feature grid becomes single column.
- CTA buttons stack vertically.

User flow:

- Visitor lands on page.
- Reviews workflow.
- Clicks "Start free".
- Moves to signup.

## 2. Login Page

Purpose:

- Let existing users access the app.

Layout:

- Centered auth panel.
- Product logo top-left or top-center.
- Right side can show a small static product status preview on desktop only.

Components:

- Auth card.
- Email input.
- Password input.
- Submit button.
- Forgot password link.
- Signup link.
- Alert for auth errors.

Buttons:

- Primary: "Login"
- Secondary link: "Create account"
- Optional: "Send magic link"

Forms:

- Email.
- Password.
- Remember session checkbox if supported.

Empty states:

- Not applicable.

Loading states:

- Disable inputs.
- Show spinner inside login button.

Error states:

- Invalid email/password.
- Email not confirmed.
- Rate limited login attempt.

Mobile responsive design:

- Full-width panel with comfortable padding.
- Hide desktop preview.
- Keep keyboard-friendly spacing.

User flow:

- User enters credentials.
- Auth succeeds.
- Redirect to `/dashboard`.
- If setup incomplete, dashboard shows setup checklist.

## 3. Signup Page

Purpose:

- Create a new user account and start onboarding.

Layout:

- Centered auth panel.
- Short product value line.
- Optional onboarding checklist preview below form.

Components:

- Signup form.
- Password strength helper.
- Terms/privacy checkbox.
- Login link.
- Success state after email verification if required.

Buttons:

- Primary: "Create account"
- Secondary link: "Login"

Forms:

- Full name.
- Email.
- Password.
- Accept terms checkbox.

Empty states:

- Not applicable.

Loading states:

- Button spinner.
- Disabled inputs.

Error states:

- Email already exists.
- Weak password.
- Terms not accepted.
- Signup temporarily unavailable.

Mobile responsive design:

- Single-column form.
- Keep legal text readable but compact.

User flow:

- User creates account.
- App creates `users` and `user_settings`.
- Redirect to create project or dashboard onboarding.

## 4. Main Dashboard

Purpose:

- Give users a command center for setup, daily automation, recent posts, Pins, and failures.

Layout:

- App shell with sidebar and top bar.
- Top row: setup checklist and next run summary.
- Metrics row: posts published, Pins created, failed jobs, SEO average.
- Main row: recent jobs table and recent content list.
- Right column: integration health and ads readiness status.

Components:

- Setup checklist.
- Metric cards.
- Next run card.
- Recent jobs table.
- Recent posts table.
- Integration health list.
- Failed job alert.
- Project switcher.

Buttons:

- "Create project"
- "Create automation"
- "Run test"
- "Retry"
- "View logs"
- "Connect"

Forms:

- Project filter select.
- Date range select.

Empty states:

- No project: show "Create your first project".
- No jobs: show "Run a test automation".
- No integrations: show setup checklist.

Loading states:

- Metric skeleton cards.
- Table skeleton rows.
- Checklist skeleton.

Error states:

- Dashboard stats failed to load.
- Provider health unavailable.
- Partial data warning if one API module fails.

Mobile responsive design:

- Metrics become two-column then one-column.
- Tables become stacked list rows.
- Sidebar becomes drawer.
- Primary action becomes fixed bottom action or top-right button.

User flow:

- User opens dashboard.
- If setup incomplete, follows checklist.
- If setup complete, monitors next run and recent results.
- On failure, opens logs or retries.

## 5. Create Project Page

Purpose:

- Capture blog niche, audience, tone, language, schedule, and project defaults.

Layout:

- Single-page form with sections.
- Left main form.
- Right setup preview showing automation readiness.
- Sticky bottom action bar.

Components:

- Project details form.
- Niche input.
- Audience textarea.
- Language select.
- Tone select.
- Keyword tags input.
- Excluded topics tags input.
- Schedule preview.
- Ads status selector.

Buttons:

- Primary: "Create project"
- Secondary: "Cancel"
- Optional: "Save draft"

Forms:

- Project name.
- Slug.
- Niche.
- Target audience.
- Language.
- Tone.
- Default keywords.
- Excluded topics.
- Schedule time.
- Timezone.

Empty states:

- No keywords: show "Add keywords to guide topic generation."

Loading states:

- Slug availability spinner.
- Submit button spinner.

Error states:

- Required fields missing.
- Duplicate project slug.
- Invalid timezone.

Mobile responsive design:

- Right preview moves below form.
- Sticky bottom action remains visible.
- Tag inputs wrap cleanly.

User flow:

- User enters project basics.
- Saves project.
- Redirects to automation setup or integration checklist.

## 6. Automation Order Setup Page

Purpose:

- Configure the daily 9:00 AM IST automation order.

Layout:

- Stepper layout:
  1. Topic settings
  2. AI and quality
  3. Publishing accounts
  4. Schedule and review
- Summary panel on the right.

Components:

- Stepper.
- Topic mode segmented control.
- Gemini model select.
- Blogger account select.
- Blogger blog select.
- Pinterest account select.
- Pinterest board select.
- Auto-publish switch.
- Draft mode switch.
- SEO threshold slider/input.
- Review summary.

Buttons:

- "Continue"
- "Back"
- "Create automation"
- "Test run"
- "Pause"

Forms:

- Topic mode.
- Topic seed.
- Keyword list.
- Content length.
- Model.
- Minimum SEO score.
- Blogger account/blog.
- Pinterest account/board.
- Publish mode.

Empty states:

- Missing Gemini: show connect Gemini CTA.
- Missing Blogger: show connect Blogger CTA.
- Missing Pinterest board: show select board CTA.

Loading states:

- Account select skeleton.
- Board/blog loading spinner.
- Test run progress.

Error states:

- Missing required account.
- Selected board unavailable.
- Invalid SEO score.
- Test run failed with log link.

Mobile responsive design:

- Stepper becomes vertical compact list.
- Summary panel moves into collapsible section.
- Account selects use full-width controls.

User flow:

- User selects content and provider settings.
- User confirms daily 9:00 AM IST schedule.
- User creates automation.
- Dashboard shows next scheduled run.

## 7. Gemini API Settings Page

Purpose:

- Let user connect and validate Gemini API key and choose model defaults.

Layout:

- Integration status header.
- API key form.
- Model settings.
- Quota/error history panel.

Components:

- Connection status badge.
- API key password input.
- Model select.
- Test connection result.
- Last validation timestamp.
- Quota alert.
- Security note.

Buttons:

- "Save key"
- "Test connection"
- "Update model"
- "Disconnect"

Forms:

- Gemini API key.
- Default model.
- Temperature/creativity select if exposed.
- Default language/tone override.

Empty states:

- No key connected: show setup CTA and short security message.

Loading states:

- Test connection spinner.
- Saving spinner.

Error states:

- Invalid API key.
- Model unavailable.
- Quota exceeded.
- Network/provider unavailable.

Mobile responsive design:

- Form and status stack.
- Long API key field remains full-width.
- Quota history becomes list cards.

User flow:

- User enters key.
- Clicks test.
- Successful validation unlocks generation.
- Model preference is saved to user/project settings.

## 8. Blogger Connection Page

Purpose:

- Connect Google/Blogger and choose a Blogger blog.

Layout:

- Status header.
- OAuth connection panel.
- Connected account details.
- Available blogs list/table.
- Test draft panel.

Components:

- OAuth connect button.
- Account status card.
- Blog table with select action.
- Blogger permission checklist.
- Test draft result.

Buttons:

- "Connect Blogger"
- "Reconnect"
- "Refresh blogs"
- "Select blog"
- "Publish test draft"
- "Disconnect"

Forms:

- No manual credential form.
- Optional selected blog confirmation.

Empty states:

- No Blogger connection: show connect CTA.
- No blogs found: show refresh and provider help text.

Loading states:

- OAuth redirect pending screen.
- Blog list skeleton.
- Test draft progress.

Error states:

- OAuth denied.
- Missing Blogger scope.
- Token expired.
- Blog list failed.
- Test draft failed.

Mobile responsive design:

- Blog table becomes selectable list.
- Account card stacks above blog list.
- Buttons wrap into full-width actions.

User flow:

- User clicks connect.
- Completes Google OAuth.
- App lists blogs.
- User selects target blog.
- Optional test draft confirms publish access.

## 9. Pinterest Connection Page

Purpose:

- Connect Pinterest account and verify Pin creation permissions.

Layout:

- Status header.
- OAuth connection panel.
- Account metadata.
- Permissions/scopes panel.
- Shortcut to board selection.

Components:

- OAuth connect button.
- Pinterest account card.
- Scope checklist.
- Connection health alert.
- Board selection preview.

Buttons:

- "Connect Pinterest"
- "Reconnect"
- "Refresh account"
- "Choose board"
- "Disconnect"

Forms:

- No manual credential form.

Empty states:

- No Pinterest connection: show connect CTA.
- Connected but no board selected: show board selection CTA.

Loading states:

- OAuth callback loading.
- Scope verification skeleton.

Error states:

- OAuth denied.
- Missing `boards:read` or `pins:write`.
- App access restricted.
- Token expired.

Mobile responsive design:

- Permission checklist becomes stacked cards.
- Board CTA is full-width.

User flow:

- User connects Pinterest.
- App validates scopes.
- User continues to board selection.

## 10. Pinterest Board Selection Page

Purpose:

- Let user choose the board where automated Pins will be saved.

Layout:

- Header with selected account.
- Search/filter bar.
- Boards grid or table.
- Selected board summary panel.

Components:

- Board search input.
- Board privacy filter.
- Board cards/table rows.
- Selected board badge.
- Refresh sync status.

Buttons:

- "Refresh boards"
- "Select board"
- "Use selected board"
- "Back to Pinterest"

Forms:

- Search input.
- Privacy/type filter.

Empty states:

- No boards found: show refresh action.
- No selected board: show instruction.

Loading states:

- Board skeleton grid.
- Refresh spinner.

Error states:

- Board sync failed.
- Selected board no longer accessible.
- Pinterest token expired.

Mobile responsive design:

- Board grid becomes single-column cards.
- Selected board summary becomes sticky bottom confirmation.

User flow:

- User views boards.
- Searches/selects board.
- App saves `pinterest_board_id`.
- Automation setup is unblocked.

## 11. Blog Editor Page

Purpose:

- Let users review, edit, preview, and publish generated blog content.

Layout:

- Split editor:
  - Left: structured editing fields and markdown/HTML editor.
  - Right: Blogger preview and SEO summary.
- Top toolbar with status and actions.

Components:

- Title input.
- Slug input.
- Meta preview card.
- Rich text/markdown editor.
- Labels tag input.
- FAQ editor.
- Blogger preview pane.
- Publish status badge.
- Unsaved changes dialog.

Buttons:

- "Save"
- "Preview"
- "Regenerate"
- "Run SEO check"
- "Publish to Blogger"
- "Open Blogger post"

Forms:

- Title.
- Slug.
- Focus keyword.
- Labels.
- Article body.
- FAQ items.
- Image alt text.

Empty states:

- No generated content: show "Generate blog post".
- No Blogger connected: show connect CTA in publish area.

Loading states:

- Editor skeleton.
- Save spinner.
- Publish progress stepper.

Error states:

- Save failed.
- Slug duplicate.
- SEO threshold failed.
- Blogger publish failed.

Mobile responsive design:

- Tabs: Edit, Preview, SEO.
- Toolbar becomes sticky bottom action row.
- Large editor uses full width.

User flow:

- User opens generated draft.
- Edits content.
- Runs SEO check.
- Publishes or leaves draft.

## 12. SEO Checklist Page

Purpose:

- Show SEO quality score and itemized publish readiness for a post.

Layout:

- Score summary at top.
- Checklist sections below.
- Suggestions panel on right.

Components:

- Circular or linear score indicator.
- Checklist rows.
- Failed checks alert.
- Suggestions list.
- Heading outline preview.
- Keyword placement summary.

Buttons:

- "Run SEO check"
- "Apply suggestions"
- "Back to editor"
- "Approve for publish"

Forms:

- Focus keyword.
- Meta title.
- Meta description.
- URL slug.

Empty states:

- No SEO scan: show run check CTA.

Loading states:

- Score skeleton.
- Checklist loading rows.

Error states:

- SEO scan failed.
- Missing post content.
- AI scoring unavailable.

Mobile responsive design:

- Score summary remains top.
- Suggestions panel moves below checklist.
- Checklist rows use compact labels.

User flow:

- User runs SEO check.
- Reviews score and failed checks.
- Edits fields or applies suggestions.
- Approves publish readiness.

## 13. Image Prompt Generator Page

Purpose:

- Generate, edit, and store blog/Pinterest image prompts and image URLs.

Layout:

- Prompt workspace:
  - Left: prompt controls.
  - Center: generated prompt and variants.
  - Right: image preview and metadata.

Components:

- Prompt textarea.
- Style select.
- Aspect ratio selector.
- Image type tabs: blog image, Pinterest image.
- Alt text input.
- Image preview.
- URL validation card.
- Generation history list.

Buttons:

- "Generate prompt"
- "Generate image"
- "Save image"
- "Copy prompt"
- "Use image"
- "Regenerate"

Forms:

- Prompt topic.
- Visual style.
- Aspect ratio.
- Alt text.
- Public image URL fallback.

Empty states:

- No prompt: show generate prompt CTA.
- No image: show image generation or URL upload option.

Loading states:

- Prompt generation progress.
- Image generation skeleton.
- URL validation spinner.

Error states:

- Image generation unavailable.
- Image URL not public.
- Unsupported image format.
- Provider quota exceeded.

Mobile responsive design:

- Tabs for Prompt, Image, History.
- Image preview stays full-width.
- Actions wrap into two-column grid.

User flow:

- User generates prompt.
- Optionally edits prompt.
- Generates or supplies image.
- Saves public image URL for Blogger and Pinterest.

## 14. Pinterest Pin Generator Page

Purpose:

- Create Pinterest Pin title, description, overlay text, hashtags, image, and destination URL.

Layout:

- Left: Pin content form.
- Right: vertical 1000x1500 Pin preview.
- Bottom: board and destination validation.

Components:

- Pin title input.
- Description textarea.
- Hashtag tags input.
- Overlay text input.
- Board selector.
- Destination URL field.
- Pin preview card.
- Image selector.
- Compliance warning.

Buttons:

- "Generate Pin"
- "Regenerate copy"
- "Preview Pin"
- "Create Pin"
- "Open Pin"
- "Copy URL"

Forms:

- Pin title.
- Description.
- Hashtags.
- Board.
- Destination URL.
- Pinterest image URL.

Empty states:

- No Blogger URL yet: show "Publish Blogger post first".
- No board selected: show select board CTA.
- No image: show image generator CTA.

Loading states:

- Copy generation spinner.
- Pin creation progress.
- Preview skeleton.

Error states:

- Destination URL missing.
- Board invalid.
- Pinterest image URL not public.
- Pin creation failed.

Mobile responsive design:

- Preview appears above form for visual confirmation.
- Board and destination validation becomes accordion.
- Create button sticky bottom.

User flow:

- User generates/edits Pin assets.
- Confirms board and Blogger URL.
- Creates Pin.
- App saves `pinterest_pin_id` and `pinterest_pin_url`.

## 15. Publishing Logs Page

Purpose:

- Show automation job history, step timelines, failures, and retry actions.

Layout:

- Header filters.
- Jobs table.
- Job detail side sheet or lower detail panel.

Components:

- Status filter.
- Provider filter.
- Date range filter.
- Jobs table.
- Step timeline.
- Error detail alert.
- Retry dialog.
- Log metadata copy button.

Buttons:

- "Retry"
- "Cancel"
- "View details"
- "Open Blogger post"
- "Open Pinterest Pin"
- "Refresh"

Forms:

- Search by title/job ID.
- Status filter.
- Provider filter.
- Date range.

Empty states:

- No jobs: show "No publishing jobs yet".
- No failures: show success confirmation.

Loading states:

- Table skeleton.
- Detail sheet skeleton.

Error states:

- Logs failed to load.
- Retry not allowed.
- Job locked or already running.

Mobile responsive design:

- Table becomes job list cards.
- Step timeline opens in full-screen sheet.
- Filters move to sheet.

User flow:

- User opens logs.
- Filters failed jobs.
- Opens failed job.
- Reads step reason.
- Retries if eligible.

## 16. Ads Readiness Checklist Page

Purpose:

- Help user verify blog and post readiness for ad-enabled traffic without promising approval or revenue.

Layout:

- Status summary.
- Site-level checklist.
- Post-level checklist.
- Notes and policy risk panel.

Components:

- Ads status badge.
- Checklist rows with checkboxes.
- URL fields for About, Contact, Privacy, Terms.
- Content risk alerts.
- Progress bar.
- Last checked timestamp.

Buttons:

- "Save checklist"
- "Run content check"
- "Mark reviewed"
- "Open post"

Forms:

- Ads enabled switch.
- Policy page URLs.
- Checklist checkboxes.
- Notes textarea.

Empty states:

- No checklist started: show start checklist CTA.
- No post selected: show site-level checklist.

Loading states:

- Checklist skeleton.
- Content check spinner.

Error states:

- Save failed.
- Content check failed.
- Required policy URL invalid.

Mobile responsive design:

- Checklist grouped into accordions.
- Progress summary remains sticky at top.

User flow:

- User completes site-level checks.
- Runs post-level content check.
- App sets ads status to passed, needs review, or failed.

## 17. Analytics Dashboard

Purpose:

- Show performance of published posts and Pinterest Pins.

Layout:

- KPI row.
- Trend chart.
- Source breakdown.
- Top posts table.
- Top Pins table.

Components:

- KPI cards.
- Line chart.
- Bar chart.
- Source filter.
- Date range picker.
- Top content tables.
- Empty analytics import card.

Buttons:

- "Refresh analytics"
- "Export CSV"
- "Open post"
- "Open Pin"

Forms:

- Date range.
- Project selector.
- Source selector.

Empty states:

- No analytics yet: show message that data appears after posts and Pins are published.
- No connected analytics source: show manual import/future integration note.

Loading states:

- Chart skeleton.
- KPI skeleton.
- Table skeleton.

Error states:

- Analytics failed to load.
- Partial source unavailable.
- Export failed.

Mobile responsive design:

- KPI cards become two-column then one-column.
- Charts become horizontally scrollable only if necessary.
- Tables become ranked content cards.

User flow:

- User selects project/date range.
- Reviews Blogger views and Pinterest clicks.
- Opens high-performing post or Pin.

## 18. Settings Page

Purpose:

- Manage user defaults, notifications, account settings, and security.

Layout:

- Settings tabs:
  - Profile
  - Defaults
  - Notifications
  - Security
  - Danger zone

Components:

- Profile form.
- Default timezone/language/tone form.
- Default model selector.
- Notification switches.
- Password/security panel.
- Delete/disconnect dialogs.

Buttons:

- "Save changes"
- "Update password"
- "Disconnect provider"
- "Delete account"

Forms:

- Full name.
- Default timezone.
- Default language.
- Default tone.
- Default Gemini model.
- Daily schedule time.
- Notification toggles.

Empty states:

- No special empty state.

Loading states:

- Settings form skeleton.
- Save spinner.

Error states:

- Save failed.
- Invalid timezone.
- Password update failed.

Mobile responsive design:

- Tabs become select dropdown or horizontal scroll tabs.
- Danger zone actions remain separated at bottom.

User flow:

- User updates defaults.
- App applies defaults to future projects/orders.
- Existing orders remain unchanged unless user chooses to apply globally.

## 19. Admin Dashboard

Purpose:

- Let admins monitor jobs, errors, users, providers, and system health.

Layout:

- Admin shell.
- System KPI row.
- Provider health row.
- Failed jobs table.
- Error trends panel.
- Recent user activity.

Components:

- KPI cards.
- Provider status cards.
- Failed jobs table.
- Error log table.
- User/project search.
- Admin action dialogs.
- Audit log preview.

Buttons:

- "Pause project"
- "Retry job"
- "Mark resolved"
- "View user"
- "Export logs"
- "Refresh"

Forms:

- Search users/projects.
- Filters: provider, error code, status, date range.
- Admin note textarea for pause actions.

Empty states:

- No failures: show healthy system state.
- No users found: show search empty state.

Loading states:

- KPI skeleton.
- Table skeleton.
- Filter loading state.

Error states:

- Admin data failed to load.
- Action forbidden.
- Retry failed.
- Logs export failed.

Mobile responsive design:

- Admin is usable on tablet/mobile for monitoring.
- Tables collapse into cards.
- Admin actions require confirmation dialogs.

User flow:

- Admin opens dashboard.
- Reviews failures by provider.
- Opens a failed job.
- Pauses project or retries if safe.
- Marks error resolved after investigation.

## Recommended Next.js Component Structure

```text
components/
  app-shell/
    app-sidebar.tsx
    app-topbar.tsx
    project-switcher.tsx
    mobile-nav.tsx
  dashboard/
    setup-checklist.tsx
    metric-card.tsx
    next-run-card.tsx
    integration-health.tsx
  integrations/
    connection-card.tsx
    oauth-button.tsx
    provider-status-badge.tsx
    board-selector.tsx
  automation/
    automation-stepper.tsx
    schedule-summary.tsx
    quality-settings.tsx
  editor/
    blog-editor.tsx
    blogger-preview.tsx
    seo-summary.tsx
    faq-editor.tsx
  images/
    image-prompt-form.tsx
    image-preview.tsx
  pins/
    pin-form.tsx
    pin-preview.tsx
    board-validation.tsx
  logs/
    jobs-table.tsx
    job-step-timeline.tsx
    retry-dialog.tsx
  ads/
    ads-checklist.tsx
    policy-url-fields.tsx
  analytics/
    kpi-card.tsx
    trend-chart.tsx
    top-content-table.tsx
  admin/
    provider-health-card.tsx
    admin-job-table.tsx
    error-log-table.tsx
```

## Status Badge Mapping

Automation:

- `active`: green
- `paused`: amber
- `needs_setup`: amber
- `disabled`: slate
- `failed`: red

Job:

- `queued`: slate
- `running`: blue
- `completed`: green
- `failed`: red
- `retry_scheduled`: amber
- `skipped`: slate

Provider:

- `connected`: green/teal
- `needs_reconnect`: amber
- `invalid`: red
- `disabled`: slate

Post:

- `draft`: slate
- `generated`: blue
- `seo_failed`: amber
- `ready`: teal
- `published`: green
- `failed`: red

## Primary User Flow

```text
Signup
  -> Create project
  -> Connect Gemini
  -> Connect Blogger
  -> Connect Pinterest
  -> Select Pinterest board
  -> Create automation order
  -> Run test or wait for daily 9 AM IST automation
  -> Review generated post
  -> Blogger post published
  -> Pinterest Pin created with Blogger URL
  -> Monitor logs and analytics
```

## MVP Frontend Build Order

1. App shell, sidebar, topbar, theme tokens.
2. Auth pages.
3. Dashboard and setup checklist.
4. Create project.
5. Gemini settings.
6. Blogger connection.
7. Pinterest connection and board selection.
8. Automation order setup.
9. Publishing logs.
10. Blog editor.
11. SEO checklist.
12. Image prompt generator.
13. Pinterest Pin generator.
14. Ads readiness checklist.
15. Analytics dashboard.
16. Admin dashboard.

