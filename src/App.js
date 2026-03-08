import { useEffect, useMemo, useState } from 'react';
import { CanvasWithOverlays } from './components/layout/CanvasWithOverlays';
import { EditorTopBar } from './components/layout/EditorTopBar';
import { NodeLibrarySidebar } from './components/sidebar/NodeLibrarySidebar';
import { WorkflowInspector } from './components/sidebar/WorkflowInspector';
import { useWorkflowKeyboardShortcuts } from './hooks/useWorkflowKeyboardShortcuts';
import { useStore } from './store';

function getInitialTheme() {
  const storedTheme = localStorage.getItem('pipeline_editor_theme');
  if (storedTheme === 'light' || storedTheme === 'dark') {
    return storedTheme;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function App() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [leftExpanded, setLeftExpanded] = useState(false);
  const [rightExpanded, setRightExpanded] = useState(false);
  const duplicateSelectedElements = useStore((state) => state.duplicateSelectedElements);
  const deleteSelectedElements = useStore((state) => state.deleteSelectedElements);
  const {
    copySelectionToClipboard,
    pasteGraphFromClipboard,
  } = useWorkflowKeyboardShortcuts({});

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('pipeline_editor_theme', theme);
  }, [theme]);

  const shellClassName = useMemo(
    () => 'min-h-screen bg-slate-100 text-slate-950 transition-colors dark:bg-slate-950 dark:text-slate-50',
    []
  );

  const handleDuplicate = () => {
    duplicateSelectedElements();
  };

  const handleDelete = () => {
    deleteSelectedElements();
  };

  return (
    <div className={theme === 'dark' ? 'dark' : ''}>
      <div className={shellClassName}>
        <EditorTopBar
          theme={theme}
          onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        />
        <div className="relative h-[calc(100vh-76px)]">
          <div className="absolute inset-0" style={{ minHeight: 0 }}>
            <CanvasWithOverlays
              theme={theme}
              leftExpanded={leftExpanded}
              rightExpanded={rightExpanded}
              onOpenNodes={() => setLeftExpanded(true)}
              onOpenInspector={() => setRightExpanded(true)}
              onCopyJson={copySelectionToClipboard}
              onPasteJson={pasteGraphFromClipboard}
              onDeleteSelection={handleDelete}
              onDuplicate={handleDuplicate}
            />
          </div>
          {leftExpanded && (
            <aside
              className="absolute inset-y-0 left-0 z-40 w-72 border-r border-slate-200 bg-slate-50/95 shadow-xl backdrop-blur dark:border-slate-800 dark:bg-slate-950/95"
              style={{ animation: 'slideInLeft 0.2s ease-out' }}
            >
              <NodeLibrarySidebar
                isExpanded={true}
                onToggle={() => setLeftExpanded(false)}
              />
            </aside>
          )}
          {rightExpanded && (
            <aside
              className="absolute inset-y-0 right-0 z-40 w-72 border-l border-slate-200 bg-slate-50/95 shadow-xl backdrop-blur dark:border-slate-800 dark:bg-slate-950/95"
              style={{ animation: 'slideInRight 0.2s ease-out' }}
            >
              <WorkflowInspector
                isExpanded={true}
                onToggle={() => setRightExpanded(false)}
              />
            </aside>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
