import { appendFileSync } from 'node:fs';

const payloadRaw = process.env.INPUT_PAYLOAD;
const outputPath = process.env.GITHUB_OUTPUT;

if (typeof payloadRaw !== 'string') {
  throw new Error('Invalid input');
}
if (typeof outputPath !== 'string' || outputPath.length === 0) {
  throw new Error('Invalid input');
}

let parsed;
try {
  parsed = JSON.parse(payloadRaw);
} catch {
  throw new Error('Invalid input');
}

if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
  throw new Error('Invalid input');
}

const value = parsed.value;
const required = parsed.required;

if (!value || typeof value !== 'object' || Array.isArray(value)) {
  throw new Error('Invalid input');
}
if (!Array.isArray(required)) {
  throw new Error('Invalid input');
}

const seen = new Set();
for (let i = 0; i < required.length; i++) {
  const k = required[i];
  if (typeof k !== 'string' || k.length === 0 || seen.has(k)) {
    throw new Error('Invalid input');
  }
  seen.add(k);
}

const own = Object.prototype.hasOwnProperty;
const present = [];
const missing = [];

for (let i = 0; i < required.length; i++) {
  const k = required[i];
  if (own.call(value, k)) {
    present.push(k);
  } else {
    missing.push(k);
  }
}

present.sort();
missing.sort();

const result = {
  missing,
  ok: missing.length === 0,
  present
};

appendFileSync(outputPath, `result=${JSON.stringify(result)}\n`);