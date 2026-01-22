import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { BlockCard } from './BlockCard';
import type { BlockInstance } from '../types';

interface Props {
    block: BlockInstance;
    onDelete: (id: string) => void;
    onUpdate: (id: string, newContent: string) => void;
}

export const SortableBlock: React.FC<Props> = ({ block, onDelete, onUpdate }) => {
    const {
        attributes,
        listeners,
        setNodeRef,
        transform,
        transition,
        isDragging
    } = useSortable({ id: block.id });

    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
        opacity: isDragging ? 0.3 : 1,
    };

    return (
        <div ref={setNodeRef} style={style}>
            <BlockCard
                type={block.type}
                content={block.content}
                onDelete={() => onDelete(block.id)}
                onUpdate={(newContent) => onUpdate(block.id, newContent)}
                dragHandleProps={{ ...attributes, ...listeners }}
            />
        </div>
    );
};
