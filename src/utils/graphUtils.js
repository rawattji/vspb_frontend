/**
 * Graph utilities for cycle detection and edge bundling.
 */

/**
 * Returns true if the edge (source -> target) introduces or is part of a cycle.
 * Excludes the current edge when checking for a path from target to source.
 */
export function isCyclicEdge(source, target, edges, currentEdgeId) {
  if (source === target) return true;
  const graph = new Map();
  for (const e of edges) {
    if (e.id === currentEdgeId) continue;
    if (!graph.has(e.source)) graph.set(e.source, []);
    graph.get(e.source).push(e.target);
  }
  const visited = new Set();
  const queue = [target];
  while (queue.length) {
    const node = queue.shift();
    if (node === source) return true;
    if (visited.has(node)) continue;
    visited.add(node);
    for (const next of graph.get(node) ?? []) {
      if (!visited.has(next)) queue.push(next);
    }
  }
  return false;
}

/**
 * Returns the bundle index for an edge when multiple edges connect the same nodes.
 * Used to offset parallel edges for readability.
 */
export function getEdgeBundleIndex(edge, edges) {
  const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const edgePair = pairKey(edge.source, edge.target);
  const samePair = edges.filter((e) => pairKey(e.source, e.target) === edgePair);
  const idx = samePair.findIndex((e) => e.id === edge.id);
  return idx >= 0 ? idx : 0;
}

export function getEdgeBundleTotal(edge, edges) {
  const pairKey = (a, b) => (a < b ? `${a}|${b}` : `${b}|${a}`);
  const edgePair = pairKey(edge.source, edge.target);
  return edges.filter((e) => pairKey(e.source, e.target) === edgePair).length;
}

/**
 * Returns curvature offset for bundled edges (in pixels).
 * Spreads parallel edges slightly for readability.
 */
export function getEdgeBundleOffset(bundleIndex, totalBetweenSameNodes) {
  if (totalBetweenSameNodes <= 1) return 0;
  const maxOffset = 12;
  const half = (totalBetweenSameNodes - 1) / 2;
  return ((bundleIndex - half) / half) * maxOffset;
}
