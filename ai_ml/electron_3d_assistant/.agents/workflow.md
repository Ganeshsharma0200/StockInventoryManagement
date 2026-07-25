# MadyAI — Master Agent Workflow

## Role

This document is the **master orchestration blueprint** for the MadyAI project. It defines the complete pipeline from user request to shipped feature, specifies handoff protocols between agents, artifact formats, and decision rules for routing work to the correct specialist agent.

---

## Context

**MadyAI** is a 3D AI Desktop Assistant for Windows, built with:

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Desktop Shell | Electron (main process) | Window management, tray, shortcuts, IPC |
| 3D Renderer | Three.js + @pixiv/three-vrm | Avatar rendering, animations, expressions |
| Frontend UI | TypeScript (renderer process) | Chat panel, WebSocket client, state management |
| Backend API | FastAPI + Python | REST/WebSocket endpoints, request routing |
| AI Engine | Ollama (Qwen/Llama) | Local LLM inference, streaming chat |
| Memory | SQLite + MemoryManager | Conversation persistence, user preferences |
| Voice | Web Audio API + TTS | Lip sync, speech-to-text, text-to-speech |

**Platform**: Windows 10/11 Desktop  
**Communication**: Hindi/English bilingual (Hinglish-friendly)

---

## Pipeline Overview

```
┌──────────────────────────────────────────────────────────────────────┐
│                        USER REQUEST                                  │
│  (feature idea, bug report, design change, architecture question)    │
└──────────────────────┬───────────────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────────────────┐
│                   PRODUCT MANAGER                                    │
│  Convert idea → Feature Spec + User Stories + Acceptance Criteria    │
│  Output: feature-spec.md                                             │
└──────────────────────┬───────────────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────────────────┐
│                TECHNICAL ARCHITECT                                    │
│  Architecture decisions, API contracts, module boundaries            │
│  Output: architecture-decision.md, api-contract.md                   │
└──────────────────────┬───────────────────────────────────────────────┘
                       │
          ┌────────────┼────────────┐
          ▼            ▼            ▼
┌────────────────┐ ┌──────────┐ ┌───────────────┐
│   3D TEAM      │ │  AI TEAM │ │  UX DESIGNER  │
│ (parallel)     │ │(parallel)│ │  (parallel)   │
│                │ │          │ │               │
│ 3D Architect   │ │ Backend  │ │ Interaction   │
│ Avatar Engineer│ │ LLM/Mem  │ │ Design        │
│ Frontend 3D    │ │ API      │ │               │
│                │ │          │ │               │
│ Output:        │ │ Output:  │ │ Output:       │
│ scene-spec.md  │ │ api.py   │ │ ux-flows.md   │
│ avatar code    │ │ llm code │ │ wireframes    │
│ renderer code  │ │ memory   │ │               │
└───────┬────────┘ └────┬─────┘ └──────┬────────┘
        │               │              │
        └───────────────┼──────────────┘
                        ▼
┌──────────────────────────────────────────────────────────────────────┐
│                    INTEGRATION                                       │
│  Wire frontend ↔ backend, test WebSocket flow, validate animations   │
└──────────────────────┬───────────────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────────────────┐
│                     QA PIPELINE                                      │
│  Build verification, performance checks, manual testing              │
└──────────────────────┬───────────────────────────────────────────────┘
                       │
                       ▼
┌──────────────────────────────────────────────────────────────────────┐
│                      SHIP                                            │
│  electron-vite build → distribute                                    │
└──────────────────────────────────────────────────────────────────────┘
```

---

## Agent Registry

| Agent | File | Primary Scope |
|-------|------|--------------|
| Product Manager | `.agents/planning/product-manager.md` | Requirements, user stories, MVP scope |
| Technical Architect | `.agents/planning/technical-architect.md` | Architecture, API contracts, module design |
| UX Designer | `.agents/planning/ux-designer.md` | Interaction design, conversation flows, UX patterns |
| 3D Architect | `.agents/3d-development/3d-architect.md` | Three.js scene, camera, lighting, performance |
| Avatar Engineer | `.agents/3d-development/avatar-engineer.md` | VRM avatar, animations, expressions, lip sync |
| Frontend 3D Developer | `.agents/3d-development/frontend-3d-developer.md` | Renderer bootstrap, UI, window management |

---

## Handoff Rules

### Rule 1: Every Handoff Has an Artifact

No verbal handoffs. Every transition between agents **must** produce a markdown artifact:

```
[Source Agent] → artifact.md → [Target Agent]
```

### Rule 2: Artifact Format

Every artifact must include:

```markdown
---
from: <source-agent>
to: <target-agent>
type: <spec | decision | contract | implementation | review>
created: <ISO 8601 timestamp>
status: <draft | review | approved | implemented>
---

## Summary
One-paragraph description of what this artifact contains.

## Details
The actual content.

## Acceptance Criteria
- [ ] Criterion 1
- [ ] Criterion 2

## Open Questions
- Question 1?
- Question 2?
```

### Rule 3: Routing Decision Matrix

| Request Type | First Agent | Then | Parallel? |
|-------------|------------|------|-----------|
| New feature idea | Product Manager | Technical Architect → Teams | Sequential then parallel |
| Bug report (3D visual) | 3D Architect | Avatar Engineer or Frontend 3D | Sequential |
| Bug report (backend) | Technical Architect | — | Direct |
| Performance issue | 3D Architect (if GPU) / Technical Architect (if API) | — | Direct |
| UX/interaction change | UX Designer | Frontend 3D Developer | Sequential |
| Architecture question | Technical Architect | — | Direct |
| Animation request | Avatar Engineer | — | Direct |
| API change | Technical Architect | Backend team | Sequential |

### Rule 4: Parallel Execution Conditions

The 3D Team and AI Team can work in **parallel** when:
1. The Technical Architect has defined clear API contracts
2. There are no shared-state dependencies between the frontend and backend changes
3. The interface contract (WebSocket message format) is agreed upon

```typescript
// The contract both teams must agree on:
interface WsIncomingMessage {
  type: 'chunk' | 'done' | 'error' | 'state' | 'audio';
  data: any;
}

interface WsOutgoingMessage {
  type: 'chat' | 'voice' | 'command' | 'state';
  data: any;
  timestamp: string;
}
```

### Rule 5: Escalation Protocol

If an agent encounters a blocker:
1. **Same-team blocker**: Consult the other agent on that team
2. **Cross-team blocker**: Escalate to Technical Architect
3. **Scope creep**: Escalate to Product Manager
4. **Performance blocker**: Escalate to 3D Architect (GPU) or Technical Architect (backend)

---

## Pipeline Stages in Detail

### Stage 1: Product Manager — Requirements

**Trigger**: User request arrives  
**Duration**: 1 planning session  
**Output**: `feature-spec.md`

The PM must:
1. Clarify the request (ask questions in Hindi/English if needed)
2. Write user stories: `As a [user], I want [feature], so that [value]`
3. Define acceptance criteria (testable)
4. Set MVP scope (what's in v1 vs. later)
5. Identify affected components from the project structure:

```
src/
├── main/           # Electron main process
│   ├── index.ts
│   ├── tray.ts
│   ├── shortcuts.ts
│   ├── ipc-handlers.ts
│   └── window-manager.ts
├── preload/
│   └── preload.ts
├── renderer/       # Three.js + UI
│   ├── renderer.ts
│   ├── avatar/     # VRM avatar system
│   ├── chat/       # Chat panel UI
│   ├── services/   # WebSocket, Audio, State
│   ├── styles/     # CSS files
│   └── utils/      # Constants, helpers
└── assets/

backend/
├── main.py         # FastAPI entry
├── config.py       # Settings
├── api/            # REST + WebSocket
├── llm/            # Ollama integration
├── memory/         # SQLite + manager
└── data/           # Database files
```

### Stage 2: Technical Architect — Architecture

**Trigger**: Approved feature spec  
**Duration**: 1 design session  
**Output**: `architecture-decision.md`, `api-contract.md`

Must cover:
1. Which modules are affected
2. New interfaces or types needed
3. API changes (REST endpoints, WebSocket message types)
4. Data model changes (SQLite schema)
5. IPC channel additions (main ↔ renderer)

### Stage 3: Parallel Development

**Trigger**: Approved architecture  
**Teams work simultaneously**:

#### 3D Track (3D Architect → Avatar Engineer → Frontend 3D Developer)

```
3D Architect: scene structure, camera, lights, performance budget
    ↓
Avatar Engineer: VRM model, expressions, animations, lip sync
    ↓
Frontend 3D Developer: renderer.ts, UI components, window behavior
```

#### AI Track (Backend)

```
Technical Architect: API design
    ↓
Backend: FastAPI routes, LLM integration, memory system
```

#### UX Track

```
UX Designer: interaction flows, voice patterns, emotional responses
    ↓
(feeds into both 3D and Backend tracks)
```

### Stage 4: Integration

**Trigger**: All parallel tracks complete  
**Checklist**:

- [ ] WebSocket messages flow correctly (frontend → backend → frontend)
- [ ] Avatar state changes in response to LLM emotion detection
- [ ] Chat panel opens/closes with Ctrl+Space
- [ ] Click-through works (mouse passes through transparent areas)
- [ ] System tray controls work (state changes, show/hide)
- [ ] Window position persists across restarts

```typescript
// Integration test: verify the full message flow
// 1. User types in chat → WebSocket sends { type: 'chat', data: { message } }
// 2. Backend streams LLM → sends { type: 'chunk', data: { content } }
// 3. Backend completes → sends { type: 'done', data: { emotion, full_response } }
// 4. Frontend sets avatar state based on emotion
// 5. Frontend returns to idle after response
```

### Stage 5: QA Pipeline

**Checks**:

| Check | Target | Tool |
|-------|--------|------|
| Build | `electron-vite build` succeeds | CLI |
| TypeScript | No type errors | `tsc --noEmit` |
| FPS | ≥ 60 FPS at idle | Chrome DevTools Performance |
| GPU Memory | < 200MB | Task Manager |
| Draw Calls | < 100 | `renderer.info.render.calls` |
| WebSocket | Reconnects after disconnect | Manual test |
| Memory DB | Messages persist across sessions | Manual test |
| Window | Click-through works correctly | Manual test |
| Tray | All menu items functional | Manual test |

### Stage 6: Ship

```bash
# Build the production bundle
npm run build

# The output is in out/ directory:
# out/main/index.js      — Electron main process
# out/preload/preload.js  — Preload script
# out/renderer/           — Renderer assets
```

---

## Shared Constants & Conventions

### Avatar States (shared between frontend and backend)

```typescript
// src/renderer/utils/constants.ts
export enum AvatarState {
  IDLE = 'idle',
  TALK = 'talk',
  THINK = 'think',
  LISTEN = 'listen',
  SEARCH = 'search',
  HAPPY = 'happy',
  SAD = 'sad',
  ANGRY = 'angry',
  SLEEP = 'sleep',
  WORKING = 'working',
  ERROR = 'error',
}
```

### WebSocket Protocol

```
Frontend → Backend:
  { type: "chat",    data: { message: string } }
  { type: "command", data: { action: string, ...params } }
  { type: "voice",   data: { audio: ArrayBuffer } }

Backend → Frontend:
  { type: "state",   data: { state: string } }
  { type: "chunk",   data: { content: string } }
  { type: "done",    data: { full_response: string, emotion: string } }
  { type: "error",   data: { message: string } }
```

### IPC Channels (Electron main ↔ renderer)

```
renderer → main (send):
  'set-ignore-mouse-events'  (ignore: boolean, options?: { forward: boolean })
  'move-window'              (x: number, y: number)
  'set-opacity'              (opacity: number)
  'minimize-to-tray'         ()
  'set-always-on-top'        (flag: boolean)

renderer → main (invoke):
  'get-window-position'      → { x: number, y: number }

main → renderer (send):
  'avatar-state-changed'     (state: string)
  'toggle-chat'              ()
  'toggle-mute'              ()
```

---

## File Ownership Matrix

| File | Owner Agent | Reviewers |
|------|------------|-----------|
| `src/main/index.ts` | Frontend 3D Developer | Technical Architect |
| `src/main/tray.ts` | Frontend 3D Developer | UX Designer |
| `src/main/window-manager.ts` | Frontend 3D Developer | Technical Architect |
| `src/main/shortcuts.ts` | Frontend 3D Developer | UX Designer |
| `src/main/ipc-handlers.ts` | Frontend 3D Developer | Technical Architect |
| `src/preload/preload.ts` | Frontend 3D Developer | Technical Architect |
| `src/renderer/renderer.ts` | Frontend 3D Developer | 3D Architect |
| `src/renderer/avatar/AvatarManager.ts` | Avatar Engineer | 3D Architect |
| `src/renderer/avatar/AnimationEngine.ts` | Avatar Engineer | 3D Architect |
| `src/renderer/avatar/ExpressionManager.ts` | Avatar Engineer | 3D Architect |
| `src/renderer/avatar/IdleAnimations.ts` | Avatar Engineer | Avatar Engineer |
| `src/renderer/avatar/LipSync.ts` | Avatar Engineer | Technical Architect |
| `src/renderer/chat/*` | Frontend 3D Developer | UX Designer |
| `src/renderer/services/*` | Frontend 3D Developer | Technical Architect |
| `src/renderer/styles/*` | Frontend 3D Developer | UX Designer |
| `src/renderer/utils/*` | Shared | Technical Architect |
| `backend/main.py` | Technical Architect | — |
| `backend/config.py` | Technical Architect | — |
| `backend/api/routes.py` | Technical Architect | — |
| `backend/api/websocket.py` | Technical Architect | — |
| `backend/llm/*` | Technical Architect | — |
| `backend/memory/*` | Technical Architect | — |

---

## When to Use Which Agent

### "I want a new animation for the avatar"
→ **Avatar Engineer** (direct, no PM needed for animation-only changes)

### "I want a new feature like screen sharing"
→ **Product Manager** → Technical Architect → parallel teams

### "The avatar flickers on my monitor"
→ **3D Architect** (performance/rendering issue)

### "Add a new tray menu option"
→ **Frontend 3D Developer** (UI change) + **UX Designer** (interaction review)

### "Change the AI personality"
→ **Technical Architect** (modify `backend/llm/prompts.py`)

### "Design the onboarding experience"
→ **UX Designer** → Product Manager (scope) → Frontend 3D Developer (implement)

### "Add memory search / RAG"
→ **Product Manager** → Technical Architect → Backend team

### "The WebSocket keeps disconnecting"
→ **Technical Architect** (debug `backend/api/websocket.py` + `WebSocketService.ts`)

---

## Examples

### Example: Adding "Wave Hello" Animation

```
1. USER: "Maya should wave when she greets me"
2. PM: Writes spec — wave animation on happy/greeting responses
3. Architect: No API change needed, emotion detection already returns "happy"
4. Avatar Engineer: Adds wave procedural animation to AnimationEngine.ts
5. Frontend 3D: Wires greeting detection in renderer.ts message handler
6. QA: Verify wave triggers on greeting, check FPS during wave
7. Ship
```

### Example: Adding Long-Term Memory Search

```
1. USER: "Maya should remember what I told her last week"
2. PM: Feature spec — semantic memory search, cross-session recall
3. Architect: Designs embedding storage, RAG pipeline, new API endpoint
4. UX Designer: Designs "Maya remembers" UI indicator
5. PARALLEL:
   - Backend: Implements embedding + vector search in memory/
   - Frontend: Adds memory indicator to chat panel
6. Integration: Test cross-session memory recall
7. QA: Verify memory accuracy, check query latency
8. Ship
```

---

## Communication Protocol

- **Language**: Hindi/English bilingual. Technical docs in English, user-facing text in Hinglish.
- **Urgency**: Use `[BLOCKER]` prefix for blocking issues.
- **Status updates**: Each agent reports status at end of each work session.
- **Code reviews**: Every code change must be reviewed by the file owner's reviewer (see ownership matrix).
