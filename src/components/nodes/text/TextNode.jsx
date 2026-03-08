import { useRef, useEffect } from 'react';
import { BaseNode } from '../base/BaseNode';
import { useStore } from '../../../store';
import { getDefinitionByType } from '../../../config/nodeDefinitions';
import { parseVariables } from '../../../utils/variableParser';

export function TextNode({ id, data, selected }) {
  const textareaRef = useRef(null);
  const updateNodeField = useStore((state) => state.updateNodeField);
  const text = data?.text ?? '{{input}}';
  const variables = parseVariables(text);
  const definition = getDefinitionByType('text');

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [text]);

  const handleTextChange = (event) => {
    updateNodeField(id, 'text', event.target.value);
  };

  const dynamicInputs = variables.map((variableName, index) => ({
    id: variableName,
    label: variableName,
    positionRatio: (index + 1) / (variables.length + 1)
  }));

  const body = (
    <label className="block space-y-1.5">
      <span className="block text-xs text-slate-500 dark:text-slate-400">Template</span>
      <textarea
        ref={textareaRef}
        value={text}
        onChange={handleTextChange}
        rows={3}
        placeholder="Use variables like {{input}} or {{customerName}}"
        className="min-h-[96px] w-full resize-none overflow-hidden rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
      />
    </label>
  );

  return (
    <BaseNode
      id={id}
      data={data}
      definition={definition}
      inputOverrides={dynamicInputs}
      footer={
        variables.length
          ? `${variables.length} dynamic input${variables.length === 1 ? '' : 's'} 
          created from the template variables.`
          : 'Add variables inside double braces to create new input handles.'
      }
      selected={selected}
    >
      {body}
    </BaseNode>
  );
}
