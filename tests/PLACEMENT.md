# Placement checks

The learner must be able to skip familiar lessons, continue at the recommended lesson and retain earlier work. Applying a placement must never create a completed lesson, a streak day or a review due date. A weaker retake must not move the learner back. Only an explicit reset removes the placement.

The scoring entry point is `outcome` in [placement.js](../public/placement.js). [placement.test.js](placement.test.js) covers all 378 reachable German score prefixes, including the 3/5 and 4/5 boundary, seven target positions and advancement through each opening stage. It also checks the other courses, desktop API and backup behavior.

Run the suite from the repository root with Node 24 or newer.

```sh
node --test tests/*.test.js
```

With the verify-invariants skill installed, run the additional state check from PowerShell.

```powershell
node tests/placement-invariants.mjs "$HOME/.agents/skills/verify-invariants/scripts/explore.mjs"
```

[The model](placement-invariants.mjs) calls the production `localRequest` in [phone.js](../public/phone.js) with simulated storage and the production `analyze` in [core.js](../public/core.js). Each action checks the next German lesson, the original completed lesson, the bookmark and an independent Spanish placement. The model covers a basic result, an advanced result, language switching, confirmation, cancellation, write failure, retry, reload, one advanced lesson and reset. It does not simulate simultaneous tabs or native process termination.

The 1.7 check covered 96 states and 340 transitions with limits of 500 and 2,500. It reached advanced placement, the next advanced lesson, a successful retry and reset after progress. Both disposable faults were detected. Awarding credit for a skipped lesson failed on advanced then confirm. Discarding the saved placement failed on advanced then confirm then reload. Both traces passed without the injected fault.

These checks verify routing and storage. Establishing how well a score predicts real language ability requires separate learner trials.
