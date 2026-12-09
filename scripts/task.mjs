#!/usr/bin/env node
// Task workflow helper: keeps issues, branches, PRs and the project board in step.
// Usage: node scripts/task.mjs <command> [args]   (run with no args for help)
// Needs the GitHub CLI (gh), logged in with the "project" scope.

import { execFileSync } from 'node:child_process';

const OWNER = 's3731804';
const REPO = 's3731804/ai-property-search';
const PROJECT = '2';
const MILESTONE = 'MVP';
const TRACKS = { a: 'A: Chat & profile', b: 'B: Search & ranking', shared: 'Shared' };

const HELP = `Task workflow helper

  new "<title>" --track a|b|shared [--epic N] [--label name ...] [--body "text"]
      Create a task issue, attach it to its epic, and add it to the board (Todo).
  start N [--type feat|fix|chore|docs]
      Assign it to you, move it to In Progress, and create its branch from main.
  review N [--draft]
      Push the branch, open a PR that closes the issue, and move it to In Review.
  track N a|b|shared
      Set an issue's track on the board.
  board [--track a|b|shared] [--mine]
      List open board items by status.

Merging the PR closes the issue, and the board moves it to Done.`;

function gh(args, { json = false } = {}) {
  const out = execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
  return json ? JSON.parse(out) : out;
}

function git(...args) {
  return execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'inherit'] }).trim();
}

function parse(argv) {
  const pos = [];
  const opts = { label: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith('--')) { pos.push(a); continue; }
    const key = a.slice(2);
    const next = argv[i + 1];
    const value = next === undefined || next.startsWith('--') ? true : (i++, next);
    if (key === 'label') opts.label.push(value);
    else opts[key] = value;
  }
  return { pos, opts };
}

function fail(msg) {
  console.error(msg);
  process.exit(1);
}

function trackName(key) {
  const name = TRACKS[String(key).toLowerCase()];
  if (!name) fail(`Unknown track "${key}". Use a, b or shared.`);
  return name;
}

let boardCache;
function board() {
  if (boardCache) return boardCache;
  const id = gh(['project', 'view', PROJECT, '--owner', OWNER, '--format', 'json', '--jq', '.id']);
  const fields = gh(['project', 'field-list', PROJECT, '--owner', OWNER, '--format', 'json'], { json: true }).fields;
  const field = (name) => fields.find((f) => f.name === name) || fail(`Board has no "${name}" field.`);
  boardCache = { id, status: field('Status'), track: field('Track') };
  return boardCache;
}

// Adding an issue that's already on the board just returns its existing item id.
function boardItem(number) {
  const url = `https://github.com/${REPO}/issues/${number}`;
  return gh(['project', 'item-add', PROJECT, '--owner', OWNER, '--url', url, '--format', 'json', '--jq', '.id']);
}

function setField(itemId, field, optionName) {
  const option = field.options.find((o) => o.name === optionName) || fail(`No "${optionName}" option in ${field.name}.`);
  gh(['project', 'item-edit', '--id', itemId, '--project-id', board().id,
    '--field-id', field.id, '--single-select-option-id', option.id]);
}

// Up to ~40 characters, cut at a word boundary.
function slug(title) {
  const words = title.toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
  let out = words.shift() || 'task';
  for (const w of words) {
    if (out.length + 1 + w.length > 40) break;
    out += `-${w}`;
  }
  return out;
}

const commands = {
  new({ pos, opts }) {
    const title = pos[0] || fail('Give a title: new "<title>" --track a|b|shared');
    if (!opts.track) fail('Give a track: --track a|b|shared');
    const track = trackName(opts.track);
    const epicLine = opts.epic ? `Part of #${opts.epic}\n\n` : '';
    const body = `${epicLine}## What\n${opts.body === true || !opts.body ? '' : opts.body}\n\n## Done when\n- [ ] \n`;
    const labels = ['task', ...opts.label].join(',');
    const url = gh(['issue', 'create', '-R', REPO, '--title', title, '--label', labels,
      '--milestone', MILESTONE, '--body', body]);
    const number = url.split('/').pop();
    if (opts.epic) {
      const id = gh(['api', `repos/${REPO}/issues/${number}`, '--jq', '.id']);
      gh(['api', '-X', 'POST', `repos/${REPO}/issues/${opts.epic}/sub_issues`, '-F', `sub_issue_id=${id}`, '--silent']);
    }
    const item = boardItem(number);
    setField(item, board().status, 'Todo');
    setField(item, board().track, track);
    console.log(`#${number} created (${track}${opts.epic ? `, under #${opts.epic}` : ''}): ${url}`);
  },

  start({ pos, opts }) {
    const n = pos[0] || fail('Give an issue number: start N');
    const issue = gh(['issue', 'view', n, '-R', REPO, '--json', 'title,labels,state'], { json: true });
    if (issue.state !== 'OPEN') fail(`#${n} is ${issue.state.toLowerCase()}.`);
    if (git('status', '--porcelain')) fail('You have uncommitted changes. Commit or stash them first.');
    const labels = issue.labels.map((l) => l.name);
    const type = opts.type || (labels.includes('bug') ? 'fix' : labels.includes('docs') ? 'docs' : 'feat');
    const branch = `${type}/${n}-${slug(issue.title)}`;
    gh(['issue', 'edit', n, '-R', REPO, '--add-assignee', '@me']);
    setField(boardItem(n), board().status, 'In Progress');
    git('fetch', 'origin', 'main');
    git('switch', '-c', branch, 'origin/main');
    console.log(`#${n} In Progress, on branch ${branch}`);
  },

  review({ pos, opts }) {
    const n = pos[0] || fail('Give an issue number: review N');
    const branch = git('branch', '--show-current');
    if (branch === 'main') fail('You are on main. Switch to the issue branch first.');
    const commits = git('log', 'origin/main..HEAD', '--format=- %s');
    if (!commits) fail('No commits on this branch yet.');
    const title = gh(['issue', 'view', n, '-R', REPO, '--json', 'title', '--jq', '.title']);
    git('push', '-u', 'origin', branch);
    const args = ['pr', 'create', '-R', REPO, '--head', branch, '--title', title,
      '--body', `Closes #${n}\n\n## What changed\n${commits}\n\n## How to test\n`];
    if (opts.draft) args.push('--draft');
    const url = gh(args);
    setField(boardItem(n), board().status, 'In Review');
    console.log(`#${n} In Review: ${url}\nAdd "How to test" to the PR, then ask your partner to review.`);
  },

  track({ pos }) {
    const [n, key] = pos;
    if (!n || !key) fail('Usage: track N a|b|shared');
    setField(boardItem(n), board().track, trackName(key));
    console.log(`#${n} track set to ${trackName(key)}`);
  },

  board({ opts }) {
    const me = opts.mine ? gh(['api', 'user', '--jq', '.login']) : null;
    const want = opts.track ? trackName(opts.track) : null;
    const items = gh(['project', 'item-list', PROJECT, '--owner', OWNER, '--limit', '200', '--format', 'json'], { json: true })
      .items.filter((i) => i.status !== 'Done')
      .filter((i) => !want || i.track === want)
      .filter((i) => !me || (i.assignees || []).includes(me));
    for (const status of ['In Progress', 'In Review', 'Todo']) {
      const rows = items.filter((i) => (i.status || 'Todo') === status);
      if (!rows.length) continue;
      console.log(`\n${status}`);
      for (const i of rows.sort((a, b) => a.content.number - b.content.number)) {
        const who = (i.assignees || []).join(', ');
        const track = i.track ? i.track.split(':')[0] : '-';
        console.log(`  #${String(i.content.number).padEnd(4)} [${track.padEnd(6)}] ${i.title}${who ? `  (${who})` : ''}`);
      }
    }
  },
};

const [cmd, ...rest] = process.argv.slice(2);
if (!cmd || !commands[cmd]) {
  console.log(HELP);
  process.exit(cmd ? 1 : 0);
}
commands[cmd](parse(rest));
