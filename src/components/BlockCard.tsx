import React from 'react';
import type { BlockType } from '../types';
import { getCategoryClass, BLOCK_ICONS, BLOCK_SHORT_LABELS } from '../data';
import { Trash2, GripVertical } from 'lucide-react';
import clsx from 'clsx';

interface BlockCardProps {
    type: BlockType;
    content: string;
    onDelete?: () => void;
    onUpdate?: (newContent: string) => void;
    isOverlay?: boolean;
    isCompact?: boolean;
    style?: React.CSSProperties;
    dragHandleProps?: any;
}

export const BlockCard: React.FC<BlockCardProps> = ({
    type,
    content,
    onDelete,
    onUpdate,
    isOverlay,
    isCompact = false,
    style,
    dragHandleProps
}) => {
    const [isEditing, setIsEditing] = React.useState(false);
    const [editValue, setEditValue] = React.useState(content);
    const inputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
            inputRef.current.select();
        }
    }, [isEditing]);

    const handleSave = () => {
        setIsEditing(false);
        if (editValue.trim() && onUpdate) {
            onUpdate(editValue);
        } else {
            setEditValue(content);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            handleSave();
        } else if (e.key === 'Escape') {
            setIsEditing(false);
            setEditValue(content);
        }
    };

    const blockClass = getCategoryClass(type);
    const Icon = BLOCK_ICONS[type];
    const shortLabel = BLOCK_SHORT_LABELS[type];

    return (
        <div
            className={clsx(
                'draggable-block',
                blockClass,
                isOverlay && 'overlay-block'
            )}
            style={{
                ...style,
                ...(isOverlay ? { opacity: 0.95, transform: 'scale(1.02) rotate(2deg)' } : {})
            }}
            onDoubleClick={() => !isOverlay && onUpdate && setIsEditing(true)}
        >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', width: '100%' }}>
                {/* Drag handle - only show if dragHandleProps exists */}
                {dragHandleProps && (
                    <div 
                        {...dragHandleProps} 
                        className="drag-handle" 
                        style={{ touchAction: 'none' }}
                        title="Drag to reorder"
                    >
                        <GripVertical size={18} />
                    </div>
                )}

                {/* Block type icon */}
                <div className="block-icon">
                    <Icon size={isCompact ? 14 : 16} />
                </div>

                {/* Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    <span className="block-type-label">
                        {shortLabel}
                    </span>

                    {isEditing ? (
                        <input
                            ref={inputRef}
                            value={editValue}
                            onChange={(e) => setEditValue(e.target.value)}
                            onBlur={handleSave}
                            onKeyDown={handleKeyDown}
                            className="block-edit-input"
                            onMouseDown={(e) => e.stopPropagation()}
                            placeholder="Enter description..."
                        />
                    ) : (
                        <div 
                            className="block-content-text" 
                            title={onUpdate ? "Double-click to edit" : undefined}
                            style={{ cursor: onUpdate ? 'text' : 'default' }}
                        >
                            {content}
                        </div>
                    )}
                </div>

                {/* Delete button */}
                {onDelete && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        className="delete-btn"
                        title="Remove block"
                        aria-label="Remove block"
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        </div>
    );
};
