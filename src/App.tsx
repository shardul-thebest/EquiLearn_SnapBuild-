import { useState, useMemo } from 'react';
import {
  DndContext,
  DragOverlay,
  pointerWithin,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import type { DragEndEvent, DragStartEvent } from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { v4 as uuidv4 } from 'uuid';
import { BLOCK_CATEGORIES, PREDEFINED_BLOCKS } from './data';
import { BlockCard } from './components/BlockCard';
import { DraggableSidebarBlock } from './components/DraggableSidebarBlock';
import { SortableBlock } from './components/SortableBlock';
import { validateChain } from './logic/validation';
import type { BlockInstance, BlockTemplate } from './types';
import { Download, Trash2, AlertCircle, CheckCircle } from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';

// Component for the Drop Zone
function CanvasArea({ blocks, onDelete }: { blocks: BlockInstance[], onDelete: (id: string) => void }) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-drop-zone',
  });

  return (
    <div
      ref={setNodeRef}
      className={`drop-zone ${isOver ? 'active' : ''} ${blocks.length === 0 ? 'flex items-center justify-center' : ''}`}
    >
      {blocks.length === 0 ? (
        <div className="text-center text-gray-400 p-8 border-2 border-dashed border-gray-200 rounded-xl">
          <p className="text-lg font-semibold mb-2">Build Your Program</p>
          <p className="text-sm">Drag blocks from the left sidebar to start.</p>
        </div>
      ) : (
        <SortableContext
          items={blocks.map(b => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {blocks.map((block) => (
            <div key={block.id} className="chain-item w-full">
              <SortableBlock block={block} onDelete={onDelete} />
            </div>
          ))}
        </SortableContext>
      )}
    </div>
  );
}

export default function App() {
  const [blocks, setBlocks] = useState<BlockInstance[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<BlockTemplate | null>(null);
  const [activeDragItem, setActiveDragItem] = useState<BlockInstance | null>(null);
  const [showOutput, setShowOutput] = useState(false);

  const sensors = useSensors(
    useSensor(MouseSensor, {
      activationConstraint: {
        distance: 0,
      },
    }),
    useSensor(TouchSensor, {
      activationConstraint: {
        delay: 200,
        tolerance: 5,
      },
    })
  );

  const validation = useMemo(() => validateChain(blocks), [blocks]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    setActiveId(active.id as string);
    if (String(active.id).startsWith('template-')) {
      setActiveTemplate(active.data.current?.template);
    } else {
      // Dragging an existing block
      const block = blocks.find(b => b.id === active.id);
      if (block) setActiveDragItem(block);
    }
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    // Reset drag state
    setActiveId(null);
    setActiveTemplate(null);
    setActiveDragItem(null);

    if (!over) return;

    const isInternalSort = !String(active.id).startsWith('template-');

    // Handling Internal Reorder
    if (isInternalSort) {
      if (active.id !== over.id) {
        setBlocks((items) => {
          const oldIndex = items.findIndex((item) => item.id === active.id);
          const newIndex = items.findIndex((item) => item.id === over.id);
          if (oldIndex !== -1 && newIndex !== -1) {
            return arrayMove(items, oldIndex, newIndex);
          }
          return items;
        });
      }
      return;
    }

    // Handling New Item Drop
    if (String(active.id).startsWith('template-')) {
      const template = active.data.current?.template as BlockTemplate;
      if (!template) return;

      const newBlock: BlockInstance = {
        id: uuidv4(),
        templateId: template.id,
        type: template.type,
        content: template.content
      };

      // If dropped over a specific item in the sortable list, insert there
      if (over.id !== 'canvas-drop-zone') {
        // Dropped over another block
        setBlocks((items) => {
          const overIndex = items.findIndex((item) => item.id === over.id);
          if (overIndex !== -1) {
            // Insert after? or before? Usually over depends on direction.
            // Simplest: Insert at index of over item (shifting it down) or after.
            // Let's insert *after* for intuitive flow if moving downwards, but dnd-kit logic is complex here.
            // We'll insert AT the index (pushing existing down).
            const newItems = [...items];
            newItems.splice(overIndex + 1, 0, newBlock); // Insert AFTER
            return newItems;
          }
          return [...items, newBlock];
        });
      } else {
        // Dropped on the container (empty space)
        setBlocks((items) => [...items, newBlock]);
      }
    }
  };

  const handleDelete = (id: string) => {
    setBlocks(blocks.filter(b => b.id !== id));
  };

  const handleClear = () => {
    if (confirm('Are you sure you want to clear the canvas?')) {
      setBlocks([]);
    }
  }

  // Generate Output
  const generateLFA = () => {
    // Convert linear blocks to structured LFA if possible, or just list them
    // LFA Structure: Goal, Outcome, Outputs, Activities.
    // Mapping:
    // Goal -> Problem (inverse) + Impact?
    // Outcome -> Student Outcome
    // Output -> Indicator?
    // Activity -> Practice Change
    // Inputs -> Stakeholder?

    // Function to generate content for JSON/Table
    return {
      project: "My Equitable Education Program",
      problemStatement: blocks.filter(b => b.type === 'Problem').map(b => b.content),
      outcomes: blocks.filter(b => b.type === 'Student Outcome').map(b => b.content),
      practiceChanges: blocks.filter(b => b.type === 'Practice Change').map(b => b.content),
      stakeholders: blocks.filter(b => b.type === 'Stakeholder').map(b => b.content),
      indicators: blocks.filter(b => b.type === 'Indicator').map(b => b.content),
      logicChain: blocks.map(b => ({ type: b.type, content: b.content }))
    };
  };

  return (
    <div className="app-container">
      {/* Sidebar */}
      <div className="sidebar">
        <h2 className="flex items-center gap-2">
          <span role="img" aria-label="puzzle">🧩</span> Blocks
        </h2>
        <div className="flex flex-col gap-6">
          {BLOCK_CATEGORIES.map(cat => (
            <div key={cat}>
              <h3 className="text-xs font-bold text-gray-500 uppercase mb-3 tracking-wider">{cat}</h3>
              {PREDEFINED_BLOCKS.filter(b => b.type === cat).map(block => (
                <DraggableSidebarBlock key={block.id} template={block} />
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="main-area">
        {/* Top Bar */}
        <header className="top-bar">
          <h1>EquiLearn SnapBuild</h1>
          <div className="flex gap-3">
            <button onClick={handleClear} className="btn btn-outline text-red-500 border-red-200 hover:bg-red-50" title="Clear Canvas">
              <Trash2 size={18} />
            </button>
            <button onClick={() => setShowOutput(true)} className="btn btn-primary flex items-center gap-2">
              <Download size={18} /> Export Framework
            </button>
          </div>
        </header>

        {/* Validation Bar */}
        <div className="px-6 pt-4 pb-0">
          <div className={`validation-toast ${validation.isValid ? 'validation-success' : 'validation-error'}`}>
            {validation.isValid ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <div className="flex flex-col">
              <span className="font-bold">{validation.isValid ? 'Logic Valid' : 'Logic Issues Found'}</span>
              <span className="text-sm opacity-90">
                {validation.messages.length > 0 ? validation.messages[0] : 'Start adding blocks.'}
              </span>
            </div>
            {validation.messages.length > 1 && (
              <span className="text-xs ml-auto underline cursor-help" title={validation.messages.join('\n')}>
                +{validation.messages.length - 1} more
              </span>
            )}
          </div>
        </div>

        {/* Canvas */}
        <DndContext
          sensors={sensors}
          collisionDetection={pointerWithin}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
        >
          <div className="canvas-container">
            <CanvasArea blocks={blocks} onDelete={handleDelete} />
          </div>

          <DragOverlay>
            {activeId ? (
              <div style={{ transform: 'rotate(5deg)' }}>
                <BlockCard
                  isOverlay
                  type={activeTemplate?.type || activeDragItem?.type!}
                  content={activeTemplate?.content || activeDragItem?.content || ''}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      {/* Output Modal */}
      {showOutput && (
        <div className="modal-overlay" onClick={() => setShowOutput(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Logical Framework Output</h2>
              <button onClick={() => setShowOutput(false)} className="text-gray-500 hover:text-black">&times;</button>
            </div>

            <p className="mb-4 text-gray-600">Your visual logic converted into a standard framework format.</p>

            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="border p-4 rounded bg-gray-50">
                <h3 className="font-bold mb-2 text-red-800">Problems</h3>
                <ul className="list-disc pl-5">{blocks.filter(b => b.type === 'Problem').map(b => <li key={b.id}>{b.content}</li>)}</ul>
              </div>
              <div className="border p-4 rounded bg-gray-50">
                <h3 className="font-bold mb-2 text-green-800">Outcomes</h3>
                <ul className="list-disc pl-5">{blocks.filter(b => b.type === 'Student Outcome').map(b => <li key={b.id}>{b.content}</li>)}</ul>
              </div>
            </div>

            <h3 className="font-bold mb-2">JSON Structure</h3>
            <pre className="output-pre text-sm">
              {JSON.stringify(generateLFA(), null, 2)}
            </pre>

            <div className="mt-6 flex justify-end">
              <button
                className="btn btn-primary"
                onClick={() => {
                  navigator.clipboard.writeText(JSON.stringify(generateLFA(), null, 2));
                  alert('Copied JSON to clipboard!');
                }}
              >
                Copy JSON
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
