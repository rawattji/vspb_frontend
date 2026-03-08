import { Position } from 'reactflow';
import { useStore } from '../../../store';
import { getDefinitionByType } from '../../../config/nodeDefinitions';
import { MagneticHandle } from './MagneticHandle';

function ConfigField({ field, value, nodeId, onUpdate }) {
  const handleChange = (event) => {
    onUpdate(nodeId, field.key, event.target.value);
  };

  if (field.fieldType === 'text') {
    return (
      <label className="block mb-2 last:mb-0">
        <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">{field.label}</span>
        <input
          type="text"
          value={value ?? ''}
          onChange={handleChange}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        />
      </label>
    );
  }

  if (field.fieldType === 'select') {
    return (
      <label className="block mb-2 last:mb-0">
        <span className="mb-1 block text-xs text-slate-500 dark:text-slate-400">{field.label}</span>
        <select
          value={value ?? (field.options?.[0]?.value ?? '')}
          onChange={handleChange}
          className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
        >
          {(field.options ?? []).map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </label>
    );
  }

  return null;
}

function HandleSummary({ title, items, tone }) {
  if (!items.length) {
    return null;
  }

  return (
    <div className="space-y-1">
      <p className="text-[11px] font-medium uppercase tracking-[0.14em] text-slate-400 dark:text-slate-500">
        {title}
      </p>
      <div className="flex flex-wrap gap-1.5">
        {items.map((item) => (
          <span
            key={item.id}
            className="rounded-full border px-2 py-0.5 text-[11px] font-medium dark:border-slate-700"
            style={{ borderColor: `${tone}33`, color: tone }}
          >
            {item.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export function BaseNode({ id, data, definition, children, inputOverrides, outputOverrides, footer, selected }) {
  const updateNodeField = useStore((state) => state.updateNodeField);
  const resolvedDefinition = definition || getDefinitionByType(data?.nodeType);

  if (!resolvedDefinition) {
    return null;
  }

  const mergedData = { ...resolvedDefinition.defaultData, ...data };
  const inputs = inputOverrides ?? resolvedDefinition.inputs ?? [];
  const outputs = outputOverrides ?? resolvedDefinition.outputs ?? [];
  const configFields = resolvedDefinition.configFields ?? [];
  const tone = resolvedDefinition.color ?? '#64748b';

  const handleUpdate = (nodeId, fieldName, fieldValue) => {
    updateNodeField(nodeId, fieldName, fieldValue);
  };

  return (
    <div
      className="relative min-w-[280px] rounded-2xl border bg-white/95 shadow-sm backdrop-blur transition-all duration-150 hover:-translate-y-0.5 hover:shadow-lg dark:border-slate-800 dark:bg-slate-950/95"
      style={{
        borderColor: selected ? tone : undefined,
        boxShadow: selected ? `0 0 0 1px ${tone}, 0 20px 40px -24px ${tone}` : undefined
      }}
    >
      {inputs.map((input, index) => {
        const topPercent = input.positionRatio != null
          ? input.positionRatio * 100
          : inputs.length === 1
            ? 50
            : ((index + 1) / (inputs.length + 1)) * 100;
        return (
          <MagneticHandle
            key={input.id}
            type="target"
            position={Position.Left}
            id={`${id}-${input.id}`}
            tone={tone}
            topPercent={topPercent}
            isLeft={true}
          />
        );
      })}
      {outputs.map((output, index) => {
        const topPercent = output.positionRatio != null
          ? output.positionRatio * 100
          : outputs.length === 1
            ? 50
            : ((index + 1) / (outputs.length + 1)) * 100;
        return (
          <MagneticHandle
            key={output.id}
            type="source"
            position={Position.Right}
            id={`${id}-${output.id}`}
            tone={tone}
            topPercent={topPercent}
            isLeft={false}
          />
        );
      })}
      <div className="rounded-t-2xl border-b border-slate-100 bg-slate-50/80 px-4 py-3 dark:border-slate-800 dark:bg-slate-900/80">
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {resolvedDefinition.label}
            </span>
            <p className="max-w-[220px] text-xs leading-5 text-slate-500 dark:text-slate-400">
              {resolvedDefinition.description}
            </p>
          </div>
          <span
            className="rounded-full px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.16em]"
            style={{ backgroundColor: `${tone}1a`, color: tone }}
          >
            {resolvedDefinition.category}
          </span>
        </div>
      </div>
      <div className="space-y-4 px-4 py-4">
        {children ?? (
          <div className="space-y-2">
            {configFields.map((field) => (
              <ConfigField
                key={field.key}
                field={field}
                value={mergedData[field.key]}
                nodeId={id}
                onUpdate={handleUpdate}
              />
            ))}
          </div>
        )}
        <div className="grid gap-3">
          <HandleSummary title="Inputs" items={inputs} tone={tone} />
          <HandleSummary title="Outputs" items={outputs} tone={tone} />
        </div>
        {footer ? (
          <p className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs leading-5 text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
            {footer}
          </p>
        ) : null}
      </div>
    </div>
  );
}
