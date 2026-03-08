import { PipelineCanvas } from '../flow/PipelineCanvas';
import { SubmitButton } from '../submit/SubmitButton';

const ICON_CLASS = 'h-5 w-5';

function PlusIcon() {
  return (
    <svg className={ICON_CLASS} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg className={ICON_CLASS} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg className={ICON_CLASS} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
    </svg>
  );
}

function PasteIcon() {
  return (
    <svg className={ICON_CLASS} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg className={ICON_CLASS} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
    </svg>
  );
}

function DuplicateIcon() {
  return (
    <svg className={ICON_CLASS} fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth={2}
        d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2zm6-12V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h8a2 2 0 002-2V6z"
      />
    </svg>
  );
}

const btnSquare =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white/95 text-slate-600 shadow-sm transition hover:border-sky-300 hover:bg-sky-50 hover:text-sky-600 dark:border-slate-700 dark:bg-slate-900/95 dark:text-slate-300 dark:hover:border-sky-600 dark:hover:bg-sky-950/50 dark:hover:text-sky-400';

const btnSquareDanger =
  'flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-600 shadow-sm transition hover:bg-rose-100 hover:text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-400 dark:hover:bg-rose-900/50';

export function CanvasWithOverlays({
  theme,
  leftExpanded,
  rightExpanded,
  onOpenNodes,
  onOpenInspector,
  onCopyJson,
  onPasteJson,
  onDeleteSelection,
  onDuplicate,
}) {
  return (
    <div className="relative h-full w-full overflow-visible">
      <PipelineCanvas leftExpanded={leftExpanded} theme={theme} />
      {!leftExpanded && (
        <div className="absolute left-4 top-4 z-[100]">
          <button
            type="button"
            onClick={onOpenNodes}
            className={btnSquare}
            title="Open Node Library"
          >
            <PlusIcon />
          </button>
        </div>
      )}
      {!rightExpanded && (
        <div className="absolute right-4 top-4 z-[100] flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenInspector}
            className={btnSquare}
            title="Open Inspector"
          >
            <InfoIcon />
          </button>
          <button
            type="button"
            onClick={onCopyJson}
            className={btnSquare}
            title="Copy JSON"
          >
            <CopyIcon />
          </button>
          <button
            type="button"
            onClick={onPasteJson}
            className={btnSquare}
            title="Paste JSON"
          >
            <PasteIcon />
          </button>
          <button
            type="button"
            onClick={onDeleteSelection}
            className={btnSquareDanger}
            title="Delete selection"
          >
            <DeleteIcon />
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className={btnSquare}
            title="Duplicate selection"
          >
            <DuplicateIcon />
          </button>
        </div>
      )}
      <div className="fixed bottom-6 left-1/2 z-[100] -translate-x-1/2">
        <SubmitButton />
      </div>
    </div>
  );
}
