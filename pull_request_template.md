## PR summary

<!-- Describe what this PR changes. Be specific: which module, which slides, what was added/changed/fixed. -->

**Course slug**: <!-- e.g. fractal-ml-foundations-v2 -->  
**Module(s) affected**: <!-- e.g. Module 03 — Model Evaluation -->  
**Change type**: <!-- New content | Revision | Bug fix | QA remediation | Asset update | SCORM/xAPI update -->  
**Brief reference**: <!-- Link to client brief or Jira ticket -->  
**SME sign-off received**: <!-- Yes / No / Not required -->  

---

## Files changed

<!-- List the key files in this PR and what changed in each. -->

| File | Change |
|---|---|
| | |

---

## ID quality checklist

> Complete before requesting review. Claude Code will also run this automatically.

- [ ] Every slide in changed storyboard files has a mapped LO code
- [ ] All learning objectives use revised Bloom's verbs (not "understand" or "know")
- [ ] No compound objectives (no "and" joining two verbs)
- [ ] All assessment items align to stated LOs
- [ ] Correct and incorrect feedback text is present for every quiz item
- [ ] Narration reading level ≤ Flesch-Kincaid Grade 10
- [ ] On-screen text reading level ≤ Flesch-Kincaid Grade 8
- [ ] No placeholder text (Lorem Ipsum, TBD, PLACEHOLDER) in any changed file
- [ ] All statistics and technical claims are cited or flagged `[NEEDS SME VERIFICATION]`

---

## xAPI checklist

> Complete only if xAPI statement files were changed.

- [ ] All verb IDs use ADL vocab URIs (`https://adlnet.gov/expapi/verbs/{verb}`)
- [ ] No custom verbs without documentation in the PR description
- [ ] Actor objects contain `objectType`, `name`, and `mbox`
- [ ] Activity IDs follow the `https://{client-domain}/xapi/activities/{course-slug}/{id}` pattern
- [ ] `score.scaled` values are floats between 0.0 and 1.0
- [ ] Duration values use ISO 8601 format (e.g. `PT1H23M45S`)
- [ ] `completion` and `success` are booleans, not strings

---

## SCORM checklist

> Complete only if SCORM package or manifest files were changed.

- [ ] Target SCORM version is confirmed (1.2 / 2004 3rd ed / 2004 4th ed)
- [ ] All required CMI fields are set for the target version
- [ ] `lesson_status` / `completion_status` handles all states (pass / fail / incomplete / not attempted)
- [ ] `masteryScore` matches the pass mark in the client brief
- [ ] imsmanifest identifiers are unique within the package
- [ ] No broken `href` references in the manifest
- [ ] `adlcp:scormtype` is `"sco"` for SCOs and `"asset"` for non-tracked resources
- [ ] Package tested in target LMS (or noted as untested with reason)

---

## Accessibility checklist

> Complete if any content, interaction, or media files were changed.

- [ ] All new images have descriptive alt text, or `alt=""` if decorative
- [ ] New video files have a caption file (`.srt` or `.vtt`) referenced
- [ ] No information is conveyed by colour alone
- [ ] No new timed interactions without learner controls (pause / extend / disable)
- [ ] New acronyms are defined on first use within the module
- [ ] Contrast ratios meet WCAG 2.1 AA (4.5:1 body text, 3:1 large text)

---

## File and naming conventions

- [ ] All new files use kebab-case
- [ ] File names follow `{course-slug}-{type}-{descriptor}.{ext}` pattern
- [ ] No files added directly to `/scorm-packages/` except final ZIP exports
- [ ] Storyboard slides follow the required Markdown slide template

---

## What reviewers should focus on

<!-- Tell your reviewer where to spend time. Flag anything you are unsure about. -->

---

## Known issues / deferred items

<!-- List anything that is intentionally not fixed in this PR and why. Link a follow-up ticket if one exists. -->

---

## Claude Code review instructions

<!-- This section is read by Claude Code when running automated PR review. Do not remove it. -->

```
@claude review this PR against CLAUDE.md.
Run the full PR review protocol from Section 7.
Report all findings as BLOCKER / WARNING / SUGGESTION.
Check every changed .md storyboard file against the slide template in Section 2.3.
Check every changed .json file against the xAPI grammar in Section 4.
Check any changed imsmanifest.xml against the SCORM rules in Section 5.
Do not approve if any BLOCKER is present.
```
