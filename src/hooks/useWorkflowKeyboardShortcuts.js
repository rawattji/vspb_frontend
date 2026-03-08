import { useCallback, useEffect } from 'react';
import { useStore } from '../store';
import {
  buildGraphFromClipboard,
  parseClipboardPayload,
  serializeWorkflowSelection
} from '../utils/pipelineClipboard';

function isEditableTarget(target) {
  if (!(target instanceof HTMLElement)) {
    return false;
  }

  return (
    target.isContentEditable ||
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.tagName === 'SELECT'
  );
}

export function useWorkflowKeyboardShortcuts({ onStatusChange }) {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const getNodeID = useStore((state) => state.getNodeID);
  const selectAllElements = useStore((state) => state.selectAllElements);
  const deleteSelectedElements = useStore((state) => state.deleteSelectedElements);
  const appendGraphFragment = useStore((state) => state.appendGraphFragment);
  const undo = useStore((state) => state.undo);
  const redo = useStore((state) => state.redo);

  const copySelectionToClipboard = useCallback(async () => {
    const payload = serializeWorkflowSelection(nodes, edges);

    if (!payload) {
      onStatusChange?.('Nothing to copy yet');
      return false;
    }

    if (!navigator.clipboard?.writeText) {
      onStatusChange?.('Clipboard access is not available in this browser');
      return false;
    }

    await navigator.clipboard.writeText(payload);
    onStatusChange?.('Workflow JSON copied to clipboard');
    return true;
  }, [edges, nodes, onStatusChange]);

  const pasteGraphFromText = useCallback((text) => {
    const payload = parseClipboardPayload(text);

    if (!payload) {
      return false;
    }

    const graphFragment = buildGraphFromClipboard(payload, getNodeID);
    appendGraphFragment(graphFragment.nodes, graphFragment.edges);
    onStatusChange?.('Workflow JSON pasted into the canvas');
    return true;
  }, [appendGraphFragment, getNodeID, onStatusChange]);

  const pasteGraphFromClipboard = useCallback(async () => {
    if (!navigator.clipboard?.readText) {
      onStatusChange?.('Clipboard read is not available in this browser');
      return false;
    }

    const text = await navigator.clipboard.readText();
    return pasteGraphFromText(text);
  }, [onStatusChange, pasteGraphFromText]);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (isEditableTarget(event.target)) {
        return;
      }

      const usesModifier = event.metaKey || event.ctrlKey;
      const lowerKey = event.key.toLowerCase();
      const isMac = typeof navigator !== 'undefined' && /Mac|iPod|iPhone|iPad/.test(navigator.platform);

      if (usesModifier && lowerKey === 'z') {
        event.preventDefault();
        if (event.shiftKey) {
          redo();
          onStatusChange?.('Redo');
        } else {
          undo();
          onStatusChange?.('Undo');
        }
        return;
      }

      if (usesModifier && lowerKey === 'y' && !isMac) {
        event.preventDefault();
        redo();
        onStatusChange?.('Redo');
        return;
      }

      if (usesModifier && lowerKey === 'a') {
        event.preventDefault();
        selectAllElements();
        onStatusChange?.('Selected all nodes and edges');
        return;
      }

      if (event.key === 'Delete' || event.key === 'Backspace') {
        event.preventDefault();
        deleteSelectedElements();
        onStatusChange?.('Deleted selected elements');
      }
    };

    const handleCopy = (event) => {
      if (isEditableTarget(event.target)) {
        return;
      }

      const payload = serializeWorkflowSelection(nodes, edges);

      if (!payload) {
        return;
      }

      event.preventDefault();
      event.clipboardData?.setData('text/plain', payload);
      onStatusChange?.('Workflow JSON copied to clipboard');
    };

    const handlePaste = (event) => {
      if (isEditableTarget(event.target)) {
        return;
      }

      const text = event.clipboardData?.getData('text/plain');
      if (pasteGraphFromText(text)) {
        event.preventDefault();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    document.addEventListener('copy', handleCopy);
    document.addEventListener('paste', handlePaste);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('copy', handleCopy);
      document.removeEventListener('paste', handlePaste);
    };
  }, [deleteSelectedElements, edges, nodes, onStatusChange, pasteGraphFromText, redo, selectAllElements, undo]);

  return {
    copySelectionToClipboard,
    pasteGraphFromClipboard
  };
}
