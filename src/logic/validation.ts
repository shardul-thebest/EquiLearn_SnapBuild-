import type { BlockInstance } from '../types';

export interface ValidationResult {
    isValid: boolean;
    status: 'empty' | 'building' | 'warning' | 'success';
    title: string;
    messages: string[];
}

export const validateChain = (blocks: BlockInstance[]): ValidationResult => {
    const messages: string[] = [];
    let isValid = true;

    // Empty state - friendly onboarding
    if (blocks.length === 0) {
        return { 
            isValid: false, 
            status: 'empty',
            title: 'Ready to Build',
            messages: ['Drag a Problem block to get started'] 
        };
    }

    // Count types
    const problems = blocks.filter(b => b.type === 'Problem');
    const outcomes = blocks.filter(b => b.type === 'Student Outcome');
    const practices = blocks.filter(b => b.type === 'Practice Change');
    const stakeholders = blocks.filter(b => b.type === 'Stakeholder');
    const indicators = blocks.filter(b => b.type === 'Indicator');

    // Rule 1: Outcome requires Problem
    if (outcomes.length > 0 && problems.length === 0) {
        messages.push('Add a Problem that this outcome addresses');
        isValid = false;
    }

    // Rule 2: Indicator requires Outcome
    if (indicators.length > 0 && outcomes.length === 0) {
        messages.push('Add an Outcome to measure with your indicator');
        isValid = false;
    }

    // Rule 3: At least one Practice Change required
    if (practices.length === 0 && blocks.length > 2) {
        messages.push('Try adding a Practice Change to show how you\'ll create impact');
        isValid = false;
    }

    // Rule 4: Stakeholder linked to Practice Change
    if (practices.length > 0) {
        const hasLinkedStakeholder = practices.some(p => {
            const index = blocks.findIndex(b => b.id === p.id);
            const prev = blocks[index - 1];
            const next = blocks[index + 1];
            return (prev?.type === 'Stakeholder') || (next?.type === 'Stakeholder');
        });

        if (!hasLinkedStakeholder && stakeholders.length > 0) {
            messages.push('Place a Stakeholder next to a Practice Change to link them');
            isValid = false;
        } else if (!hasLinkedStakeholder && stakeholders.length === 0) {
            messages.push('Who will implement the change? Add a Stakeholder');
            isValid = false;
        }
    }

    // Check Logical Flow (Order) - soft warning
    const firstProblemIndex = blocks.findIndex(b => b.type === 'Problem');
    const firstOutcomeIndex = blocks.findIndex(b => b.type === 'Student Outcome');

    if (firstProblemIndex > -1 && firstOutcomeIndex > -1 && firstProblemIndex > firstOutcomeIndex) {
        messages.push('Tip: Problems usually come before Outcomes');
    }

    // Determine final status and title
    if (isValid && messages.length === 0) {
        status = 'success';
        return {
            isValid: true,
            status: 'success',
            title: 'Looking Great!',
            messages: ['Your logic chain is complete and ready to export']
        };
    } else if (isValid && messages.length > 0) {
        // Valid but has soft warnings
        return {
            isValid: true,
            status: 'warning',
            title: 'Almost There',
            messages
        };
    } else {
        return {
            isValid: false,
            status: 'building',
            title: 'Keep Building',
            messages
        };
    }
};
