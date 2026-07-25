# 📁 Programming Workspace

A professionally organized programming workspace containing **60+ projects** across multiple languages and technologies.

## 📋 Table of Contents

- [Folder Structure](#folder-structure)
- [Naming Convention](#naming-convention)
- [Organization Rules](#organization-rules)
- [Project Catalog](#project-catalog)
- [Future Recommendations](#future-recommendations)

---

## 📂 Folder Structure

```
programming_workspace/
├── web_development/          # Full-stack & frontend web projects
│   ├── ecommerce/            # E-commerce stores & marketplaces
│   ├── finance/              # Financial analytics & invoicing apps
│   ├── productivity/         # Task management & attendance systems
│   ├── communication/        # WebRTC meetings & voice translation
│   ├── education/            # Educational apps & quizzes
│   ├── ar_marketplace/       # Augmented reality try-on platform
│   ├── content_automation/   # AI blog & social media automation
│   ├── property_management/  # PG & rental management apps
│   ├── static_websites/      # Landing pages, portfolios, internship projects
│   ├── ui_clones/            # UI clone reproductions
│   ├── web_tools/            # Online utility tools & dashboards
│   └── html_css_practice/    # HTML/CSS/JS learning exercises
│
├── ai_ml/                    # Artificial Intelligence & Machine Learning
│   ├── ai_assistants/        # Desktop AI assistants (Tkinter, Electron, Godot)
│   ├── ai_content_workshop/  # AI-generated media assets (video, music, 3D)
│   ├── ai_music_streaming/   # AI-powered music streaming app
│   ├── ai_video_saas/        # AI short-form video generation SaaS
│   ├── ai_voice_cloning_experiments/  # Voice cloning & separation tools
│   ├── ai_workflow_manager/  # GraphQL AI workflow orchestration
│   ├── hdf5_keras_explorer/  # HDF5 dataset & Keras model inspector
│   ├── llm_3d_generation/    # LLM-to-3D character pipeline
│   ├── llm_fine_tuning/      # LoRA fine-tuning suite for LLMs
│   └── receipt_ocr_categorizer/  # OCR receipt scanning & expense categorization
│
├── game_development/         # Game engines & games
│   ├── opengl_3d_engine_cpp/ # Custom C++ OpenGL 3D game engine
│   ├── avatar_engine_raylib/ # 3D avatar engine with lip-sync (C++/Raylib)
│   └── soulforge_web_rpg/    # "Soulforge: Last Ember" 2D web RPG
│
├── mobile_apps/              # Native & cross-platform mobile applications
│   ├── stock_inventory_android_kotlin/   # Android Kotlin inventory app
│   ├── stock_inventory_react_native/     # React Native/Expo inventory app
│   ├── mystreamtv_camera_streaming/      # Phone-to-PC camera streaming
│   └── tentbill_pro_manager/             # Tent electricity bill manager
│
├── automation_tools/         # Scripts, scrapers & automation utilities
│   ├── crc_email_fetcher/    # CRC email parser (v1: Gemini, v2: OpenRouter)
│   ├── download_speed_booster/  # Multithreaded download manager
│   ├── file_sorter_gui/      # Desktop file organizer GUI
│   ├── jingle_lead_extractor/   # Chrome extension for lead extraction
│   ├── jingle_leadgen_marketing/ # AI-powered marketing automation
│   ├── n8n_ai_architecture_workflow/ # n8n automation workflow
│   ├── own_anydesk_remote_desktop/  # Self-hosted remote desktop
│   ├── pw_skills_link_scraper/  # Course video link scraper
│   ├── screenshot_to_pdf/    # Screenshot capture to PDF utility
│   └── youtube_video_downloader/ # YouTube video downloader GUI
│
├── programming_practice/     # Practice code & algorithms
│   ├── c_cpp_dsa/            # C/C++ data structures & algorithms
│   ├── java_oop/             # Java OOP exercises
│   ├── python_algorithms/    # Python sorting, recursion, OpenCV
│   ├── sql_practice/         # SQL query practice scripts
│   ├── leetcode_verification_app/ # LeetCode solution dashboard
│   ├── library_management_tkinter/ # Library management GUI (Python)
│   └── cpu_scheduling_simulator/  # Multi-level queue CPU scheduler (C)
│
├── learning_resources/       # Study notes, course materials & references
│   ├── pw_skills_course_materials/ # PW Skills module slides & links
│   ├── dsa_saved_pages/      # Saved DSA problem pages
│   ├── ecommerce_mern_study_notes/ # MERN e-commerce architecture notes
│   ├── java_study_notes/     # Core Java concept notes
│   ├── quiz_app_mern_source/ # MERN quiz app reference code
│   └── miscellaneous_documents/ # Workflow docs & summaries
│
├── sdks/                     # SDK installations
│   └── flutter_sdk/          # Google Flutter SDK
│
├── credentials_sensitive/    # ⚠️ API keys & service account credentials
├── documents/                # Non-code documents
│   ├── academic_papers/      # University datesheets, exam papers
│   └── financial_records/    # Invoices & financial exports
│
├── archive/                  # Archived & superseded projects
│   ├── project_backups/      # ZIP backups of projects
│   ├── duplicate_versions/   # Earlier versions of active projects
│   └── build_artifacts/      # Compiled build outputs
│
├── templates/                # Reusable project templates
└── README.md                 # This file
```

---

## 🏷️ Naming Convention

| Rule | Example |
|------|---------|
| **All folders** use `snake_case` | `stock_inventory_android_kotlin` |
| **No numbered prefixes** | `web_development` not `01_Web-Development` |
| **No vague names** | `rentflow_pg_manager` not `New folder (3)` |
| **Names describe purpose** | `receipt_ocr_categorizer` |
| **Multi-version** projects use suffixes | `v1_gemini`, `v2_openrouter` |
| **Tech stack** in name when relevant | `_android_kotlin`, `_react_native` |

---

## 📏 Organization Rules

1. **Group by domain first**, then by technology:
   - `web_development/ecommerce/` groups all e-commerce projects regardless of stack
   - `mobile_apps/` groups all mobile projects regardless of platform

2. **Multi-version projects** stay together:
   - `crc_email_fetcher/v1_gemini/` and `crc_email_fetcher/v2_openrouter/`
   - `stock_inventory_android_kotlin/` and `stock_inventory_react_native/`

3. **Archive, don't delete**:
   - Superseded versions go to `archive/duplicate_versions/`
   - ZIP backups go to `archive/project_backups/`
   - Build artifacts go to `archive/build_artifacts/`

4. **Sensitive files** are isolated in `credentials_sensitive/`

5. **SDKs** (Flutter, etc.) live in `sdks/`, separate from project code

---

## 📚 Project Catalog

### Web Development (30+ Projects)

| Project | Folder | Stack |
|---------|--------|-------|
| ApnaStore E-Commerce | `web_development/ecommerce/apna_store_mern` | MERN, Tailwind |
| HoundCart E-Commerce | `web_development/ecommerce/hound_cart` | React, Node |
| MERN Marketplace | `web_development/ecommerce/mern_marketplace` | TypeScript, Vite |
| Gemini CLI Prototype | `web_development/ecommerce/gemini_cli_prototype` | React, Vite |
| Satya Sports Store | `web_development/ecommerce/satya_sports_store` | HTML, CSS, JS |
| FinSight Analytics | `web_development/finance/finsight_analytics` | Next.js, Prisma |
| Welth AI Finance (JS) | `web_development/finance/welth_ai_finance_platform_js` | Next.js 15, React 19 |
| Welth AI Finance (TS) | `web_development/finance/welth_ai_finance_platform_ts` | Next.js, TypeScript |
| PayPing Invoice App | `web_development/finance/payping_whatsapp_invoice` | MERN, WhatsApp API |
| TeamFlow Task Manager | `web_development/productivity/teamflow_task_management` | React, Express, MongoDB |
| Attendance System | `web_development/productivity/attendance_system` | React, Express |
| Task Management App | `web_development/productivity/task_management_app` | HTML, CSS, JS |
| VoiceBridge WebRTC | `web_development/communication/voicebridge_webrtc_meeting` | TypeScript, WebRTC, FastAPI |
| VoiceBridge Next.js | `web_development/communication/voicebridge_nextjs` | Next.js, TypeScript |
| LearnFun Kids | `web_development/education/learnfun_kids_app` | React, Vite |
| Quiz App | `web_development/education/quiz_app_interactive` | HTML, CSS, JS |
| VogueAR Try-On | `web_development/ar_marketplace/vogue_ar_tryon` | PWA, MediaPipe, Leaflet |
| PinBlog AI Automator | `web_development/content_automation/pinblog_ai_automator` | Next.js, Prisma, AI APIs |
| RentFlow PG Manager | `web_development/property_management/rentflow_pg_manager` | React, Vite |
| Twitter/X UI Clone | `web_development/ui_clones/twitter_x_clone_tailwind` | HTML, Tailwind |
| Dashboard Template | `web_development/web_tools/dashboard_template` | HTML, CSS, JS |
| DailyTools USA | `web_development/web_tools/dailytools_usa` | Next.js, TypeScript |
| Word Fixer | `web_development/web_tools/word_fixer` | HTML, CSS, JS |
| Flask Online Tools | `web_development/web_tools/flask_online_tools` | Python Flask, HTML |
| Oasis Internship | `web_development/static_websites/oasis_internship_projects` | HTML, CSS, JS |
| Warrior Fitness | `web_development/static_websites/warrior_fitness_landing` | HTML, CSS, JS |
| NextGen Gym | `web_development/static_websites/nextgen_gym_landing` | HTML, CSS, JS |
| Developer Portfolio | `web_development/static_websites/developer_portfolio` | HTML, CSS, JS |
| Next.js Clerk Starter | `web_development/static_websites/nextjs_clerk_auth_starter` | Next.js, Clerk |

### AI / Machine Learning (11 Projects)

| Project | Folder | Stack |
|---------|--------|-------|
| Vy Desktop Assistant | `ai_ml/ai_assistants/vy_assistant_desktop` | Python, Tkinter, OpenCV |
| Electron 3D Assistant | `ai_ml/ai_assistants/electron_3d_assistant` | Electron, Three.js/VRM |
| Godot 3D Assistant | `ai_ml/ai_assistants/godot_3d_assistant` | Python, Godot |
| LLM Fine-Tuning (LoRA) | `ai_ml/llm_fine_tuning` | PyTorch, HuggingFace |
| LLM 3D Character Gen | `ai_ml/llm_3d_generation` | Python, Blender, OpenRouter |
| ClipGenius AI Shorts | `ai_ml/ai_video_saas/clipgenius_shorts` | Next.js, FastAPI, Celery |
| AI Music Streaming | `ai_ml/ai_music_streaming` | Expo, FastAPI, Firebase |
| Receipt OCR Categorizer | `ai_ml/receipt_ocr_categorizer` | FastAPI, Tesseract, scikit-learn |
| HDF5/Keras Explorer | `ai_ml/hdf5_keras_explorer` | Python, Tkinter, h5py |
| AI Workflow Manager | `ai_ml/ai_workflow_manager` | TypeScript, GraphQL, Docker |
| AI Content Workshop | `ai_ml/ai_content_workshop` | Mixed AI media assets |

### Game Development (3 Projects)

| Project | Folder | Stack |
|---------|--------|-------|
| OpenGL 3D Game Engine | `game_development/opengl_3d_engine_cpp` | C++17/20, OpenGL, CMake |
| Avatar Engine (Raylib) | `game_development/avatar_engine_raylib` | C++, Raylib, CMake |
| Soulforge: Last Ember | `game_development/soulforge_web_rpg` | JavaScript, HTML5 Canvas |

### Mobile Apps (4 Projects)

| Project | Folder | Stack |
|---------|--------|-------|
| Stock Inventory (Android) | `mobile_apps/stock_inventory_android_kotlin` | Kotlin, Jetpack Compose |
| Stock Inventory (RN) | `mobile_apps/stock_inventory_react_native` | Expo, TypeScript, Firebase |
| MyStreamTV Camera | `mobile_apps/mystreamtv_camera_streaming` | Kotlin, C++, OBS |
| TentBill Pro Manager | `mobile_apps/tentbill_pro_manager` | HTML, Tailwind, Capacitor |

### Automation Tools (10 Projects)

| Project | Folder | Stack |
|---------|--------|-------|
| CRC Email Fetcher | `automation_tools/crc_email_fetcher` | Python, Gmail API (2 versions) |
| Download Speed Booster | `automation_tools/download_speed_booster` | Python Flask, Multithreading |
| File Sorter GUI | `automation_tools/file_sorter_gui` | Python, Tkinter |
| Jingle Lead Extractor | `automation_tools/jingle_lead_extractor` | Chrome Extension (Manifest V3) |
| Jingle Marketing | `automation_tools/jingle_leadgen_marketing` | Python, Gemini AI |
| n8n AI Workflow | `automation_tools/n8n_ai_architecture_workflow` | n8n JSON |
| Own AnyDesk | `automation_tools/own_anydesk_remote_desktop` | Node.js, WebRTC |
| PW Skills Scraper | `automation_tools/pw_skills_link_scraper` | Python |
| Screenshot to PDF | `automation_tools/screenshot_to_pdf` | Python, PIL |
| YouTube Downloader | `automation_tools/youtube_video_downloader` | Python, yt-dlp, Tkinter |

---

## 🔮 Future Recommendations

1. **Add `.gitignore`** to exclude `node_modules/`, `.env`, `__pycache__/`, `*.pyc`, `build/`, `dist/`, `.next/`, and credential files
2. **Add per-project `README.md`** for projects that lack documentation
3. **Move the Flutter SDK** out of this workspace to a dedicated SDK installation directory
4. **Externalize credentials** — use environment variables or a vault instead of JSON key files
5. **Clean up `archive/`** periodically — remove backups older than 6 months
6. **Consider a monorepo tool** (Nx, Turborepo) if the web projects share dependencies
7. **Add a `templates/` starter** for new projects to maintain consistency

---

> **Last organized:** July 2026
> **Total projects:** 60+
> **Languages:** Python, JavaScript, TypeScript, C, C++, Java, Kotlin, Dart, SQL, HTML/CSS
