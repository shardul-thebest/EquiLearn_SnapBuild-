import React from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { BlockTemplate } from '../types';
import { BlockCard } from './BlockCard';

interface Props {
    template: BlockTemplate;
}

export const DraggableSidebarBlock: React.FC<Props> = ({ template }) => {
    const { attributes, listeners, setNodeRef } = useDraggable({
        id: `template-${template.id}`,
        data: { template }
    });

    return (
        <div ref={setNodeRef} {...listeners} {...attributes} className="mb-3" style={{ touchAction: 'none' }}>
            <BlockCard type={template.type} content={template.content} />
            {/* If dragging, we stick the original in place? Or we rely on DragOverlay? 
          Usually we keep the original there. The DragOverlay shows the moving part. 
          Use CSS to hide this one if needed, but for "template", we always keep it visible.
      */}
        </div>
    );
};
