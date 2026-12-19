// Usage: node validate.js <batch.js>   (the batch file holds: module.exports = [ {...}, ... ];)
const path = require('path');
const list = require(path.resolve(process.argv[2]));
let bad = 0; const seen = new Set();
const fail = (c, m) => { bad++; console.log('PROBLEM', c.t || '?', '-', m); };
for (const c of list) {
  for (const k of ['t','m','cat','w','gist','why','quote','means']) if (typeof c[k] !== 'string' || !c[k].trim()) fail(c, 'missing ' + k);
  if (seen.has(c.t)) fail(c, 'duplicate title'); seen.add(c.t);
  if (c.y !== undefined && !Number.isInteger(c.y)) fail(c, 'y must be an integer year (negative = BC)');
  if (!Array.isArray(c.decoys) || c.decoys.length !== 3) fail(c, 'need exactly 3 decoys');
  else if (new Set([c.means, ...c.decoys]).size !== 4) fail(c, 'decoys repeat the meaning');
  if (!Array.isArray(c.qs) || c.qs.length < 2) fail(c, 'need at least 2 qs');
  for (const q of c.qs || []) {
    if (q.length !== 5 && q.length !== 6) fail(c, 'question needs [prompt, right, wrong, wrong, wrong] or + picturePage: ' + q[0]);
    if (new Set(q.slice(1, 5)).size !== 4) fail(c, 'duplicate option in: ' + q[0]);
  }
  const all = JSON.stringify(c);
  if (/\\"/.test(all)) fail(c, 'contains a straight double quote; use “ ” curly quotes inside text');
  if (/colour|favour|honour|centre|organis(e|ed|ing|ation)|\brealis(e|ed|ing|ation)|recognis|theatre|labour|defence|travell|grey/i.test(all)) fail(c, 'British spelling; use American');
}
console.log(list.length, 'cards checked,', bad, 'problems');
process.exit(bad ? 1 : 0);
