/** Local policy predicate; GitHub rulesets must independently enforce it. */
export function allowedPullRequest(base, head, sameRepository) {
 if (!sameRepository) return false;
 if (base === 'main') return head === 'dev';
 return base === 'dev' && typeof head === 'string' && /^(feature|fix|docs|ci|test|chore)\/[A-Za-z0-9][A-Za-z0-9._/-]*$/.test(head);
}
if (process.env.GITHUB_ACTIONS === 'true' && process.env.GITHUB_EVENT_NAME === 'pull_request') {
 const {readFile} = await import('node:fs/promises');
 const event = JSON.parse(await readFile(process.env.GITHUB_EVENT_PATH,'utf8'));
 const pr = event.pull_request;
 if (!allowedPullRequest(pr.base.ref,pr.head.ref,pr.base.repo.id===pr.head.repo.id)) {
  console.error('Pull request does not follow integration branch policy');
  process.exitCode=1;
 }
}
