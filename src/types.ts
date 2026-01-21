export type BlockType = 'Problem' | 'Student Outcome' | 'Practice Change' | 'Stakeholder' | 'Indicator';

export interface BlockTemplate {
  id: string;
  type: BlockType;
  content: string;
}

export interface BlockInstance {
  id: string; // unique instance id
  templateId: string;
  type: BlockType;
  content: string;
}

export interface ValidationResult {
  isValid: boolean;
  messages: string[];
}
