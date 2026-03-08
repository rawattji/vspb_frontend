import { InputNode } from '../components/nodes/input/InputNode';
import { OutputNode } from '../components/nodes/output/OutputNode';
import { LLMNode } from '../components/nodes/llm/LLMNode';
import { TextNode } from '../components/nodes/text/TextNode';
import { TransformNode } from '../components/nodes/transform/TransformNode';
import { ConditionalNode } from '../components/nodes/conditional/ConditionalNode';
import { EmbeddingNode } from '../components/nodes/embedding/EmbeddingNode';
import { RetrievalNode } from '../components/nodes/retrieval/RetrievalNode';
import { DocumentLoaderNode } from '../components/nodes/documentLoader/DocumentLoaderNode';

export const nodeTypes = {
  customInput: InputNode,
  customOutput: OutputNode,
  llm: LLMNode,
  text: TextNode,
  transform: TransformNode,
  conditional:ConditionalNode,
  embedding: EmbeddingNode,
  retrieval: RetrievalNode,
  documentLoader: DocumentLoaderNode
};
