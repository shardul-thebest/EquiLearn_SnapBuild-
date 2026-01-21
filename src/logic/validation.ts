import type { BlockInstance } from '../types';

export const validateChain = (blocks: BlockInstance[]): { isValid: boolean; messages: string[] } => {
    const messages: string[] = [];
    let isValid = true;

    if (blocks.length === 0) {
        return { isValid: false, messages: ['Start by dragging a Problem block.'] };
    }

    // Count types
    const problems = blocks.filter(b => b.type === 'Problem');
    const outcomes = blocks.filter(b => b.type === 'Student Outcome');
    const practices = blocks.filter(b => b.type === 'Practice Change');
    const stakeholders = blocks.filter(b => b.type === 'Stakeholder');
    const indicators = blocks.filter(b => b.type === 'Indicator');

    // Rule 1: Outcome requires Problem
    if (outcomes.length > 0 && problems.length === 0) {
        messages.push('⚠️ A Student Outcome requires a Problem to solve.');
        isValid = false;
    }

    // Rule 2: Indicator requires Outcome
    if (indicators.length > 0 && outcomes.length === 0) {
        messages.push('⚠️ An Indicator needs a Student Outcome to measure.');
        isValid = false;
    }

    // Rule 3: At least one Practice Change required
    if (practices.length === 0 && blocks.length > 2) { // Only warn after some blocks exist
        messages.push('💡 Add a Practice Change to define how to solve the problem.');
        // Don't mark invalid immediately, just warning, unless final check? 
        // "At least one Practice Change is required" - Strict.
        isValid = false;
    }

    // Rule 4: Stakeholder linked to Practice Change
    // Check if every Stakeholder is adjacent to a Practice Change?
    // Or check if every Practice Change has a Stakeholder?
    // Req: "At least one Stakeholder must be linked to a Practice Change"
    // Let's check if there is at least one Stakeholder AND it is adjacent to a Practice Change.

    if (practices.length > 0) {
        const hasLinkedStakeholder = practices.some(p => {
            const index = blocks.findIndex(b => b.id === p.id);
            const prev = blocks[index - 1];
            const next = blocks[index + 1];
            return (prev?.type === 'Stakeholder') || (next?.type === 'Stakeholder');
        });

        if (!hasLinkedStakeholder && stakeholders.length > 0) {
            // If stakeholders exist but not linked
            messages.push('🔗 Connect a Stakeholder next to a Practice Change.');
            isValid = false;
        } else if (!hasLinkedStakeholder && stakeholders.length === 0) {
            messages.push('👥 Who will perform the Practice Change? Add a Stakeholder.');
            isValid = false;
        }
    }

    // Check Logical Flow (Order)
    // Problem -> Practice -> Outcome -> Indicator?
    // Or Problem -> Outcome? 
    // Standard LFA: Problem (Context) -> Inputs/Activities (Practice) -> Outputs/Outcomes -> Goals.
    // Let's enforce roughly: Problem should be early. Indicator should be late.

    const firstProblemIndex = blocks.findIndex(b => b.type === 'Problem');
    const firstOutcomeIndex = blocks.findIndex(b => b.type === 'Student Outcome');

    if (firstProblemIndex > -1 && firstOutcomeIndex > -1 && firstProblemIndex > firstOutcomeIndex) {
        messages.push('⬇️ Logic Flow: Problems usually come before Outcomes.');
        // Not strictly invalid but bad practice
    }

    if (isValid && messages.length === 0) {
        messages.push('✅ Logic Chain is valid!');
    }

    return { isValid, messages };
};
