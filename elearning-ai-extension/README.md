# eLearning AI Studio — VS Code Extension

AI-powered eLearning authoring inside VS Code. Reads your `CLAUDE.md` automatically and enforces ID standards, Bloom's taxonomy, 60 learning theories, xAPI grammar, SCORM compliance, and accessibility rules.

---

## Install (development mode)

1. Copy the `elearning-ai-extension` folder anywhere on your machine
2. Open VS Code → **Extensions** sidebar → `...` menu → **Install from VSIX** — OR:
3. Open the folder in VS Code, press **F5** to launch the Extension Development Host

---

## First-time setup

1. Open your `elearning-repo` in VS Code (the folder with `CLAUDE.md` in the root)
2. Open the **eLearning AI Studio** panel from the activity bar (left sidebar icon)
3. Click the provider badge (top right of panel) → runs **eLearning: Set API Keys**
4. Paste your API key for Anthropic, Gemini, or OpenAI
5. The status bar will confirm `✓ CLAUDE.md loaded`

---

## Quick actions

| Button | What it does |
|---|---|
| 📋 Generate Storyboard | Asks for course/module details, generates slides using CLAUDE.md template |
| 🎯 Write Objectives | Writes Bloom's-compliant LOs for any topic |
| 📝 Assessment Items | Generates MCQs with corrective and elaborative feedback |
| 🧠 Pick Theory | Recommends primary + secondary theory for your course |
| 📡 Validate xAPI | Checks open JSON file against Section 4 rules |
| 📦 Check SCORM | Checks open imsmanifest.xml against Section 5 rules |
| 🔍 Run PR Review | Runs full Section 7 protocol on the active file |

---

## Theory picker

Select any of the 60 learning theories from the dropdown before sending a prompt. The extension prepends the theory to your message so every output is grounded in that framework.

---

## Command palette

Open with `Ctrl+Shift+P` and search `eLearning:`:

- `eLearning: Generate Storyboard`
- `eLearning: Write Learning Objectives`
- `eLearning: Generate Assessment Items`
- `eLearning: Pick Learning Theory`
- `eLearning: Validate xAPI Statement`
- `eLearning: Check SCORM Manifest`
- `eLearning: Run PR Review`
- `eLearning: Set API Keys`

---

## Right-click context menu

- Right-click any `.json` file → **eLearning: Validate xAPI Statement**
- Right-click `imsmanifest.xml` → **eLearning: Check SCORM Manifest**
- Right-click any `.md` file → **eLearning: Generate Storyboard**

---

## Switching providers

Click the provider badge in the panel header, or run `eLearning: Set API Keys` from the command palette. Supported: **Anthropic** (claude-sonnet-4-6), **Gemini** (gemini-2.0-flash), **OpenAI** (gpt-4o).

---

## CLAUDE.md

The extension reads `CLAUDE.md` from the workspace root automatically on startup and whenever the file changes. All AI calls include the full CLAUDE.md as system context. If the file is missing, the status bar shows a warning.

---

## Review severity levels

All review outputs use:
- 🔴 `BLOCKER` — must fix before merge
- 🟡 `WARNING` — should fix
- 🔵 `SUGGESTION` — recommended improvement
