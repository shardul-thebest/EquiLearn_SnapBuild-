import React from 'react';
import type { BlockType } from '../types';
import { getCategoryClass } from '../data';
import { Trash2, GripVertical } from 'lucide-react';
import clsx from 'clsx'; // even if not using tailwind-merge, clsx is good

interface BlockCardProps {
    type: BlockType;
    content: string;
    onDelete?: () => void;
    isOverlay?: boolean;
    style?: React.CSSProperties;
    dragHandleProps?: any;
}

export const BlockCard: React.FC<BlockCardProps> = ({
    type,
    content,
    onDelete,
    isOverlay,
    style,
    dragHandleProps
}) => {
    // const colorClass = getCategoryColor(type); // Unused, we use CSS classes
    // We use the CSS classes defined in index.css for colors to ensure we have them even if Tailwind fails or is stripped.
    // But wait, getCategoryColor returned Tailwind classes. I should've updated valid data.ts or index.css.
    // In index.css I defined classes like .block-problem.
    // In data.ts I returned 'bg-red-100...'.
    // I will use the class names from index.css instead of utility classes if I want to be safe with "Vanilla CSS".
    // Let's rely on the `getCategoryClass` helper I defined in data.ts which returns 'block-problem'.

    const blockClass = getCategoryClass(type);

    return (
        <div
            className={clsx('draggable-block', blockClass, isOverlay && 'opacity-90 scale-105')}
            style={style}
        >
            <div className="flex items-center gap-3 w-full">
                <div {...dragHandleProps} className="cursor-grab p-1 hover:bg-black/5 rounded" style={{ touchAction: 'none' }}>
                    <GripVertical size={18} className="text-gray-400" />
                </div>

                <div className="flex-1">
                    <span className="text-xs uppercase font-bold tracking-wider opacity-70 block mb-1">
                        {type}
                    </span>
                    <div className="text-sm font-medium leading-tight">
                        {content}
                    </div>
                </div>

                {onDelete && (
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onDelete();
                        }}
                        className="p-1.5 hover:bg-red-100 text-gray-400 hover:text-red-500 rounded-lg transition-colors"
                        title="Remove block"
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
        </div>
    );
};
