/**
 * A small browser version of the prove-it-mixer checker. The real one is written in Lean and has a proof.
 * A choice is a list of 0s and 1s, one per stock. A pair swaps the values at two positions.
 */

export type Pair = readonly [number, number];
export type Choice = readonly number[];

export interface Rule {
  /** The group of each position. */
  groups: readonly number[];
  /** How many ones each group must have. */
  budgets: readonly number[];
  start: Choice;
}

export interface Verdict {
  accepted: boolean;
  /** The first listed pair whose stocks are in different groups. */
  crossGroup: Pair | null;
  /** The first two stocks in the same group with no path of pairs between them. */
  gap: Pair | null;
}

export const bySector: Rule = { groups: [0, 0, 0, 0, 1, 1, 1], budgets: [2, 1], start: [1, 1, 0, 0, 1, 0, 0] };
export const anyThree: Rule = { groups: [0, 0, 0, 0, 0, 0, 0], budgets: [3], start: [1, 1, 1, 0, 0, 0, 0] };

export const crosses = (rule: Rule, [a, b]: Pair) => rule.groups[a] !== rule.groups[b];

/** How many ones each group has. */
export const counts = (rule: Rule, choice: Choice) =>
  rule.budgets.map((_, k) => choice.reduce((sum, bit, i) => sum + (rule.groups[i] === k ? bit : 0), 0));

export const followsRule = (rule: Rule, choice: Choice) =>
  counts(rule, choice).every((n, k) => n === rule.budgets[k]);

export function swap(choice: Choice, [a, b]: Pair): Choice {
  const next = [...choice];
  [next[a], next[b]] = [next[b], next[a]];
  return next;
}

export function validChoices(rule: Rule): Choice[] {
  const n = rule.groups.length;
  return Array.from({ length: 2 ** n }, (_, code) =>
    Array.from({ length: n }, (_, i) => (code >> (n - 1 - i)) & 1),
  ).filter((choice) => followsRule(rule, choice));
}

/** Every position joined to `from` by a path of pairs. Pairs that cross groups count. */
function joined(pairs: readonly Pair[], from: number) {
  const seen = new Set([from]);
  for (let size = 0; size !== seen.size; ) {
    size = seen.size;
    for (const [a, b] of pairs) {
      if (seen.has(a)) seen.add(b);
      else if (seen.has(b)) seen.add(a);
    }
  }
  return seen;
}

function findGap(rule: Rule, pairs: readonly Pair[]): Pair | null {
  for (let i = 0; i < rule.groups.length; i++) {
    const path = joined(pairs, i);
    for (let j = 0; j < rule.groups.length; j++) {
      if (rule.groups[i] === rule.groups[j] && !path.has(j)) return [i, j];
    }
  }
  return null;
}

export function judge(rule: Rule, pairs: readonly Pair[]): Verdict {
  const crossGroup = pairs.find((pair) => crosses(rule, pair)) ?? null;
  const gap = findGap(rule, pairs);
  return { accepted: !crossGroup && !gap, crossGroup, gap };
}

/**
 * How many valid choices the swaps can reach from the start.
 * With `keepToRule`, a route may not pass through a choice that breaks the rule.
 */
export function reachable(rule: Rule, pairs: readonly Pair[], keepToRule = false) {
  const seen = new Set([rule.start.join('')]);
  const queue: Choice[] = [rule.start];
  let valid = 0;
  for (let choice = queue.pop(); choice; choice = queue.pop()) {
    if (followsRule(rule, choice)) valid++;
    else if (keepToRule) continue;
    for (const pair of pairs) {
      const next = swap(choice, pair);
      const key = next.join('');
      if (!seen.has(key)) {
        seen.add(key);
        queue.push(next);
      }
    }
  }
  return valid;
}

/** A valid choice that a crossing pair turns into an invalid one. Tries the start first. */
export function breakingExample(rule: Rule, pair: Pair) {
  const before = [rule.start, ...validChoices(rule)].find((choice) => !followsRule(rule, swap(choice, pair)));
  return before && { before, after: swap(before, pair) };
}
