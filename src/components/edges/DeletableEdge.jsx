import { useMemo, useRef, useState } from 'react';
import {
  BaseEdge,
  EdgeLabelRenderer,
  getSmoothStepPath,
  MarkerType,
  Position,
  useNodes,
} from 'reactflow';
import { getSmartEdge } from '@tisoap/react-flow-smart-edge';
import { useStore } from '../../store';
import { EDGE_STYLE, SMART_EDGE_OPTIONS } from '../../config/edgeConfig';
import { getEdgeBundleOffset, getEdgeBundleIndex, getEdgeBundleTotal } from '../../utils/graphUtils';

const DEFAULT_NODE_WIDTH = 280;
const DEFAULT_NODE_HEIGHT = 180;

function normalizeNodesForSmartEdge(nodes) {
  return nodes.map((node) => ({
    ...node,
    position: node.positionAbsolute ?? node.position ?? { x: 0, y: 0 },
    measured: {
      width: Math.max(node.width ?? node.measured?.width ?? DEFAULT_NODE_WIDTH, 1),
      height: Math.max(node.height ?? node.measured?.height ?? DEFAULT_NODE_HEIGHT, 1),
    },
  }));
}

function getSmartPath(props, nodes) {
  if (!nodes?.length) return null;
  const normalized = normalizeNodesForSmartEdge(nodes);
  const result = getSmartEdge({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition ?? Position.Right,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition ?? Position.Left,
    nodes: normalized,
    options: SMART_EDGE_OPTIONS,
  });
  if (result && !(result instanceof Error)) {
    return { path: result.svgPathString, labelX: result.edgeCenterX, labelY: result.edgeCenterY };
  }
  return null;
}

function getSmoothPath(props) {
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX: props.sourceX,
    sourceY: props.sourceY,
    sourcePosition: props.sourcePosition ?? Position.Right,
    targetX: props.targetX,
    targetY: props.targetY,
    targetPosition: props.targetPosition ?? Position.Left,
    borderRadius: EDGE_STYLE.borderRadius,
  });
  return { path, labelX, labelY };
}

export function DeletableEdge({
  id,
  source,
  target,
  sourceX,
  sourceY,
  sourcePosition,
  targetX,
  targetY,
  targetPosition,
  style,
  markerEnd,
  data,
}) {
  const [isHovered, setIsHovered] = useState(false);
  const leaveTimer = useRef(null);
  const deleteEdgeById = useStore((state) => state.deleteEdgeById);
  const nodes = useNodes();
  const edges = useStore((state) => state.edges);

  const isSmart = data?.isCyclic ?? false;

  const pathResult = useMemo(() => {
    if (isSmart) {
      const smart = getSmartPath(
        { sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition },
        nodes
      );
      if (smart) return smart;
    }
    return getSmoothPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });
  }, [
    isSmart,
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    nodes,
  ]);

  const bundleOffset = useMemo(() => {
    const edge = edges.find((e) => e.id === id);
    if (!edge) return 0;
    const idx = getEdgeBundleIndex(edge, edges);
    const total = getEdgeBundleTotal(edge, edges);
    return getEdgeBundleOffset(idx, total);
  }, [id, edges]);

  const setHovered = (value) => {
    if (leaveTimer.current) {
      clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    if (value) {
      setIsHovered(true);
    } else {
      leaveTimer.current = setTimeout(() => setIsHovered(false), 80);
    }
  };

  const strokeWidth = isHovered ? EDGE_STYLE.strokeWidthHover : EDGE_STYLE.strokeWidth;
  const strokeColor = isHovered ? EDGE_STYLE.strokeColorHover : EDGE_STYLE.strokeColor;

  const pathTransform = bundleOffset !== 0 ? `translate(0, ${bundleOffset}px)` : undefined;

  return (
    <>
      <g transform={pathTransform}>
        <BaseEdge
          id={id}
          path={pathResult.path}
          style={{
            ...style,
            strokeWidth,
            stroke: strokeColor,
            strokeLinecap: EDGE_STYLE.strokeLinecap,
            strokeLinejoin: EDGE_STYLE.strokeLinejoin,
            strokeDasharray: '8 4',
            animation: 'edgeFlow 0.8s linear infinite',
          }}
          markerEnd={markerEnd ?? { type: MarkerType.Arrow, height: 22, width: 22 }}
          interactionWidth={Math.max(EDGE_STYLE.interactionWidth, EDGE_STYLE.hitArea / 2)}
        />
        <path
          d={pathResult.path}
          fill="none"
          stroke="transparent"
          strokeWidth={EDGE_STYLE.hitArea}
          className="nodrag nopan"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          style={{ cursor: 'pointer', pointerEvents: 'stroke' }}
        />
      </g>
      <EdgeLabelRenderer>
        <div
          style={{
            position: 'absolute',
            transform: `translate(-50%, -50%) translate(${pathResult.labelX}px, ${pathResult.labelY}px)`,
            width: EDGE_STYLE.hitArea,
            height: EDGE_STYLE.hitArea,
            pointerEvents: 'all',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000,
          }}
          className="nodrag nopan"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              deleteEdgeById(id);
            }}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-200 bg-white/95 text-rose-500 shadow-md transition hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900/95 dark:text-rose-400 dark:hover:bg-rose-950"
            style={{
              opacity: isHovered ? 1 : 0,
              pointerEvents: isHovered ? 'all' : 'none',
              transition: 'opacity 0.15s ease-out',
            }}
            title="Delete connection"
            aria-label="Delete connection"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
              />
            </svg>
          </button>
        </div>
      </EdgeLabelRenderer>
    </>
  );
}
