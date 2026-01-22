import { useState, useMemo, useEffect, useCallback } from 'react';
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
  verticalListSortingStrategy
} from '@dnd-kit/sortable';
import { v4 as uuidv4 } from 'uuid';
import { BLOCK_CATEGORIES, PREDEFINED_BLOCKS, BLOCK_ICONS } from './data';
import { PROGRAM_TEMPLATES, loadTemplate } from './templates';
import { processAIQuery } from './ai-assistant';
import { BlockCard } from './components/BlockCard';
import { DraggableSidebarBlock } from './components/DraggableSidebarBlock';
import { SortableBlock } from './components/SortableBlock';
import { validateChain } from './logic/validation';
import type { BlockInstance, BlockTemplate, BlockType } from './types';
import { 
  Download, 
  Trash2, 
  CheckCircle, 
  Sparkles, 
  X, 
  Copy, 
  Layers,
  ArrowRight,
  Lightbulb,
  Info,
  AlertTriangle,
  Target,
  Users,
  BarChart3,
  Zap,
  Save,
  Printer,
  Bot,
  Send,
  User,
  Wand2
} from 'lucide-react';
import { useDroppable } from '@dnd-kit/core';

// Component for the Drop Zone
function CanvasArea({ blocks, onDelete, onUpdate }: {
  blocks: BlockInstance[],
  onDelete: (id: string) => void,
  onUpdate: (id: string, newContent: string) => void
}) {
  const { setNodeRef, isOver } = useDroppable({
    id: 'canvas-drop-zone',
  });

  return (
    <div
      ref={setNodeRef}
      className={`drop-zone ${isOver ? 'active' : ''}`}
    >
      {blocks.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">
            <Layers size={28} color="white" />
          </div>
          <h3 className="empty-state-title">Build Your Program Logic</h3>
          <p className="empty-state-text">
            Drag blocks from the sidebar to create your program's theory of change
          </p>
          <div className="empty-state-hint">
            <ArrowRight size={14} />
            <span>Start with a Problem block</span>
          </div>
        </div>
      ) : (
        <SortableContext
          items={blocks.map(b => b.id)}
          strategy={verticalListSortingStrategy}
        >
          {blocks.map((block) => (
            <div key={block.id} className="chain-item" style={{ width: '100%' }}>
              <SortableBlock block={block} onDelete={onDelete} onUpdate={onUpdate} />
            </div>
          ))}
        </SortableContext>
      )}
    </div>
  );
}

// Get validation status icon
function getValidationIcon(status: string) {
  switch (status) {
    case 'success':
      return <CheckCircle size={18} />;
    case 'warning':
      return <AlertTriangle size={18} />;
    case 'empty':
      return <Info size={18} />;
    default:
      return <Lightbulb size={18} />;
  }
}

// Get validation CSS class
function getValidationClass(status: string) {
  switch (status) {
    case 'success':
      return 'validation-success';
    case 'warning':
      return 'validation-warning';
    case 'empty':
      return 'validation-info';
    default:
      return 'validation-info';
  }
}

// Get icon for block type in output
function getBlockIcon(type: BlockType) {
  const icons = {
    'Problem': AlertTriangle,
    'Student Outcome': Target,
    'Practice Change': Lightbulb,
    'Stakeholder': Users,
    'Indicator': BarChart3
  };
  const Icon = icons[type];
  return <Icon size={16} />;
}

// Completeness Dashboard Component
function CompletenessDashboard({ blocks }: { blocks: BlockInstance[] }) {
  const counts = {
    problem: blocks.filter(b => b.type === 'Problem').length,
    outcome: blocks.filter(b => b.type === 'Student Outcome').length,
    practice: blocks.filter(b => b.type === 'Practice Change').length,
    stakeholder: blocks.filter(b => b.type === 'Stakeholder').length,
    indicator: blocks.filter(b => b.type === 'Indicator').length,
  };
  
  const filledCount = Object.values(counts).filter(c => c > 0).length;
  const isComplete = filledCount === 5;
  
  return (
    <div className="completeness-bar">
      <div className="completeness-items">
        <div className={`completeness-item problem ${counts.problem > 0 ? 'filled' : 'empty'}`}>
          <AlertTriangle size={12} /> {counts.problem}
        </div>
        <div className={`completeness-item outcome ${counts.outcome > 0 ? 'filled' : 'empty'}`}>
          <Target size={12} /> {counts.outcome}
        </div>
        <div className={`completeness-item practice ${counts.practice > 0 ? 'filled' : 'empty'}`}>
          <Lightbulb size={12} /> {counts.practice}
        </div>
        <div className={`completeness-item stakeholder ${counts.stakeholder > 0 ? 'filled' : 'empty'}`}>
          <Users size={12} /> {counts.stakeholder}
        </div>
        <div className={`completeness-item indicator ${counts.indicator > 0 ? 'filled' : 'empty'}`}>
          <BarChart3 size={12} /> {counts.indicator}
        </div>
      </div>
      <div className={`completeness-score ${isComplete ? 'complete' : ''}`}>
        {isComplete ? '✓ Complete' : `${filledCount}/5`}
      </div>
    </div>
  );
}

// Auto-save Toast Component
function SaveToast({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="save-toast">
      <Save size={14} />
      <span>Progress saved</span>
    </div>
  );
}

// STORAGE KEY
const STORAGE_KEY = 'equilearn-project-state';

export default function App() {
  // Load initial state from local storage or empty
  const [blocks, setBlocks] = useState<BlockInstance[]>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  });

  // Auto-save state
  const [showSaveToast, setShowSaveToast] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  
  // AI Chat state
  const [showAIPanel, setShowAIPanel] = useState(false);
  const [aiMessages, setAiMessages] = useState<Array<{
    role: 'user' | 'ai';
    content: string;
    suggestedBlocks?: BlockInstance[];
  }>>([{
    role: 'ai',
    content: "Hi! I'm your **AI Program Designer**. I can help you:\n\n🎯 Generate complete program structures\n📋 Review your logic for gaps\n💡 Suggest what to add next\n\nTry saying **\"Generate a literacy program\"** or **\"Review my design\"**!"
  }]);
  const [aiInput, setAiInput] = useState('');
  const [aiLoading, setAiLoading] = useState(false);
  
  // Save to local storage whenever blocks change
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(blocks));
    // Show save toast (but not on initial load)
    if (blocks.length > 0) {
      setShowSaveToast(true);
      const timer = setTimeout(() => setShowSaveToast(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [blocks]);
  
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeTemplate, setActiveTemplate] = useState<BlockTemplate | null>(null);
  const [activeDragItem, setActiveDragItem] = useState<BlockInstance | null>(null);
  const [showOutput, setShowOutput] = useState(false);
  
  // Load a template
  const handleLoadTemplate = useCallback((templateId: string) => {
    const template = PROGRAM_TEMPLATES.find(t => t.id === templateId);
    if (template) {
      if (blocks.length > 0) {
        if (!confirm('This will replace your current blocks. Continue?')) {
          return;
        }
      }
      setBlocks(loadTemplate(template));
      setShowTemplates(false);
    }
  }, [blocks.length]);
  
  // AI Chat handler
  const handleAISend = useCallback(async () => {
    if (!aiInput.trim() || aiLoading) return;
    
    const userMessage = aiInput.trim();
    setAiInput('');
    setAiMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setAiLoading(true);
    
    // Small delay to feel natural
    await new Promise(resolve => setTimeout(resolve, 500 + Math.random() * 500));
    
    const response = await processAIQuery(userMessage, blocks);
    setAiMessages(prev => [...prev, { 
      role: 'ai', 
      content: response.message,
      suggestedBlocks: response.suggestedBlocks
    }]);
    setAiLoading(false);
  }, [aiInput, aiLoading, blocks]);
  
  // Apply AI-suggested blocks
  const handleApplyAIBlocks = useCallback((newBlocks: BlockInstance[]) => {
    if (blocks.length > 0) {
      if (!confirm('This will replace your current canvas. Continue?')) {
        return;
      }
    }
    setBlocks(newBlocks);
    setAiMessages(prev => [...prev, {
      role: 'ai',
      content: '✅ Done! I\'ve loaded the program onto your canvas. Feel free to edit any block by double-clicking it, or drag to reorder.'
    }]);
  }, [blocks.length]);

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

  const handleUpdateBlock = (id: string, newContent: string) => {
    setBlocks(blocks.map(b => b.id === id ? { ...b, content: newContent } : b));
  };

  const handleCreateCustom = (type: any) => {
    const text = prompt(`Enter text for new ${type} block:`);
    if (text) {
      const newBlock: BlockInstance = {
        id: uuidv4(),
        templateId: 'custom',
        type: type,
        content: text
      };
      setBlocks([...blocks, newBlock]);
    }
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
    <DndContext
      sensors={sensors}
      collisionDetection={pointerWithin}
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
    >
      <div className="app-container">
        {/* Sidebar */}
        <aside className="sidebar">
          <h2>
            <Layers size={20} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'middle' }} />
            Block Library
          </h2>
          
          <div className="sidebar-content">
            {/* Custom block creation */}
            <div className="custom-section">
              <div className="custom-section-title">Create Custom Block</div>
              <div className="custom-buttons-grid">
                {BLOCK_CATEGORIES.map(cat => {
                  const Icon = BLOCK_ICONS[cat];
                  return (
                    <button
                      key={cat}
                      onClick={() => handleCreateCustom(cat)}
                      className="custom-btn"
                      title={`Create custom ${cat} block`}
                    >
                      <Icon size={12} style={{ display: 'inline', marginRight: '4px', verticalAlign: 'middle' }} />
                      {cat.split(' ')[0]}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Predefined blocks by category */}
            {BLOCK_CATEGORIES.map(cat => (
              <div key={cat} className="category-section">
                <div className="category-header">{cat}</div>
                {PREDEFINED_BLOCKS.filter(b => b.type === cat).map(block => (
                  <div key={block.id} className="sidebar-block">
                    <DraggableSidebarBlock template={block} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        </aside>

        {/* Main Content */}
        <main className="main-area">
          {/* Top Bar */}
          <header className="top-bar">
            <div className="top-bar-brand">
              <div className="top-bar-logo">
                <Sparkles size={20} color="white" />
              </div>
              <h1>EquiLearn SnapBuild</h1>
            </div>
            <div className="top-bar-actions">
              <button 
                onClick={() => setShowAIPanel(true)} 
                className="ai-trigger-btn"
                title="Open AI Assistant"
              >
                <Bot size={16} />
                AI Assistant
                <span className="pulse-dot" />
              </button>
              <button 
                onClick={() => setShowTemplates(true)} 
                className="quick-start-btn"
                title="Load a pre-built template"
              >
                <Zap size={16} />
                Templates
              </button>
              <button 
                onClick={handleClear} 
                className="btn btn-danger btn-icon" 
                title="Clear Canvas"
                aria-label="Clear all blocks"
              >
                <Trash2 size={18} />
              </button>
              <button 
                onClick={() => setShowOutput(true)} 
                className="btn btn-primary"
                disabled={blocks.length === 0}
              >
                <Download size={18} />
                Export
              </button>
            </div>
          </header>

          {/* Validation Bar */}
          <div className="validation-bar">
            <div className={`validation-toast ${getValidationClass(validation.status)}`}>
              <div className="validation-toast-icon">
                {getValidationIcon(validation.status)}
              </div>
              <div className="validation-toast-content">
                <span className="validation-toast-title">{validation.title}</span>
                <span className="validation-toast-message">
                  {validation.messages[0]}
                </span>
              </div>
              {validation.messages.length > 1 && (
                <span 
                  className="validation-toast-more" 
                  title={validation.messages.slice(1).join('\n')}
                >
                  +{validation.messages.length - 1} more
                </span>
              )}
            </div>
          </div>

          {/* Completeness Dashboard - only show when there are blocks */}
          {blocks.length > 0 && (
            <div className="validation-bar" style={{ paddingTop: 0 }}>
              <CompletenessDashboard blocks={blocks} />
            </div>
          )}

          {/* Canvas */}
          <div className="canvas-container">
            <CanvasArea blocks={blocks} onDelete={handleDelete} onUpdate={handleUpdateBlock} />
          </div>

          <DragOverlay>
            {activeId ? (
              <BlockCard
                isOverlay
                type={activeTemplate?.type || activeDragItem?.type!}
                content={activeTemplate?.content || activeDragItem?.content || ''}
              />
            ) : null}
          </DragOverlay>
        </main>

        {/* Output Modal */}
        {showOutput && (
          <div className="modal-overlay" onClick={() => setShowOutput(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2 className="modal-title">Program Logic Framework</h2>
                  <p className="modal-subtitle">Your visual logic chain converted to a structured framework</p>
                </div>
                <button 
                  onClick={() => setShowOutput(false)} 
                  className="modal-close"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Output Cards Grid */}
              <div className="output-grid">
                {/* Problems Card */}
                <div className="output-card problem">
                  <div className="output-card-header">
                    <div className="output-card-icon">
                      {getBlockIcon('Problem')}
                    </div>
                    <h3 className="output-card-title">Problems Identified</h3>
                  </div>
                  {blocks.filter(b => b.type === 'Problem').length > 0 ? (
                    <ul className="output-card-list">
                      {blocks.filter(b => b.type === 'Problem').map(b => (
                        <li key={b.id} className="output-card-item">{b.content}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="output-card-empty">No problems added yet</p>
                  )}
                </div>

                {/* Outcomes Card */}
                <div className="output-card outcome">
                  <div className="output-card-header">
                    <div className="output-card-icon">
                      {getBlockIcon('Student Outcome')}
                    </div>
                    <h3 className="output-card-title">Expected Outcomes</h3>
                  </div>
                  {blocks.filter(b => b.type === 'Student Outcome').length > 0 ? (
                    <ul className="output-card-list">
                      {blocks.filter(b => b.type === 'Student Outcome').map(b => (
                        <li key={b.id} className="output-card-item">{b.content}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="output-card-empty">No outcomes defined yet</p>
                  )}
                </div>

                {/* Practice Changes Card */}
                <div className="output-card practice">
                  <div className="output-card-header">
                    <div className="output-card-icon">
                      {getBlockIcon('Practice Change')}
                    </div>
                    <h3 className="output-card-title">Practice Changes</h3>
                  </div>
                  {blocks.filter(b => b.type === 'Practice Change').length > 0 ? (
                    <ul className="output-card-list">
                      {blocks.filter(b => b.type === 'Practice Change').map(b => (
                        <li key={b.id} className="output-card-item">{b.content}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="output-card-empty">No practice changes added</p>
                  )}
                </div>

                {/* Stakeholders Card */}
                <div className="output-card stakeholder">
                  <div className="output-card-header">
                    <div className="output-card-icon">
                      {getBlockIcon('Stakeholder')}
                    </div>
                    <h3 className="output-card-title">Key Stakeholders</h3>
                  </div>
                  {blocks.filter(b => b.type === 'Stakeholder').length > 0 ? (
                    <ul className="output-card-list">
                      {blocks.filter(b => b.type === 'Stakeholder').map(b => (
                        <li key={b.id} className="output-card-item">{b.content}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="output-card-empty">No stakeholders identified</p>
                  )}
                </div>

                {/* Indicators Card */}
                <div className="output-card indicator">
                  <div className="output-card-header">
                    <div className="output-card-icon">
                      {getBlockIcon('Indicator')}
                    </div>
                    <h3 className="output-card-title">Success Indicators</h3>
                  </div>
                  {blocks.filter(b => b.type === 'Indicator').length > 0 ? (
                    <ul className="output-card-list">
                      {blocks.filter(b => b.type === 'Indicator').map(b => (
                        <li key={b.id} className="output-card-item">{b.content}</li>
                      ))}
                    </ul>
                  ) : (
                    <p className="output-card-empty">No indicators defined</p>
                  )}
                </div>
              </div>

              {/* Logic Flow Visualization */}
              {blocks.length > 0 && (
                <div className="output-section">
                  <div className="output-section-title">Logic Flow Sequence</div>
                  <div className="logic-flow">
                    {blocks.map((block) => (
                      <div key={block.id} className="logic-flow-item">
                        <span 
                          className="logic-flow-type"
                          style={{
                            backgroundColor: 
                              block.type === 'Problem' ? 'var(--col-problem)' :
                              block.type === 'Student Outcome' ? 'var(--col-outcome)' :
                              block.type === 'Practice Change' ? 'var(--col-practice)' :
                              block.type === 'Stakeholder' ? 'var(--col-stakeholder)' :
                              'var(--col-indicator)',
                            color:
                              block.type === 'Problem' ? 'var(--col-problem-dark)' :
                              block.type === 'Student Outcome' ? 'var(--col-outcome-dark)' :
                              block.type === 'Practice Change' ? 'var(--col-practice-dark)' :
                              block.type === 'Stakeholder' ? 'var(--col-stakeholder-dark)' :
                              'var(--col-indicator-dark)'
                          }}
                        >
                          {block.type.split(' ')[0]}
                        </span>
                        <span className="logic-flow-content">{block.content}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* JSON Output */}
              <div className="output-section">
                <div className="output-section-title">JSON Export</div>
                <pre className="output-pre">
                  {JSON.stringify(generateLFA(), null, 2)}
                </pre>
              </div>

              <div className="modal-footer">
                <button
                  className="btn btn-outline"
                  onClick={() => setShowOutput(false)}
                >
                  Close
                </button>
                <button
                  className="btn btn-outline"
                  onClick={() => window.print()}
                >
                  <Printer size={16} />
                  Print
                </button>
                <button
                  className="btn btn-primary"
                  onClick={() => {
                    navigator.clipboard.writeText(JSON.stringify(generateLFA(), null, 2));
                    const btn = document.activeElement as HTMLButtonElement;
                    const originalText = btn.innerHTML;
                    btn.innerHTML = '<span>Copied!</span>';
                    setTimeout(() => { btn.innerHTML = originalText; }, 1500);
                  }}
                >
                  <Copy size={16} />
                  Copy JSON
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Templates Modal */}
        {showTemplates && (
          <div className="modal-overlay" onClick={() => setShowTemplates(false)}>
            <div className="modal-content" onClick={e => e.stopPropagation()}>
              <div className="modal-header">
                <div>
                  <h2 className="modal-title">Quick Start Templates</h2>
                  <p className="modal-subtitle">Choose a pre-built program template to get started instantly</p>
                </div>
                <button 
                  onClick={() => setShowTemplates(false)} 
                  className="modal-close"
                  aria-label="Close modal"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="templates-grid">
                {PROGRAM_TEMPLATES.map(template => (
                  <button
                    key={template.id}
                    className="template-card"
                    onClick={() => handleLoadTemplate(template.id)}
                  >
                    <div className="template-card-icon">{template.icon}</div>
                    <div className="template-card-category">{template.category}</div>
                    <h3 className="template-card-name">{template.name}</h3>
                    <p className="template-card-desc">{template.description}</p>
                    <div className="template-card-blocks">
                      {template.blocks.map((block, i) => (
                        <div 
                          key={i}
                          className="template-block-dot"
                          style={{
                            backgroundColor: 
                              block.type === 'Problem' ? 'var(--col-problem-dark)' :
                              block.type === 'Student Outcome' ? 'var(--col-outcome-dark)' :
                              block.type === 'Practice Change' ? 'var(--col-practice-dark)' :
                              block.type === 'Stakeholder' ? 'var(--col-stakeholder-dark)' :
                              'var(--col-indicator-dark)'
                          }}
                          title={block.type}
                        />
                      ))}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* Auto-save Toast */}
        <SaveToast visible={showSaveToast} />
        
        {/* AI Chat Panel */}
        {showAIPanel && (
          <div className="ai-panel">
            <div className="ai-panel-header">
              <div className="ai-panel-title">
                <Bot size={20} />
                AI Program Designer
              </div>
              <button 
                className="ai-panel-close"
                onClick={() => setShowAIPanel(false)}
              >
                <X size={18} />
              </button>
            </div>
            
            {/* Quick Prompts */}
            <div className="ai-quick-prompts">
              <div className="ai-quick-prompts-label">Quick Actions</div>
              <div className="ai-quick-prompts-grid">
                <button 
                  className="ai-quick-prompt"
                  onClick={() => { setAiInput('Generate a literacy program'); handleAISend(); }}
                >
                  📚 Literacy Program
                </button>
                <button 
                  className="ai-quick-prompt"
                  onClick={() => { setAiInput('Generate a teacher training program'); handleAISend(); }}
                >
                  👩‍🏫 Teacher Training
                </button>
                <button 
                  className="ai-quick-prompt"
                  onClick={() => { setAiInput('Review my program'); handleAISend(); }}
                >
                  📋 Review Design
                </button>
                <button 
                  className="ai-quick-prompt"
                  onClick={() => { setAiInput('What should I add next?'); handleAISend(); }}
                >
                  💡 Suggest Next
                </button>
              </div>
            </div>
            
            {/* Messages */}
            <div className="ai-panel-messages">
              {aiMessages.map((msg, idx) => (
                <div key={idx} className={`ai-message ${msg.role}`}>
                  <div className={`ai-message-avatar ${msg.role}`}>
                    {msg.role === 'ai' ? <Bot size={16} /> : <User size={16} />}
                  </div>
                  <div className="ai-message-content">
                    <div dangerouslySetInnerHTML={{ 
                      __html: msg.content
                        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
                        .replace(/\n/g, '<br />')
                    }} />
                    {msg.suggestedBlocks && msg.suggestedBlocks.length > 0 && (
                      <div className="ai-suggested-action">
                        <button 
                          className="ai-apply-btn"
                          onClick={() => handleApplyAIBlocks(msg.suggestedBlocks!)}
                        >
                          <Wand2 size={16} />
                          Apply to Canvas
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
              {aiLoading && (
                <div className="ai-message ai">
                  <div className="ai-message-avatar ai">
                    <Bot size={16} />
                  </div>
                  <div className="ai-message-content">
                    <div className="ai-typing">
                      <div className="ai-typing-dot" />
                      <div className="ai-typing-dot" />
                      <div className="ai-typing-dot" />
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            {/* Input */}
            <div className="ai-panel-input">
              <input
                type="text"
                className="ai-input-field"
                placeholder="Ask me anything..."
                value={aiInput}
                onChange={(e) => setAiInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleAISend()}
                disabled={aiLoading}
              />
              <button 
                className="ai-send-btn"
                onClick={handleAISend}
                disabled={aiLoading || !aiInput.trim()}
              >
                <Send size={18} />
              </button>
            </div>
          </div>
        )}
      </div>
    </DndContext>
  );
}
