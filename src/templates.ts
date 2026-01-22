import type { BlockInstance, BlockType } from './types';
import { v4 as uuidv4 } from 'uuid';

export interface ProgramTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: string;
  blocks: Array<{
    type: BlockType;
    content: string;
  }>;
}

// Pre-built program templates for quick start
export const PROGRAM_TEMPLATES: ProgramTemplate[] = [
  {
    id: 'fln-literacy',
    name: 'Foundational Literacy (FLN)',
    description: 'Improve Grade 1-3 reading outcomes through structured pedagogy',
    icon: '📚',
    category: 'Education',
    blocks: [
      { type: 'Problem', content: 'Low foundational literacy rates among Grade 1-3 students' },
      { type: 'Problem', content: 'Teachers lack training in structured literacy pedagogy' },
      { type: 'Stakeholder', content: 'Primary School Teachers' },
      { type: 'Practice Change', content: 'Teachers implement daily 30-min structured reading sessions' },
      { type: 'Practice Change', content: 'Use of leveled readers and phonics-based instruction' },
      { type: 'Student Outcome', content: '80% of Grade 3 students read at grade level' },
      { type: 'Student Outcome', content: 'Students demonstrate improved reading comprehension' },
      { type: 'Indicator', content: '% of students scoring proficient on ASER reading test' },
      { type: 'Indicator', content: 'Average words read per minute (fluency)' },
    ]
  },
  {
    id: 'teacher-training',
    name: 'Teacher Professional Development',
    description: 'Build teacher capacity through continuous professional development',
    icon: '👩‍🏫',
    category: 'Capacity Building',
    blocks: [
      { type: 'Problem', content: 'Teachers lack ongoing professional development opportunities' },
      { type: 'Problem', content: 'Disconnect between training content and classroom practice' },
      { type: 'Stakeholder', content: 'Block Resource Coordinators' },
      { type: 'Stakeholder', content: 'School Principals' },
      { type: 'Practice Change', content: 'Monthly peer learning circles for teachers' },
      { type: 'Practice Change', content: 'Classroom observation and feedback cycles' },
      { type: 'Student Outcome', content: 'Improved teacher instructional practices' },
      { type: 'Student Outcome', content: 'Increased student engagement in classrooms' },
      { type: 'Indicator', content: 'Number of teachers completing PD modules' },
      { type: 'Indicator', content: 'Classroom observation scores (pre/post)' },
    ]
  },
  {
    id: 'school-leadership',
    name: 'School Leadership Program',
    description: 'Strengthen school leadership for improved learning outcomes',
    icon: '🏫',
    category: 'Governance',
    blocks: [
      { type: 'Problem', content: 'Weak instructional leadership at school level' },
      { type: 'Problem', content: 'Limited community engagement in school governance' },
      { type: 'Stakeholder', content: 'Head Teachers / Principals' },
      { type: 'Stakeholder', content: 'School Management Committee (SMC) members' },
      { type: 'Practice Change', content: 'Principals conduct weekly academic reviews' },
      { type: 'Practice Change', content: 'Monthly SMC meetings with learning outcome discussions' },
      { type: 'Student Outcome', content: 'Schools have functional improvement plans' },
      { type: 'Student Outcome', content: 'Increased parent participation in school activities' },
      { type: 'Indicator', content: '% of schools with updated School Improvement Plans' },
      { type: 'Indicator', content: 'SMC meeting attendance rate' },
    ]
  },
  {
    id: 'girls-education',
    name: 'Girls Education & Retention',
    description: 'Increase enrollment and retention of girls in secondary school',
    icon: '👧',
    category: 'Equity',
    blocks: [
      { type: 'Problem', content: 'High dropout rate for girls after Grade 8' },
      { type: 'Problem', content: 'Social barriers and safety concerns for adolescent girls' },
      { type: 'Stakeholder', content: 'Parents of adolescent girls' },
      { type: 'Stakeholder', content: 'Community leaders and Panchayat members' },
      { type: 'Practice Change', content: 'Safe transportation provided for girls' },
      { type: 'Practice Change', content: 'Community awareness campaigns on girls education' },
      { type: 'Student Outcome', content: 'Increased secondary school enrollment for girls' },
      { type: 'Student Outcome', content: 'Girls complete Grade 10 at higher rates' },
      { type: 'Indicator', content: 'Girls enrollment rate in secondary school' },
      { type: 'Indicator', content: 'Girls dropout rate (year over year)' },
    ]
  },
  {
    id: 'digital-learning',
    name: 'Digital Learning Integration',
    description: 'Leverage technology to enhance learning outcomes',
    icon: '💻',
    category: 'EdTech',
    blocks: [
      { type: 'Problem', content: 'Limited access to quality digital learning resources' },
      { type: 'Problem', content: 'Teachers unfamiliar with technology integration' },
      { type: 'Stakeholder', content: 'IT Coordinators / Tech Champions' },
      { type: 'Stakeholder', content: 'District Education Officers' },
      { type: 'Practice Change', content: 'Weekly computer lab sessions with curated content' },
      { type: 'Practice Change', content: 'Teacher training on educational apps and platforms' },
      { type: 'Student Outcome', content: 'Students demonstrate digital literacy skills' },
      { type: 'Student Outcome', content: 'Improved learning outcomes through adaptive learning' },
      { type: 'Indicator', content: 'Student time on learning platforms (hours/week)' },
      { type: 'Indicator', content: 'Learning gains measured by platform assessments' },
    ]
  }
];

// Convert a template to block instances
export function loadTemplate(template: ProgramTemplate): BlockInstance[] {
  return template.blocks.map((block) => ({
    id: uuidv4(),
    templateId: `template-${template.id}`,
    type: block.type,
    content: block.content
  }));
}

// Get template categories
export function getTemplateCategories(): string[] {
  const categories = new Set(PROGRAM_TEMPLATES.map(t => t.category));
  return Array.from(categories);
}
