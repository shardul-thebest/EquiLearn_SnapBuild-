import type { BlockTemplate, BlockType } from './types';
import { AlertTriangle, Target, Lightbulb, Users, BarChart3 } from 'lucide-react';

export const BLOCK_CATEGORIES: BlockType[] = [
    'Problem',
    'Student Outcome',
    'Practice Change',
    'Stakeholder',
    'Indicator'
];

// Icon mapping for each block type
export const BLOCK_ICONS = {
    'Problem': AlertTriangle,
    'Student Outcome': Target,
    'Practice Change': Lightbulb,
    'Stakeholder': Users,
    'Indicator': BarChart3
} as const;

// Short labels for compact display
export const BLOCK_SHORT_LABELS = {
    'Problem': 'Problem',
    'Student Outcome': 'Outcome',
    'Practice Change': 'Practice',
    'Stakeholder': 'Stakeholder',
    'Indicator': 'Indicator'
} as const;

export const PREDEFINED_BLOCKS: BlockTemplate[] = [
    // Problem
    { id: 'prob-1', type: 'Problem', content: 'Low literacy rates in Grade 3' },
    { id: 'prob-2', type: 'Problem', content: 'High student dropout rates' },
    { id: 'prob-3', type: 'Problem', content: 'Lack of teaching materials' },

    // Student Outcome
    { id: 'out-1', type: 'Student Outcome', content: 'Students read fluently' },
    { id: 'out-2', type: 'Student Outcome', content: '75% pass annual exams' },
    { id: 'out-3', type: 'Student Outcome', content: 'Increased student confidence' },

    // Practice Change
    { id: 'prac-1', type: 'Practice Change', content: 'Teachers use active learning' },
    { id: 'prac-2', type: 'Practice Change', content: 'Regular formative assessments' },
    { id: 'prac-3', type: 'Practice Change', content: 'Parents support homework' },

    // Stakeholder
    { id: 'stk-1', type: 'Stakeholder', content: 'School Principals' },
    { id: 'stk-2', type: 'Stakeholder', content: 'District Officials' },
    { id: 'stk-3', type: 'Stakeholder', content: 'Classroom Teachers' },

    // Indicator
    { id: 'ind-1', type: 'Indicator', content: '% students at grade level' },
    { id: 'ind-2', type: 'Indicator', content: '# of training sessions held' },
    { id: 'ind-3', type: 'Indicator', content: 'Teacher attendance rate' }
];

export const getCategoryColor = (type: BlockType): string => {
    switch (type) {
        case 'Problem': return 'bg-red-100 border-red-300 text-red-900';
        case 'Student Outcome': return 'bg-green-100 border-green-300 text-green-900';
        case 'Practice Change': return 'bg-blue-100 border-blue-300 text-blue-900';
        case 'Stakeholder': return 'bg-purple-100 border-purple-300 text-purple-900';
        case 'Indicator': return 'bg-amber-100 border-amber-300 text-amber-900';
        default: return 'bg-gray-100';
    }
};

// Vanilla CSS Mapping if we don't use Tailwind (though user said avoid unless requested, I can use style objects or standard classes).
// Since I promised "Vanilla CSS", I will define standard CSS classes in index.css and not return tailwind strings here.
// I will return a class name suffix.

export const getCategoryClass = (type: BlockType): string => {
    switch (type) {
        case 'Problem': return 'block-problem';
        case 'Student Outcome': return 'block-outcome';
        case 'Practice Change': return 'block-practice';
        case 'Stakeholder': return 'block-stakeholder';
        case 'Indicator': return 'block-indicator';
        default: return 'block-default';
    }
};
