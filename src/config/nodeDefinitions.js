const textLikeOptions = [
  { value: 'Text', label: 'Text' },
  { value: 'JSON', label: 'JSON' },
  { value: 'File', label: 'File' }
];

export const categoryMeta = {
  Core: { label: 'Core', description: 'Inputs, outputs, and core building blocks.' },
  AI: { label: 'AI', description: 'LLMs, embeddings, and AI models.' },
  Logic: { label: 'Logic', description: 'Branch, transform, and control flow.' },
  Data: { label: 'Data', description: 'Load, retrieve, and process documents.' }
};

export const categoryOrder = ['Core', 'AI', 'Logic', 'Data'];

export const nodeDefinitions = [
  {
    type: 'customInput',
    label: 'Input',
    category: 'Core',
    description: 'Entry point for user text, JSON, or files.',
    color: '#3b82f6',
    inputs: [],
    outputs: [{ id: 'value', label: 'Value' }],
    purpose: 'Use when the pipeline needs user-provided data.',
    defaultData: {
      inputName: 'input_1',
      inputType: 'Text'
    },
    configFields: [
      { key: 'inputName', fieldType: 'text', label: 'Name' },
      { key: 'inputType', fieldType: 'select', label: 'Type', options: textLikeOptions }
    ]
  },
  {
    type: 'customOutput',
    label: 'Output',
    category: 'Core',
    description: 'Exposes the final result from the workflow.',
    purpose: 'Use at pipeline end to return or display results.',
    color: '#f97316',
    inputs: [{ id: 'value', label: 'Value' }],
    outputs: [],
    defaultData: {
      outputName: 'output_1',
      outputType: 'Text'
    },
    configFields: [
      { key: 'outputName', fieldType: 'text', label: 'Name' },
      { key: 'outputType', fieldType: 'select', label: 'Type', options: textLikeOptions }
    ]
  },
  {
    type: 'llm',
    label: 'LLM',
    category: 'AI',
    description: 'Runs an LLM with system and prompt inputs.',
    purpose: 'Generate text from prompts and instructions.',
    color: '#8b5cf6',
    inputs: [
      { id: 'system', label: 'System', positionRatio: 1 / 3 },
      { id: 'prompt', label: 'Prompt', positionRatio: 2 / 3 }
    ],
    outputs: [{ id: 'response', label: 'Response' }],
    defaultData: {
      provider: 'OpenAI',
      model: 'gpt-4o-mini',
      temperature: '0.2'
    },
    configFields: [
      {
        key: 'provider',
        fieldType: 'select',
        label: 'Provider',
        options: [
          { value: 'OpenAI', label: 'OpenAI' },
          { value: 'Anthropic', label: 'Anthropic' }
        ]
      },
      {
        key: 'model',
        fieldType: 'select',
        label: 'Model',
        options: [
          { value: 'gpt-4o-mini', label: 'gpt-4o-mini' },
          { value: 'gpt-4.1-mini', label: 'gpt-4.1-mini' },
          { value: 'claude-3-5-sonnet', label: 'claude-3-5-sonnet' }
        ]
      },
      {
        key: 'temperature',
        fieldType: 'text',
        label: 'Temperature'
      }
    ]
  },
  {
    type: 'text',
    label: 'Text',
    category: 'Core',
    description: 'Template with {{variable}} placeholders.',
    purpose: 'Build prompts with dynamic inputs.',
    color: '#14b8a6',
    inputs: [],
    outputs: [{ id: 'output', label: 'Output' }],
    defaultData: {
      text: 'Summarize {{input}}'
    },
    configFields: [],
    hasDynamicInputs: true
  },
  {
    type: 'transform',
    label: 'Transform',
    category: 'Logic',
    description: 'Map, filter, or reshape data.',
    purpose: 'Restructure data before downstream steps.',
    color: '#0ea5e9',
    inputs: [{ id: 'input', label: 'Input' }],
    outputs: [{ id: 'output', label: 'Output' }],
    defaultData: {
      operation: 'map'
    },
    configFields: [
      {
        key: 'operation',
        fieldType: 'select',
        label: 'Operation',
        options: [
          { value: 'map', label: 'Map' },
          { value: 'filter', label: 'Filter' },
          { value: 'reduce', label: 'Reduce' }
        ]
      }
    ]
  },
  {
    type: 'embedding',
    label: 'Embedding',
    category: 'AI',
    description: 'Convert text to vector embeddings.',
    purpose: 'Prepare content for semantic search.',
    color: '#a855f7',
    inputs: [{ id: 'input', label: 'Input' }],
    outputs: [{ id: 'vectors', label: 'Vectors' }],
    defaultData: {
      model: 'text-embedding-3-small'
    },
    configFields: [
      {
        key: 'model',
        fieldType: 'select',
        label: 'Model',
        options: [
          { value: 'text-embedding-3-small', label: 'text-embedding-3-small' },
          { value: 'text-embedding-3-large', label: 'text-embedding-3-large' }
        ]
      }
    ]
  },
  {
    type: 'retrieval',
    label: 'Retrieval',
    category: 'Data',
    description: 'Fetch ranked results from an index.',
    purpose: 'Get context for LLM or downstream steps.',
    color: '#22c55e',
    inputs: [
      { id: 'query', label: 'Query', positionRatio: 1 / 3 },
      { id: 'index', label: 'Index', positionRatio: 2 / 3 }
    ],
    outputs: [{ id: 'results', label: 'Results' }],
    defaultData: {
      topK: '10'
    },
    configFields: [
      { key: 'topK', fieldType: 'text', label: 'Top K' }
    ]
  },
  {
    type: 'documentLoader',
    label: 'Document Loader',
    category: 'Data',
    description: 'Load documents from files or URLs.',
    purpose: 'Bring source material into the workflow.',
    color: '#f59e0b',
    inputs: [],
    outputs: [{ id: 'documents', label: 'Documents' }],
    defaultData: {
      source: 'file'
    },
    configFields: [
      {
        key: 'source',
        fieldType: 'select',
        label: 'Source',
        options: [
          { value: 'file', label: 'File' },
          { value: 'url', label: 'URL' }
        ]
      }
    ]
  },
  {
    type: 'conditional',
    label: 'Conditional',
    category: 'Logic',
    description: 'Branch flow based on a condition.',
    purpose: 'Executes different branches based on true/false conditions.',
    color: '#d8422e',
    inputs: [{ id: 'condition', label: 'Condition' }],
    outputs: [
      { id: 'true', label: 'True' },
      { id: 'false', label: 'False' }
    ],
    defaultData: {},
    configFields: []
  }
];

export function getDefinitionByType(type) {
  return nodeDefinitions.find((def) => def.type === type) || null;
}
