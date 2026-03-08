import { create } from 'zustand';
import {
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
  MarkerType,
} from 'reactflow';
import {
  serializeWorkflowSelection,
  parseClipboardPayload,
  buildGraphFromClipboard,
} from '../utils/pipelineClipboard';

const STORAGE_KEY = 'pipeline_editor_state';
const MAX_UNDO = 50;

let lastChangeWasPositionOnly = false;

function normalizeLoadedElements(elements = [], isEdges = false) {
  return elements.map((element) => ({
    ...element,
    selected: false,
    ...(isEdges && (element.type === 'smoothstep' || !element.type) && { type: 'deletable' }),
  }));
}

function loadFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { nodes: [], edges: [] };
    const parsed = JSON.parse(raw);
    if (parsed && Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
      return {
        nodes: normalizeLoadedElements(parsed.nodes),
        edges: normalizeLoadedElements(parsed.edges, true),
      };
    }
  } catch (_) {
  }
  return { nodes: [], edges: [] };
}

function computeNodeIdsFromNodes(nodes) {
  const nodeIDs = {};
  for (const node of nodes) {
    const match = /^(.+)-(\d+)$/.exec(String(node.id || ''));
    if (match) {
      const type = match[1];
      const num = parseInt(match[2], 10);
      nodeIDs[type] = Math.max(nodeIDs[type] ?? 0, num);
    }
  }
  return nodeIDs;
}

function saveToStorage(nodes, edges) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes, edges }));
  } catch (_) {
  }
}

function pushUndo(get, set, nodes, edges) {
  const undoStack = get().undoStack ?? [];
  if (undoStack.length >= MAX_UNDO) undoStack.shift();
  undoStack.push({ nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) });
  set({ undoStack, redoStack: [] });
}

function persistGraph(set, get, nodes, edges, skipUndo = false) {
  if (!skipUndo) {
    pushUndo(get, set, get().nodes, get().edges);
    lastChangeWasPositionOnly = false;
  }
  set({
    nodes,
    edges,
    nodeIDs: computeNodeIdsFromNodes(nodes)
  });
  saveToStorage(nodes, edges);
}

const initialState = loadFromStorage();
const initialNodeIDs = computeNodeIdsFromNodes(initialState.nodes);

export const useStore = create((set, get) => ({
  nodes: initialState.nodes,
  edges: initialState.edges,
  nodeIDs: initialNodeIDs,
  undoStack: [],
  redoStack: [],

  getNodeID: (type) => {
    const current = get().nodeIDs ?? {};
    const newIDs = { ...current };
    newIDs[type] = (newIDs[type] ?? 0) + 1;
    set({ nodeIDs: newIDs });
    return `${type}-${newIDs[type]}`;
  },

  addNode: (node) => {
    const nextNodes = [
      ...get().nodes.map((currentNode) => ({ ...currentNode, selected: false })),
      { ...node, selected: true }
    ];
    const nextEdges = get().edges.map((edge) => ({ ...edge, selected: false }));
    persistGraph(set, get, nextNodes, nextEdges);
  },

  appendGraphFragment: (nodesToAppend, edgesToAppend) => {
    const nextNodes = [
      ...get().nodes.map((node) => ({ ...node, selected: false })),
      ...nodesToAppend
    ];
    const nextEdges = [
      ...get().edges.map((edge) => ({ ...edge, selected: false })),
      ...edgesToAppend
    ];
    persistGraph(set, get, nextNodes, nextEdges);
  },

  onNodesChange: (changes) => {
    const nextNodes = applyNodeChanges(changes, get().nodes);
    const positionOnly = changes.every((c) => c.type === 'position' || c.type === 'dimensions' || c.type === 'select');
    const skipUndo = positionOnly && lastChangeWasPositionOnly;
    lastChangeWasPositionOnly = positionOnly;
    persistGraph(set, get, nextNodes, get().edges, skipUndo);
  },

  onEdgesChange: (changes) => {
    const nextEdges = applyEdgeChanges(changes, get().edges);
    const selectOnly = changes.every((c) => c.type === 'select');
    lastChangeWasPositionOnly = false;
    persistGraph(set, get, get().nodes, nextEdges, selectOnly);
  },

  onConnect: (connection) => {
    const nextEdges = addEdge(
      {
        ...connection,
        type: 'deletable',
        animated: false,
        markerEnd: { type: MarkerType.Arrow, height: 22, width: 22 },
      },
      get().edges
    );
    persistGraph(set, get, get().nodes, nextEdges);
  },

  updateNodeField: (nodeId, fieldName, fieldValue) => {
    const nextNodes = get().nodes.map((node) => {
      if (node.id === nodeId) {
        return { ...node, data: { ...node.data, [fieldName]: fieldValue } };
      }
      return node;
    });
    persistGraph(set, get, nextNodes, get().edges);
  },

  selectAllElements: () => {
    const nextNodes = get().nodes.map((node) => ({ ...node, selected: true }));
    const nextEdges = get().edges.map((edge) => ({ ...edge, selected: true }));
    persistGraph(set, get, nextNodes, nextEdges);
  },

  setSelectionFromNodeIds: (nodeIds, additive = false) => {
    const nodeIdSet = new Set(nodeIds);
    const currentNodes = get().nodes;
    const currentEdges = get().edges;
    const nextNodes = currentNodes.map((node) => {
      const shouldSelect = nodeIdSet.has(node.id) || (additive && node.selected);
      return { ...node, selected: shouldSelect };
    });
    const selectedSourceTargets = new Set(
      nextNodes.filter((n) => n.selected).map((n) => n.id)
    );
    const nextEdges = currentEdges.map((edge) => ({
      ...edge,
      selected:
        selectedSourceTargets.has(edge.source) && selectedSourceTargets.has(edge.target)
    }));
    persistGraph(set, get, nextNodes, nextEdges, true);
  },

  duplicateSelectedElements: () => {
    const nodes = get().nodes;
    const edges = get().edges;
    const payloadStr = serializeWorkflowSelection(nodes, edges);
    if (!payloadStr) return;
    const payload = parseClipboardPayload(payloadStr);
    if (!payload?.nodes?.length) return;
    const { nodes: newNodes, edges: newEdges } = buildGraphFromClipboard(
      payload,
      get().getNodeID
    );
    get().appendGraphFragment(newNodes, newEdges);
  },

  deleteEdgeById: (edgeId) => {
    const nextEdges = get().edges.filter((edge) => edge.id !== edgeId);
    persistGraph(set, get, get().nodes, nextEdges);
  },

  deleteSelectedElements: () => {
    const selectedNodeIds = new Set(
      get().nodes.filter((node) => node.selected).map((node) => node.id)
    );
    const nextNodes = get().nodes.filter((node) => !node.selected);
    const nextEdges = get().edges.filter((edge) => {
      if (edge.selected) {
        return false;
      }
      if (selectedNodeIds.has(edge.source) || selectedNodeIds.has(edge.target)) {
        return false;
      }
      return true;
    });
    persistGraph(set, get, nextNodes, nextEdges);
  },

  undo: () => {
    const undoStack = get().undoStack ?? [];
    if (undoStack.length === 0) return;
    const redoStack = get().redoStack ?? [];
    redoStack.push({
      nodes: JSON.parse(JSON.stringify(get().nodes)),
      edges: JSON.parse(JSON.stringify(get().edges)),
    });
    const prev = undoStack.pop();
    set({
      nodes: prev.nodes,
      edges: prev.edges,
      nodeIDs: computeNodeIdsFromNodes(prev.nodes),
      undoStack: [...undoStack],
      redoStack,
    });
    saveToStorage(prev.nodes, prev.edges);
  },

  redo: () => {
    const redoStack = get().redoStack ?? [];
    if (redoStack.length === 0) return;
    const undoStack = get().undoStack ?? [];
    undoStack.push({
      nodes: JSON.parse(JSON.stringify(get().nodes)),
      edges: JSON.parse(JSON.stringify(get().edges)),
    });
    const next = redoStack.pop();
    set({
      nodes: next.nodes,
      edges: next.edges,
      nodeIDs: computeNodeIdsFromNodes(next.nodes),
      undoStack,
      redoStack: [...redoStack],
    });
    saveToStorage(next.nodes, next.edges);
  },
}));
