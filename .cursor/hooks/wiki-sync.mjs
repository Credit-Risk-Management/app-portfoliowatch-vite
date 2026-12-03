#!/usr/bin/env node
/**
 * Records agent edits and, on stop, asks for a wiki update when source
 * changed and wiki/ did not. Fails open: any error prints `{}` and exits 0.
 *
 *   node wiki-sync.mjs touch   # afterFileEdit
 *   node wiki-sync.mjs stop    # stop
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const appRoot = path.resolve(scriptDir, '../..');
const statePath = path.join(scriptDir, '.wiki-edit-state.json');

const SOURCE_PREFIXES = ['src/', 'docs/'];
const SOURCE_FILES = new Set([
  'vite.config.js',
  'package.json',
  'firebase.json',
  '.env.example',
]);

const FOLLOWUP = [
  'Source files in app-portfoliowatch-vite changed and wiki/ was not updated.',
  'Read wiki/README.md.',
  'If this change makes a wiki page wrong, update it now:',
  'routes or access → wiki/product.md and docs/routing.md;',
  'folders or the signals/_helpers pattern → wiki/codebase.md and docs/architecture.md;',
  'a domain term → wiki/glossary.md;',
  'a durable choice → a new ADR in wiki/decisions/;',
  'a new docs/ guide → link it from wiki/Home.md.',
  'If those pages still hold, do not edit the wiki. Say which pages you checked and why they still match the code.',
].join(' ');

function classify(filePath) {
  if (!filePath || typeof filePath !== 'string') return null;
  const abs = path.resolve(filePath);
  const rel = path.relative(appRoot, abs);
  if (rel.startsWith('..') || path.isAbsolute(rel)) return null;
  const norm = rel.split(path.sep).join('/');
  if (norm.startsWith('.cursor/hooks/')) return null;
  if (norm.startsWith('wiki/')) return 'wiki';
  if (SOURCE_PREFIXES.some((prefix) => norm.startsWith(prefix)) || SOURCE_FILES.has(norm)) {
    return 'source';
  }
  return null;
}

function readState() {
  try {
    const data = JSON.parse(fs.readFileSync(statePath, 'utf8'));
    const events = Array.isArray(data.events)
      ? data.events.filter((event) => (
        event
        && typeof event.at === 'number'
        && (event.kind === 'source' || event.kind === 'wiki')
      ))
      : [];
    return {
      events,
      followupSentAt: typeof data.followupSentAt === 'number' ? data.followupSentAt : 0,
    };
  } catch {
    return { events: [], followupSentAt: 0 };
  }
}

function writeState(state) {
  const payload = {
    followupSentAt: state.followupSentAt || 0,
    events: state.events.slice(-200),
  };
  fs.writeFileSync(statePath, `${JSON.stringify(payload)}\n`);
}

function readStdin() {
  return new Promise((resolve) => {
    let buf = '';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data', (chunk) => {
      buf += chunk;
    });
    process.stdin.on('end', () => {
      if (!buf.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(buf));
      } catch {
        resolve({});
      }
    });
  });
}

function emit(value) {
  process.stdout.write(`${JSON.stringify(value)}\n`);
}

async function main() {
  const mode = process.argv[2];
  const input = await readStdin();

  if (mode === 'touch') {
    const filePath = input.file_path || input.path || '';
    const kind = classify(filePath);
    if (kind) {
      const state = readState();
      state.events.push({
        kind,
        at: Date.now(),
        file: path.relative(appRoot, path.resolve(filePath)).split(path.sep).join('/'),
      });
      writeState(state);
    }
    emit({});
    return;
  }

  if (mode === 'stop') {
    if (input.status && input.status !== 'completed') {
      emit({});
      return;
    }
    const state = readState();
    const since = state.followupSentAt || 0;
    const recent = state.events.filter((event) => event.at > since);
    const latestSource = recent.reduce((max, event) => (
      event.kind === 'source' ? Math.max(max, event.at) : max
    ), 0);
    const latestWiki = recent.reduce((max, event) => (
      event.kind === 'wiki' ? Math.max(max, event.at) : max
    ), 0);
    if (latestSource > 0 && latestSource >= latestWiki) {
      state.followupSentAt = Date.now();
      writeState(state);
      emit({ followup_message: FOLLOWUP });
      return;
    }
    // A second hook in the same stop may observe the timestamp the first
    // hook just wrote. Re-emit so "last followup_message wins" stays non-empty.
    const sentAgo = state.followupSentAt ? Date.now() - state.followupSentAt : Infinity;
    if (sentAgo >= 0 && sentAgo < 1500) {
      emit({ followup_message: FOLLOWUP });
      return;
    }
    emit({});
    return;
  }

  emit({});
}

main().catch(() => {
  emit({});
  process.exit(0);
});
