import { useMemo } from 'react';
import { useStore } from '../../store';
import { getDefinitionByType } from '../../config/nodeDefinitions';

function DetailRow({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 text-sm">
      <span className="text-slate-500 dark:text-slate-400">{label}</span>
      <span className="max-w-[170px] text-right font-medium text-slate-800 dark:text-slate-100">
        {value}
      </span>
    </div>
  );
}

export function WorkflowInspector({ isExpanded = true, onToggle }) {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);

  const selectedNodes = nodes.filter((node) => node.selected);
  const selectedEdges = edges.filter((edge) => edge.selected);
  const primaryNode = selectedNodes[0] ?? null;
  const primaryDefinition = primaryNode ? getDefinitionByType(primaryNode.type) : null;

  const primaryValues = useMemo(() => {
    if (!primaryNode?.data) {
      return [];
    }

    return Object.entries(primaryNode.data)
      .filter(([key]) => key !== 'id' && key !== 'nodeType')
      .map(([key, value]) => ({
        key,
        value: String(value)
      }));
  }, [primaryNode]);

  if (!isExpanded) {
    return (
      <aside className="flex w-12 flex-col items-center border-l border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60">
        <button
          type="button"
          onClick={onToggle}
          className="mt-3 flex flex-col items-center gap-1 rounded-lg p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          title="Expand Inspector"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
          <span className="text-[10px] font-medium">Inspector</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex h-full min-h-0 w-full flex-col">
      <div className="flex items-center justify-between border-b border-slate-200 p-3 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-950 dark:text-slate-50">
          Inspector
        </h2>
        <button
          type="button"
          onClick={onToggle}
          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          title="Collapse Inspector"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
      </div>
      <div className="space-y-1 border-b border-slate-200 px-3 pb-3 dark:border-slate-800">
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Selection details and shortcuts.
        </p>
      </div>
      <div className="min-h-0 flex-1 space-y-4 overflow-y-auto p-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="space-y-2">
            <DetailRow label="Nodes" value={nodes.length} />
            <DetailRow label="Edges" value={edges.length} />
            <DetailRow label="Selected nodes" value={selectedNodes.length} />
            <DetailRow label="Selected edges" value={selectedEdges.length} />
          </div>
        </section>

        <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Keyboard shortcuts
          </h3>
          <div className="space-y-2 text-sm text-slate-500 dark:text-slate-400">
            <DetailRow label="Select all" value="Ctrl/Cmd + A" />
            <DetailRow label="Marquee select" value="Drag on canvas" />
            <DetailRow label="Add to selection" value="Shift + drag" />
            <DetailRow label="Undo" value="Ctrl/Cmd + Z" />
            <DetailRow label="Redo" value="Ctrl+Y / Cmd+Shift+Z" />
            <DetailRow label="Copy JSON" value="Ctrl/Cmd + C" />
            <DetailRow label="Paste JSON" value="Ctrl/Cmd + V" />
            <DetailRow label="Delete selection" value="Delete / Backspace" />
            <DetailRow label="Delete edge" value="Click edge, then Delete" />
          </div>
        </section>

        {primaryDefinition ? (
          <section className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <div className="space-y-1">
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-400 dark:text-slate-500">
                Selected node
              </p>
              <h3 className="text-base font-semibold text-slate-950 dark:text-slate-50">
                {primaryDefinition.label}
              </h3>
              <p className="text-sm leading-6 text-slate-500 dark:text-slate-400">
                {primaryDefinition.purpose}
              </p>
            </div>
            <div className="space-y-2">
              {primaryValues.map((entry) => (
                <DetailRow key={entry.key} label={entry.key} value={entry.value} />
              ))}
            </div>
          </section>
        ) : (
          <section className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              No node selected
            </h3>
            <p className="text-sm leading-5 text-slate-500 dark:text-slate-400">
              Click a node or marquee-select to inspect. Shift+drag to add to selection.
            </p>
          </section>
        )}
      </div>
    </aside>
  );
}
