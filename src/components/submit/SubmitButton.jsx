import { useState } from 'react';
import { useStore } from '../../store';
import { parsePipeline } from '../../services/pipelineApi';
import { ResultModal } from './ResultModal';

export function SubmitButton() {
  const nodes = useStore((state) => state.nodes);
  const edges = useStore((state) => state.edges);
  const [modalOpen, setModalOpen] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async () => {
    setResult(null);
    setError(null);
    setModalOpen(true);
    try {
      const response = await parsePipeline(nodes, edges);
      setResult(response);
    } catch (err) {
      setError(err.message || 'Failed to parse pipeline');
    }
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setResult(null);
    setError(null);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleSubmit}
        className="rounded-xl bg-sky-500 px-6 py-3 text-sm font-semibold text-white shadow-lg transition hover:bg-sky-600"
      >
        Submit workflow
      </button>
      <ResultModal
        isOpen={modalOpen}
        onClose={handleCloseModal}
        result={result}
        error={error}
      />
    </>
  );
}
