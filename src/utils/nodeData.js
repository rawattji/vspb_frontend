import { getDefinitionByType } from '../config/nodeDefinitions';

export function buildInitialNodeData(nodeId, type, overrides = {}) {
  const definition = getDefinitionByType(type);
  const baseData = definition?.defaultData ?? {};
  const mergedData = { ...baseData, ...overrides };
  const nodeData = {
    id: nodeId,
    nodeType: type,
    ...mergedData
  };

  if (type === 'customInput' && !nodeData.inputName) {
    nodeData.inputName = nodeId.replace('customInput-', 'input_');
  }

  if (type === 'customOutput' && !nodeData.outputName) {
    nodeData.outputName = nodeId.replace('customOutput-', 'output_');
  }

  return nodeData;
}
