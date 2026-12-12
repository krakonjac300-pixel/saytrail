Token cost unavailable. Zero values in this generated report are placeholders.

# Graph Report - research  (2026-12-12)

## Corpus Check
- Corpus is ~946 words - fits in a single context window. You may not need a graph.

## Summary
- 96 nodes · 120 edges · 10 communities
- Extraction: 89% EXTRACTED · 10% INFERRED · 1% AMBIGUOUS · INFERRED: 12 edges (avg confidence: 0.82)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Exercise selection and recall
- Activity and social goals
- Placement and lesson design
- Course catalog evidence
- Publication and rights review
- Saytrail accountability measures
- Reminder scheduling
- Email and preferences
- Push selection experiments
- Multi user delivery

## God Nodes (most connected - your core abstractions)
1. `Duolingo product investigation` - 16 edges
2. `Published comeback service` - 8 edges
3. `Proposed Saytrail learning loop` - 7 edges
4. `Proposed Saytrail reminder loop` - 7 edges
5. `Documented onboarding` - 6 edges
6. `Spaced repetition` - 6 edges
7. `Documented progress measures` - 6 edges
8. `Publication checks` - 6 edges
9. `Observed target choice` - 5 edges
10. `44 target languages` - 5 edges

## Surprising Connections (you probably didn't know these)
- `Observed target choice` --references--> `Observed registration entry`  [EXTRACTED]
  findings.md → captures.md
- `Observed target choice` --cites--> `REA capture ledger`  [EXTRACTED]
  findings.md → captures.md
- `Observed course selector` --references--> `Base language selector`  [EXTRACTED]
  captures.md → findings.md
- `Observed course selector` --references--> `Public learner counts`  [EXTRACTED]
  captures.md → findings.md
- `Observed target choice` --references--> `Observed course selector`  [EXTRACTED]
  findings.md → captures.md

## Hyperedges (group relationships)
- **Reminder recalculation after a lesson** ,  findings_published_comeback_service, findings_lesson_completion, findings_learner_state, findings_per_learner_reminder_schedule [EXTRACTED 1.00]
- **Independent measures of Saytrail learning** ,  findings_phrase_coverage, findings_daily_activity, findings_first_try_delayed_recall [EXTRACTED 1.00]
- **Saytrail opt in and delivery controls** ,  findings_local_time_opt_in, findings_reminder_suppression_after_practice, findings_opt_out_and_delivery_state [EXTRACTED 1.00]

## Communities (10 total, 0 thin omitted)

### Community 0 - "Exercise selection and recall"
Cohesion: 0.12
Nodes (19): Birdbrain difficulty matching, Delayed review, Duolingo annual filing, Duolingo Max article, Duolingo personalization article, Duolingo product investigation, Durable recall, Exercise progression (+11 more)

### Community 1 - "Activity and social goals"
Cohesion: 0.17
Nodes (12): Consecutive active days, Course score to 160, Daily accountability, Documented progress measures, Duolingo score guide, Duolingo streak design, Friend streak design, Friend streaks and peer nudges (+4 more)

### Community 2 - "Placement and lesson design"
Cohesion: 0.20
Nodes (11): Communication goals, Corrective retries, Documented onboarding, Duolingo learner guide, Earlier lessons and grammar, Equal time randomized comparison, Placement test, Proposed Saytrail learning loop (+3 more)

### Community 3 - "Course catalog evidence"
Cohesion: 0.24
Nodes (10): Observed course selector, Observed registration entry, REA capture ledger, 44 target languages, Base language selector, Cantonese and Shanghainese from Chinese, Catalan and Guaraní from Spanish, Independent web course matrix (+2 more)

### Community 4 - "Publication and rights review"
Cohesion: 0.25
Nodes (9): Constructed language review, Original illustrations and exercises, Privacy and messaging rules, Publication checks, Saytrail design decisions, Trademark clearance, US Copyright Office guidance, USPTO clearance guidance (+1 more)

### Community 5 - "Saytrail accountability measures"
Cohesion: 0.25
Nodes (9): Daily activity, First try delayed recall, Local time opt in, Phrase coverage, Practice after a prompt, Proposed Saytrail reminder loop, Reminder suppression after practice, Return to next useful action (+1 more)

### Community 6 - "Reminder scheduling"
Cohesion: 0.32
Nodes (8): Due reminder scanner, Duolingo database engineering, Historical 23.5 hour heuristic, Learner state, Optimistic locking, Per learner reminder schedule, Published comeback service, Retention interview transcript

### Community 7 - "Email and preferences"
Cohesion: 0.29
Nodes (7): Communication opt outs, Duolingo privacy notice, Localized annual recap, Opt out and delivery state, Personalized email, Unverified email delivery pipeline, Year in Review production

### Community 8 - "Push selection experiments"
Cohesion: 0.33
Nodes (6): Eligible template normalization, Historical push selection, KDD 2020 notification paper, Lesson completion, Lesson within two hours, Recent repeat penalty

### Community 9 - "Multi user delivery"
Cohesion: 0.40
Nodes (5): Account verification, Bounce suppression, Cohort testing, Durable background infrastructure, Future multi user delivery

## Ambiguous Edges - Review These
- `Per learner reminder schedule` → `Historical 23.5 hour heuristic`  [AMBIGUOUS]
  findings.md · relation: conceptually_related_to

## Knowledge Gaps
- **20 isolated node(s):** `Independent web course matrix`, `Duolingo annual filing`, `Duolingo learner guide`, `Section navigation guide`, `Duolingo personalization article` (+15 more)
  These have ≤1 connection - possible missing edges or undocumented components.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **What is the exact relationship between `Per learner reminder schedule` and `Historical 23.5 hour heuristic`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **Why does `Duolingo product investigation` connect `Exercise selection and recall` to `Activity and social goals`, `Placement and lesson design`, `Course catalog evidence`, `Publication and rights review`, `Reminder scheduling`, `Email and preferences`, `Push selection experiments`?**
  _High betweenness centrality (0.730) - this node is a cross-community bridge._
- **Why does `Saytrail design decisions` connect `Publication and rights review` to `Exercise selection and recall`, `Placement and lesson design`, `Saytrail accountability measures`?**
  _High betweenness centrality (0.313) - this node is a cross-community bridge._
- **Why does `Proposed Saytrail reminder loop` connect `Saytrail accountability measures` to `Multi user delivery`, `Publication and rights review`, `Email and preferences`?**
  _High betweenness centrality (0.171) - this node is a cross-community bridge._
- **What connects `Public learner counts`, `Catalan and Guaraní from Spanish`, `Cantonese and Shanghainese from Chinese` to the rest of the system?**
  _44 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Exercise selection and recall` be split into smaller, more focused modules?**
  _Cohesion score 0.11695906432748537 - nodes in this community are weakly interconnected._