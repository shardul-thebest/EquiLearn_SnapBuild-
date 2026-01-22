import type { BlockInstance } from './types';
import { v4 as uuidv4 } from 'uuid';

// AI Response type
export interface AIResponse {
  message: string;
  suggestedBlocks?: BlockInstance[];
  action?: 'generate' | 'suggest' | 'review' | 'explain';
}

// Keywords for smart matching
const TOPIC_PATTERNS = {
  literacy: {
    keywords: ['literacy', 'reading', 'read', 'books', 'phonics', 'fln', 'foundational'],
    problems: [
      'Low foundational literacy rates among early grade students',
      'Students unable to read grade-appropriate text fluently',
      'Lack of age-appropriate reading materials in classrooms'
    ],
    outcomes: [
      'Students read at grade level by end of academic year',
      'Improved reading comprehension scores',
      'Students demonstrate phonemic awareness'
    ],
    practices: [
      'Daily 30-minute structured reading sessions',
      'Use of leveled readers matched to student ability',
      'Phonics-based instruction with decodable texts'
    ],
    stakeholders: ['Primary school teachers', 'School librarians', 'Parents'],
    indicators: [
      '% of students reading at grade level (ASER/EGRA)',
      'Words read correctly per minute (fluency)',
      'Reading comprehension score improvement'
    ]
  },
  numeracy: {
    keywords: ['math', 'numeracy', 'numbers', 'arithmetic', 'calculation'],
    problems: [
      'Students struggle with basic arithmetic operations',
      'Low numeracy skills in foundational grades',
      'Math anxiety among students'
    ],
    outcomes: [
      'Students master grade-level math concepts',
      'Improved problem-solving abilities',
      'Students apply math in real-world contexts'
    ],
    practices: [
      'Hands-on manipulative-based math instruction',
      'Daily mental math exercises',
      'Math games and puzzles integration'
    ],
    stakeholders: ['Math teachers', 'Parents', 'Curriculum coordinators'],
    indicators: [
      '% students achieving numeracy benchmarks',
      'Average score on standardized math assessments',
      'Student confidence in math (survey)'
    ]
  },
  teacher: {
    keywords: ['teacher', 'training', 'professional', 'development', 'capacity', 'pedagogy'],
    problems: [
      'Teachers lack effective pedagogical training',
      'Limited ongoing professional development opportunities',
      'Gap between training content and classroom practice'
    ],
    outcomes: [
      'Teachers demonstrate improved instructional practices',
      'Increased use of student-centered teaching methods',
      'Teachers confidently use new pedagogical approaches'
    ],
    practices: [
      'Monthly peer learning circles',
      'Classroom observation and feedback cycles',
      'Micro-teaching practice sessions'
    ],
    stakeholders: ['Block resource coordinators', 'School principals', 'Master trainers'],
    indicators: [
      'Teacher attendance in PD sessions',
      'Classroom observation scores (pre/post)',
      '% teachers applying learned techniques'
    ]
  },
  dropout: {
    keywords: ['dropout', 'retention', 'attendance', 'enrollment', 'absent'],
    problems: [
      'High student dropout rates before completing school',
      'Poor attendance especially in higher grades',
      'Students disengaged from learning'
    ],
    outcomes: [
      'Reduced dropout rates by 50%',
      'Improved daily attendance rates',
      'Students complete full academic cycle'
    ],
    practices: [
      'Early warning system for at-risk students',
      'Parent engagement programs',
      'Mentorship programs for struggling students'
    ],
    stakeholders: ['School counselors', 'Parents', 'Community leaders'],
    indicators: [
      'Dropout rate (year over year)',
      'Average daily attendance %',
      '% students completing academic year'
    ]
  },
  girls: {
    keywords: ['girl', 'gender', 'female', 'women', 'equity', 'inclusion'],
    problems: [
      'Lower enrollment rates for girls in secondary school',
      'Safety concerns for adolescent girls',
      'Social barriers to girls education'
    ],
    outcomes: [
      'Gender parity in enrollment achieved',
      'Girls feel safe attending school',
      'Increased girls completing secondary education'
    ],
    practices: [
      'Safe transportation for girl students',
      'Female teacher recruitment',
      'Community awareness campaigns on girls education'
    ],
    stakeholders: ['Parents of girls', 'Women self-help groups', 'Village education committees'],
    indicators: [
      'Girls enrollment rate',
      'Girls dropout rate',
      'Gender parity index'
    ]
  },
  technology: {
    keywords: ['technology', 'digital', 'computer', 'edtech', 'online', 'app', 'tablet'],
    problems: [
      'Limited access to digital learning resources',
      'Teachers unfamiliar with technology integration',
      'Digital divide between urban and rural schools'
    ],
    outcomes: [
      'Students demonstrate digital literacy skills',
      'Technology enhances learning outcomes',
      'Teachers confidently use EdTech tools'
    ],
    practices: [
      'Weekly computer lab sessions',
      'Teacher training on educational apps',
      'Blended learning approach implementation'
    ],
    stakeholders: ['IT coordinators', 'EdTech partners', 'District education officers'],
    indicators: [
      'Student time on learning platforms',
      'Digital literacy assessment scores',
      '% teachers using technology in class'
    ]
  }
};

// Detect topic from user input
function detectTopic(input: string): keyof typeof TOPIC_PATTERNS | null {
  const lowerInput = input.toLowerCase();
  
  for (const [topic, data] of Object.entries(TOPIC_PATTERNS)) {
    if (data.keywords.some(kw => lowerInput.includes(kw))) {
      return topic as keyof typeof TOPIC_PATTERNS;
    }
  }
  return null;
}

// Generate blocks for a topic
function generateBlocksForTopic(topic: keyof typeof TOPIC_PATTERNS): BlockInstance[] {
  const data = TOPIC_PATTERNS[topic];
  const blocks: BlockInstance[] = [];
  
  // Add 2 problems
  data.problems.slice(0, 2).forEach(content => {
    blocks.push({
      id: uuidv4(),
      templateId: 'ai-generated',
      type: 'Problem',
      content
    });
  });
  
  // Add 1 stakeholder
  blocks.push({
    id: uuidv4(),
    templateId: 'ai-generated',
    type: 'Stakeholder',
    content: data.stakeholders[0]
  });
  
  // Add 2 practice changes
  data.practices.slice(0, 2).forEach(content => {
    blocks.push({
      id: uuidv4(),
      templateId: 'ai-generated',
      type: 'Practice Change',
      content
    });
  });
  
  // Add 1 more stakeholder
  blocks.push({
    id: uuidv4(),
    templateId: 'ai-generated',
    type: 'Stakeholder',
    content: data.stakeholders[1]
  });
  
  // Add 2 outcomes
  data.outcomes.slice(0, 2).forEach(content => {
    blocks.push({
      id: uuidv4(),
      templateId: 'ai-generated',
      type: 'Student Outcome',
      content
    });
  });
  
  // Add 2 indicators
  data.indicators.slice(0, 2).forEach(content => {
    blocks.push({
      id: uuidv4(),
      templateId: 'ai-generated',
      type: 'Indicator',
      content
    });
  });
  
  return blocks;
}

// Review existing blocks and provide feedback
function reviewBlocks(blocks: BlockInstance[]): string {
  const counts = {
    Problem: blocks.filter(b => b.type === 'Problem').length,
    'Student Outcome': blocks.filter(b => b.type === 'Student Outcome').length,
    'Practice Change': blocks.filter(b => b.type === 'Practice Change').length,
    Stakeholder: blocks.filter(b => b.type === 'Stakeholder').length,
    Indicator: blocks.filter(b => b.type === 'Indicator').length
  };
  
  const suggestions: string[] = [];
  
  if (counts.Problem === 0) {
    suggestions.push("• Start by defining the **problem** you're trying to solve");
  }
  if (counts['Student Outcome'] === 0) {
    suggestions.push("• Add **student outcomes** to show the change you want to see");
  }
  if (counts['Practice Change'] === 0) {
    suggestions.push("• Define **practice changes** - how will you create this change?");
  }
  if (counts.Stakeholder === 0) {
    suggestions.push("• Identify **stakeholders** who will implement the changes");
  }
  if (counts.Indicator === 0) {
    suggestions.push("• Add **indicators** to measure your success");
  }
  
  // Check for stakeholder-practice linkage
  const practices = blocks.filter(b => b.type === 'Practice Change');
  const stakeholders = blocks.filter(b => b.type === 'Stakeholder');
  if (practices.length > 0 && stakeholders.length > 0) {
    const hasLink = practices.some(p => {
      const idx = blocks.findIndex(b => b.id === p.id);
      const prev = blocks[idx - 1];
      const next = blocks[idx + 1];
      return prev?.type === 'Stakeholder' || next?.type === 'Stakeholder';
    });
    if (!hasLink) {
      suggestions.push("• Place a **stakeholder** next to a **practice change** to show who implements it");
    }
  }
  
  if (suggestions.length === 0) {
    return "✨ **Excellent work!** Your program logic looks complete and well-structured. The theory of change is clear: you've identified problems, defined how stakeholders will change practices, specified expected outcomes, and included measurable indicators.";
  }
  
  return `Here's how to strengthen your program design:\n\n${suggestions.join('\n')}\n\nKeep building! You're making great progress.`;
}

// Suggest next block based on current state
function suggestNextBlock(blocks: BlockInstance[]): AIResponse {
  const types = blocks.map(b => b.type);
  
  if (blocks.length === 0) {
    return {
      message: "Let's start! Every great program begins with understanding the **problem**. What educational challenge are you trying to solve?",
      action: 'suggest'
    };
  }
  
  if (!types.includes('Problem')) {
    return {
      message: "I notice you haven't defined the core problem yet. What's the main educational challenge your program addresses?",
      action: 'suggest'
    };
  }
  
  if (!types.includes('Practice Change')) {
    return {
      message: "Great problem definition! Now think about **practice changes** - what specific actions or behaviors need to change to solve this problem?",
      action: 'suggest'
    };
  }
  
  if (!types.includes('Stakeholder')) {
    return {
      message: "Who will implement these changes? Add **stakeholders** - the people responsible for making the practice changes happen.",
      action: 'suggest'
    };
  }
  
  if (!types.includes('Student Outcome')) {
    return {
      message: "What results do you expect? Add **student outcomes** to describe the positive changes students will experience.",
      action: 'suggest'
    };
  }
  
  if (!types.includes('Indicator')) {
    return {
      message: "Almost there! Add **indicators** to measure success. How will you know if the program is working?",
      action: 'suggest'
    };
  }
  
  return {
    message: "Your program structure looks good! Would you like me to **review** it for logical consistency, or help you **refine** any specific part?",
    action: 'suggest'
  };
}

// Main AI processing function
export async function processAIQuery(
  query: string, 
  currentBlocks: BlockInstance[]
): Promise<AIResponse> {
  const lowerQuery = query.toLowerCase();
  
  // Check for generation request
  if (lowerQuery.includes('generate') || lowerQuery.includes('create') || lowerQuery.includes('build') || lowerQuery.includes('design') || lowerQuery.includes('make')) {
    const topic = detectTopic(query);
    
    if (topic) {
      const blocks = generateBlocksForTopic(topic);
      const topicName = topic.charAt(0).toUpperCase() + topic.slice(1);
      return {
        message: `I've designed a **${topicName} Program** for you! This includes:\n\n• 2 Problem statements\n• 2 Practice Changes\n• 2 Stakeholders\n• 2 Student Outcomes\n• 2 Indicators\n\nClick **"Apply to Canvas"** to load this program, then customize it to your specific context.`,
        suggestedBlocks: blocks,
        action: 'generate'
      };
    } else {
      return {
        message: "I'd love to help you design a program! Tell me more about what you're trying to achieve. For example:\n\n• \"Generate a literacy improvement program\"\n• \"Create a teacher training initiative\"\n• \"Build a girls education program\"\n• \"Design a dropout prevention strategy\"",
        action: 'suggest'
      };
    }
  }
  
  // Check for review request
  if (lowerQuery.includes('review') || lowerQuery.includes('check') || lowerQuery.includes('feedback') || lowerQuery.includes('validate')) {
    if (currentBlocks.length === 0) {
      return {
        message: "There's nothing to review yet! Start by adding some blocks to your canvas, or ask me to **generate a program** for you.",
        action: 'review'
      };
    }
    return {
      message: reviewBlocks(currentBlocks),
      action: 'review'
    };
  }
  
  // Check for help/explain request
  if (lowerQuery.includes('help') || lowerQuery.includes('how') || lowerQuery.includes('what') || lowerQuery.includes('explain')) {
    return {
      message: "I'm your **AI Program Designer**! Here's how I can help:\n\n🎯 **Generate Programs**: Say \"Generate a literacy program\" or \"Create a teacher training initiative\"\n\n📋 **Review Logic**: Say \"Review my program\" to get feedback on your design\n\n💡 **Get Suggestions**: Ask \"What should I add next?\" for guidance\n\n🔧 **Refine**: Describe what you want to change and I'll help\n\nWhat would you like to do?",
      action: 'explain'
    };
  }
  
  // Check for suggestion request
  if (lowerQuery.includes('suggest') || lowerQuery.includes('next') || lowerQuery.includes('add')) {
    return suggestNextBlock(currentBlocks);
  }
  
  // Default: try to detect topic or provide guidance
  const topic = detectTopic(query);
  if (topic) {
    return {
      message: `I can help you design a **${topic}** focused program! Would you like me to:\n\n1. **Generate** a complete program structure\n2. **Suggest** specific blocks to add\n\nJust say "Generate ${topic} program" or ask for suggestions!`,
      action: 'suggest'
    };
  }
  
  // Fallback
  return {
    message: "I'm here to help you design educational programs! Try:\n\n• \"Generate a literacy program\"\n• \"Review my current design\"\n• \"What should I add next?\"\n• \"Help me understand this tool\"",
    action: 'suggest'
  };
}

// Quick generation without conversation (for button click)
export function quickGenerate(topic: string): BlockInstance[] | null {
  const detectedTopic = detectTopic(topic);
  if (detectedTopic) {
    return generateBlocksForTopic(detectedTopic);
  }
  return null;
}
