import { buildInitialNodeData } from './nodeData';

function sanitizeNode(node) {
  return {
    id: node.id,
    type: node.type,
    position: node.position,
    data: node.data
  };
}

function sanitizeEdge(edge) {
  return {
    id: edge.id,
    source: edge.source,
    target: edge.target,
    sourceHandle: edge.sourceHandle,
    targetHandle: edge.targetHandle,
    type: edge.type,
    animated: edge.animated,
    markerEnd: edge.markerEnd
  };
}

function replaceHandleNodeId(handleId, originalNodeId, nextNodeId) {
  if (typeof handleId !== 'string') {
    return handleId;
  }

  if (!handleId.startsWith(`${originalNodeId}-`)) {
    return handleId;
  }

  return `${nextNodeId}${handleId.slice(originalNodeId.length)}`;
}

export function serializeWorkflowSelection(nodes, edges) {
  if (!nodes.length) {
    return '';
  }

  const selectedNodes = nodes.filter((node) => node.selected);
  const copiedNodes = selectedNodes.length ? selectedNodes : nodes;
  const copiedNodeIds = new Set(copiedNodes.map((node) => node.id));
  const copiedEdges = edges.filter(
    (edge) => copiedNodeIds.has(edge.source) && copiedNodeIds.has(edge.target)
  );

  return JSON.stringify(
    {
      kind: 'pipeline-fragment',
      version: 1,
      nodes: copiedNodes.map(sanitizeNode),
      edges: copiedEdges.map(sanitizeEdge)
    },
    null,
    2
  );
}

export function parseClipboardPayload(text) {
  if (typeof text !== 'string' || !text.trim()) {
    return null;
  }

  try {
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed?.nodes) && Array.isArray(parsed?.edges)) {
      return parsed;
    }
  } catch (_) {
  }

  return null;
}

export function buildGraphFromClipboard(payload, createNodeId) {
  const nodeIdMap = new Map();
  const nodes = (payload.nodes ?? []).map((node) => {
    const nextNodeId = createNodeId(node.type);
    nodeIdMap.set(node.id, nextNodeId);
    return {
      ...node,
      id: nextNodeId,
      position: {
        x: (node.position?.x ?? 0) + 96,
        y: (node.position?.y ?? 0) + 96
      },
      data: buildInitialNodeData(nextNodeId, node.type, node.data ?? {}),
      selected: true
    };
  });

  const edges = (payload.edges ?? []).flatMap((edge, index) => {
    const nextSource = nodeIdMap.get(edge.source);
    const nextTarget = nodeIdMap.get(edge.target);

    if (!nextSource || !nextTarget) {
      return [];
    }

    return [
      {
        ...edge,
        id: `${nextSource}-${nextTarget}-${index}-${Date.now()}`,
        source: nextSource,
        target: nextTarget,
        sourceHandle: replaceHandleNodeId(edge.sourceHandle, edge.source, nextSource),
        targetHandle: replaceHandleNodeId(edge.targetHandle, edge.target, nextTarget),
        selected: true
      }
    ];
  });

  return { nodes, edges };
}
