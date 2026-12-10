// Claim rules for the board, as pure functions so they can be tested.
// The GitHub workflow (github/workflows/claims.yml) feeds these real data and acts on the answer.

export const CLAIM_HOURS = 72;
export const COOLDOWN = { rejected: 3, days: 30, pauseDays: 7 };
const MARKER = /<!-- claim:([A-Za-z0-9-]+):(\d{4}-\d{2}-\d{2}T[\d:.]+Z) -->/;

export function claimMarker(login, at) {
  return `<!-- claim:${login}:${at} -->`;
}

export function readMarker(text) {
  const m = String(text ?? '').match(MARKER);
  return m ? { login: m[1], at: m[2] } : null;
}

// command: the first line of the comment, trimmed. Only exact commands count,
// so text pasted into a comment by someone's agent can't trigger anything.
export function decideClaim({ command, commenter, issue, openClaims = 0, rejectedRecently = 0, now = new Date() }) {
  const labels = new Set(issue.labels ?? []);
  if (!['/claim', '/unclaim'].includes(command)) return { action: 'ignore' };
  if (issue.state !== 'open' || !labels.has('community-task')) return { action: 'ignore' };

  if (command === '/unclaim') {
    if (!(issue.assignees ?? []).includes(commenter)) return { action: 'ignore' };
    return { action: 'release', message: `Released. Thanks @${commenter}, it's back on the board.` };
  }

  if (labels.has('advisory-only')) {
    return { action: 'refuse', message: 'This one is reported through a private security advisory, so there is nothing to claim. See the task for how.' };
  }
  if ((issue.assignees ?? []).length) {
    return { action: 'refuse', message: `Already claimed by @${issue.assignees[0]}. Claims lapse after ${CLAIM_HOURS} hours with no draft PR, so check back.` };
  }
  if (openClaims > 0) {
    return { action: 'refuse', message: `@${commenter} you already hold a claim. One at a time: finish it or /unclaim it first.` };
  }
  if (rejectedRecently >= COOLDOWN.rejected) {
    return {
      action: 'refuse',
      message: `@${commenter} ${rejectedRecently} of your PRs closed unmerged in the last ${COOLDOWN.days} days, so claims are paused for ${COOLDOWN.pauseDays} days. Use the time to read the evals.`,
    };
  }
  const at = now.toISOString();
  const due = new Date(now.getTime() + CLAIM_HOURS * 3600 * 1000).toISOString().slice(0, 16).replace('T', ' ');
  return {
    action: 'assign',
    message: `${claimMarker(commenter, at)}\nClaimed by @${commenter}. Open a draft PR by ${due} UTC or the claim lapses. Run \`npm run eval -- <task id>\` before you ask for review.`,
  };
}

// claims: [{ number, assignee, claimedAt, hasOpenPr }]
export function expiredClaims(claims, now = new Date(), hours = CLAIM_HOURS) {
  const cutoff = now.getTime() - hours * 3600 * 1000;
  return claims.filter((c) => c.assignee && !c.hasOpenPr && c.claimedAt && Date.parse(c.claimedAt) < cutoff).map((c) => c.number);
}
