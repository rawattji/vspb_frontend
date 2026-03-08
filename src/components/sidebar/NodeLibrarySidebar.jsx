import { useMemo, useState } from 'react';
import { nodeDefinitions, categoryMeta, categoryOrder } from '../../config/nodeDefinitions';

function NodeLibraryItem({ definition }) {
  const handleDragStart = (event) => {
    event.dataTransfer.setData(
      'application/reactflow',
      JSON.stringify({ nodeType: definition.type })
    );
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <button
      type="button"
      draggable
      onDragStart={handleDragStart}
      className="group w-full rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm transition hover:-translate-y-0.5 hover:border-sky-300 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
          {definition.label}
        </p>
        <span
          className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase tracking-wider"
          style={{ backgroundColor: `${definition.color}1a`, color: definition.color }}
        >
          {definition.category}
        </span>
      </div>
      <p className="mt-1 text-xs leading-snug text-slate-500 dark:text-slate-400">
        {definition.description}
      </p>
    </button>
  );
}

export function NodeLibrarySidebar({ isExpanded = true, onToggle }) {
  const [searchValue, setSearchValue] = useState('');
  const [expandedCategories, setExpandedCategories] = useState(() =>
    Object.fromEntries(categoryOrder.map((c) => [c, true]))
  );

  const groupedDefinitions = useMemo(() => {
    const search = searchValue.trim().toLowerCase();
    const filteredDefinitions = nodeDefinitions.filter((def) => {
      if (!search) return true;
      return [def.label, def.description, def.category]
        .join(' ')
        .toLowerCase()
        .includes(search);
    });

    const groups = {};
    for (const cat of categoryOrder) {
      const defs = filteredDefinitions.filter((d) => d.category === cat);
      if (defs.length) groups[cat] = defs;
    }
    return groups;
  }, [searchValue]);

  const toggleCategory = (cat) => {
    setExpandedCategories((prev) => ({ ...prev, [cat]: !prev[cat] }));
  };

  if (!isExpanded) {
    return (
      <aside className="flex w-12 flex-col items-center border-r border-slate-200 bg-slate-50/80 dark:border-slate-800 dark:bg-slate-950/60">
        <button
          type="button"
          onClick={onToggle}
          className="mt-3 flex flex-col items-center gap-1 rounded-lg p-2 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          title="Expand Node Library"
        >
          <svg
            className="h-5 w-5"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          <span className="text-[10px] font-medium">Nodes</span>
        </button>
      </aside>
    );
  }

  return (
    <aside className="flex h-full min-h-0 w-full flex-col">
      <div className="shrink-0 flex items-center justify-between border-b border-slate-200 p-3 dark:border-slate-800">
        <h2 className="text-base font-semibold text-slate-950 dark:text-slate-50">
          Node Library
        </h2>
        <button
          type="button"
          onClick={onToggle}
          className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-300"
          title="Collapse Node Library"
        >
          <svg
            className="h-4 w-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      <input
        type="text"
        value={searchValue}
        onChange={(e) => setSearchValue(e.target.value)}
        placeholder="Search nodes..."
        className="mx-3 mt-3 shrink-0 w-[calc(100%-1.5rem)] rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none transition focus:border-sky-400 focus:ring-2 focus:ring-sky-400/20 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"
      />
      <div className="min-h-0 flex-1 overflow-y-auto p-3">
        {Object.entries(groupedDefinitions).map(([category, definitions]) => {
          const meta = categoryMeta[category] ?? { label: category, description: '' };
          const isOpen = expandedCategories[category] ?? true;
          return (
            <section key={category} className="mb-4">
              <button
                type="button"
                onClick={() => toggleCategory(category)}
                className="flex w-full items-center gap-2 py-2 text-left"
              >
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  {meta.label}
                </span>
                <svg
                  className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition ${isOpen ? 'rotate-90' : ''}`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              {meta.description && (
                <p className="mb-2 text-[11px] leading-snug text-slate-400 dark:text-slate-500">
                  {meta.description}
                </p>
              )}
              {isOpen && (
                <div className="space-y-2">
                  {definitions.map((def) => (
                    <NodeLibraryItem key={def.type} definition={def} />
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </aside>
  );
}
