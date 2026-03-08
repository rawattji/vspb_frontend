import { useEffect } from 'react';
import { createPortal } from 'react-dom';

export function ResultModal({ isOpen, onClose, result, error }) {
  useEffect(() => {
    const handleEscape = (event) => {
      if (event.key === 'Escape') onClose();
    };
    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      document.body.style.overflow = 'hidden';
    }
    return () => {
      document.removeEventListener('keydown', handleEscape);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modal = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(2, 6, 23, 0.7)', backdropFilter: 'blur(4px)' }}
      onClick={onClose}
    >
      <div
        className="w-full max-w-xs overflow-hidden rounded-xl shadow-xl"
        style={{
          backgroundColor: 'rgb(15, 23, 42)',
          boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(148, 163, 184, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3" style={{ borderBottom: '1px solid rgba(148, 163, 184, 0.15)' }}>
          <h3 className="text-sm font-semibold" style={{ color: '#e2e8f0' }}>
            Pipeline Analysis
          </h3>
        </div>
        <div className="px-4 py-4">
          {error ? (
            <p className="text-sm" style={{ color: '#f87171' }}>{error}</p>
          ) : result ? (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span style={{ color: '#94a3b8' }}>Nodes</span>
                <span style={{ color: '#f1f5f9' }}>{result.num_nodes}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: '#94a3b8' }}>Edges</span>
                <span style={{ color: '#f1f5f9' }}>{result.num_edges}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span style={{ color: '#94a3b8' }}>Is DAG</span>
                <span style={{ color: result.is_dag ? '#34d399' : '#fbbf24' }}>
                  {result.is_dag ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-sm" style={{ color: '#94a3b8' }}>
              <div
                className="h-4 w-4 shrink-0 animate-spin rounded-full"
                style={{ borderWidth: 2, borderColor: 'rgba(148, 163, 184, 0.3)', borderTopColor: '#6666ff' }}
              />
              Analysing...
            </div>
          )}
        </div>
        <div className="px-4 py-3" style={{ borderTop: '1px solid rgba(148, 163, 184, 0.15)' }}>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-lg bg-slate-700/50 py-2 text-sm font-medium text-slate-200 transition hover:bg-slate-600/50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
