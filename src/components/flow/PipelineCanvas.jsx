import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
} from 'reactflow';
import Selecto from 'react-selecto';
import { useStore } from '../../store';
import { shallow } from 'zustand/shallow';
import { nodeTypes } from '../../config/nodeTypes';
import { buildInitialNodeData } from '../../utils/nodeData';
import { DeletableEdge } from '../edges/DeletableEdge';
import { ConnectionLine } from './ConnectionLine';
import { isCyclicEdge } from '../../utils/graphUtils';
import 'reactflow/dist/style.css';

const edgeTypes = { deletable: DeletableEdge };
const gridSize = 24;
const proOptions = { hideAttribution: true };

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  setSelectionFromNodeIds: state.setSelectionFromNodeIds,
});

const SIDEBAR_WIDTH = 288;

export function PipelineCanvas({ leftExpanded = false, theme = 'dark' }) {
  const reactFlowWrapper = useRef(null);
  const [selectoContainer, setSelectoContainer] = useState(null);
  const [reactFlowInstance, setReactFlowInstance] = useState(null);

  const setWrapperRef = useCallback((el) => {
    reactFlowWrapper.current = el;
    setSelectoContainer(el);
  }, []);
  const {
    nodes,
    edges,
    getNodeID,
    addNode,
    onNodesChange,
    onEdgesChange,
    onConnect,
    setSelectionFromNodeIds,
  } = useStore(selector, shallow);

  const enrichedEdges = useMemo(
    () =>
      edges.map((edge) => ({
        ...edge,
        data: {
          ...edge.data,
          isCyclic: isCyclicEdge(edge.source, edge.target, edges, edge.id),
        },
      })),
    [edges]
  );

  const isValidConnection = useCallback(
    (connection) => {
      if (!connection?.source || !connection?.target) return false;
      if (connection.source === connection.target) return false;
      const isDuplicate = edges.some(
        (e) =>
          e.source === connection.source &&
          e.target === connection.target &&
          e.sourceHandle === connection.sourceHandle &&
          e.targetHandle === connection.targetHandle
      );
      if (isDuplicate) return false;
      return true;
    },
    [edges]
  );

  const onSelectoSelect = useCallback(
    (e) => {
      const nodeIds = [];
      for (const el of e.selected) {
        const id = el?.getAttribute?.('data-id');
        if (id) nodeIds.push(id);
      }
      setSelectionFromNodeIds(nodeIds, e.inputEvent?.shiftKey ?? false);
    },
    [setSelectionFromNodeIds]
  );

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      if (!reactFlowInstance || !reactFlowWrapper.current) return;
      const rawData = event?.dataTransfer?.getData('application/reactflow');
      if (!rawData) return;
      const appData = JSON.parse(rawData);
      const type = appData?.nodeType;
      if (typeof type === 'undefined' || !type) return;
      const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
      const position = reactFlowInstance.project({
        x: event.clientX - reactFlowBounds.left,
        y: event.clientY - reactFlowBounds.top,
      });
      const nodeID = getNodeID(type);
      const newNode = {
        id: nodeID,
        type,
        position,
        data: buildInitialNodeData(nodeID, type),
      };
      addNode(newNode);
    },
    [reactFlowInstance, getNodeID, addNode]
  );

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  useEffect(() => {
    if (reactFlowInstance && nodes.length > 0) {
      const timer = setTimeout(() => {
        reactFlowInstance.fitView({ padding: 0.2, duration: 300 });
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [reactFlowInstance, nodes.length]);

  const isDarkMode = theme === 'dark';
  const miniMapStyle = {
    width: 92,
    height: 64,
    backgroundColor: isDarkMode ? 'rgba(51, 65, 85, 0.96)' : 'rgba(255, 255, 255, 0.96)',
    border: isDarkMode
      ? '1px solid rgba(148, 163, 184, 0.55)'
      : '1px solid rgba(148, 163, 184, 0.28)',
    boxShadow: isDarkMode
      ? '0 12px 30px rgba(2, 6, 23, 0.4)'
      : '0 10px 24px rgba(15, 23, 42, 0.12)',
    borderRadius: 14,
  };

  return (
    <div
      ref={setWrapperRef}
      className="relative h-full w-full border-x border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950"
    >
      <ReactFlow
        nodes={nodes}
        edges={enrichedEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onDrop={onDrop}
        onDragOver={onDragOver}
        onInit={setReactFlowInstance}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        proOptions={proOptions}
        snapGrid={[gridSize, gridSize]}
        fitView
        selectionOnDrag={false}
        multiSelectionKeyCode={['Meta', 'Control']}
        deleteKeyCode={['Delete', 'Backspace']}
        edgesSelectable
        connectionLineComponent={ConnectionLine}
        connectionLineType="smoothstep"
        isValidConnection={isValidConnection}
        defaultEdgeOptions={{
          type: 'deletable',
          animated: false,
          style: {
            stroke: '#94a3b8',
            strokeWidth: 2.5,
            strokeLinecap: 'round',
            strokeLinejoin: 'round',
          },
        }}
      >
        <Background
          color="#94a3b8"
          gap={gridSize}
          size={1.2}
          variant={BackgroundVariant.Dots}
        />
        <Controls
          position="bottom-left"
          className="!rounded-xl"
          style={{ marginLeft: leftExpanded ? SIDEBAR_WIDTH : 0 }}
        />
        <MiniMap
          className="!rounded-xl"
          style={miniMapStyle}
          nodeColor={isDarkMode ? '#7dd3fc' : '#38bdf8'}
          nodeStrokeColor={isDarkMode ? '#e2e8f0' : '#475569'}
          maskColor={isDarkMode ? 'rgba(203, 213, 225, 0.42)' : 'rgba(100, 116, 139, 0.2)'}
          maskStrokeColor={isDarkMode ? 'rgba(248, 250, 252, 0.95)' : 'rgba(71, 85, 105, 0.7)'}
          maskStrokeWidth={2}
          nodeBorderRadius={3}
          nodeStrokeWidth={1.5}
        />
      </ReactFlow>
      {selectoContainer && (
        <Selecto
          container={selectoContainer}
          dragContainer={selectoContainer}
          selectableTargets={['.react-flow__node']}
          selectByClick={false}
          selectFromInside={false}
          hitRate={0}
          onSelect={onSelectoSelect}
          preventClickEventOnDrag
          toggleContinueSelect="shift"
        />
      )}
    </div>
  );
}
