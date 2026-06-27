# 🧠 AI-Assisted eLearning with Authoring Guardrails

A repository-level system instruction file (`CLAUDE.md`) and Pull Request template that gives AI agents (like Claude Code and Claude AI) a permanent, strict memory of professional Instructional Design standards.

Transform your AI from a generic text generator into a rigorous, compliant Instructional Design assistant—all without writing complex code or prompt-engineering every single chat.

## ✨ Features

🎯 **Pedagogical Rigor**
Automatically enforces revised Bloom's Taxonomy rules (refuses weak verbs like "understand" or "know") and maps content to 60 structured learning theories and Gagné's Nine Events.

🛡️ **Anti-Hallucination Guardrails**
Strict protocols prevent the AI from inventing data. Any generated statistics or citations are automatically flagged with `[NEEDS SME VERIFICATION]`.

📦 **Technical & LMS Compliance**
Ensures flawless xAPI statement grammar, SCORM 1.2 and 2004 CMI fields, and masteryScore validation right out of the box. 

♿ **Baked-in Accessibility (WCAG 2.1 AA)**
Proactively enforces alt text requirements, closed caption checks, color contrast standards, and keyboard navigation limits on all storyboards and scripts.

🔍 **Automated QA Auditor**
Includes a Pull Request (PR) review protocol that categorizes storyboard, script, or manifest deviations as `BLOCKER`, `WARNING`, or `SUGGESTION` before merging.

---

## 🛠️ Getting Started

### 1. The Core File
Simply drop the `CLAUDE.md` file directly into the root folder of your eLearning project. 

### 2. How to Use It
If you are using Claude Code or Claude's project knowledge features, the AI will automatically read this file before generating or reviewing any content. You do not need to reference it in your prompts. 

When you open your project, your AI already knows:
* Your folder structures and naming conventions (kebab-case).
* Your required reading levels (Flesch-Kincaid Grade 10 for narration).
* How to format Markdown storyboards.

---

## 💻 Example Workflows

Here is what happens when you use this system in your daily ID workflow:

**The Prompt:** *"Write three objectives about cybersecurity using the verb 'understand'."*
**The AI's Response:** Refuses the verb "understand" based on Section 3.2, and outputs three measurable objectives using revised Bloom's taxonomy.

**The Prompt:** *"Generate an xAPI statement for a course completion."*
**The AI's Response:** Builds the full JSON structure with the correct ADL verb URIs, but inserts `[NEEDS CLIENT DOMAIN]` instead of hallucinating fake URLs.

---

## 📂 Repository Structure

├── CLAUDE.md               # The core system instructions for the AI
├── .github/
│   └── PULL_REQUEST_TEMPLATE.md  # Automated QA checklist for peer/AI review
└── README.md               # You are here

---

## 🤝 Contributing

This framework is designed for the modern "Learning-as-Code" workflow. If you have suggestions for new theoretical frameworks, better SCORM handling, or updated accessibility checks, feel free to open an issue or submit a pull request!

---

## 📜 License

This project is open-source and free to adapt for your own instructional design and eLearning development workflows.