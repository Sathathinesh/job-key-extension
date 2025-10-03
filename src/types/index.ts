export interface Keyword {
  text: string;
  frequency: number;
  priority: 'high' | 'medium' | 'low';
  category: string;
}

export interface KeywordCategory {
  keywords: Keyword[];
}

export interface ExtractedKeywords {
  skills: KeywordCategory;
  requirements: KeywordCategory;
  preferred: KeywordCategory;
  experience: KeywordCategory;
  softSkills: KeywordCategory;
  industry: KeywordCategory;
}

export interface JobDescription {
  text: string;
  url: string;
  title?: string;
  company?: string;
  timestamp: number;
}

export interface ExtensionSettings {
  autoExtract: boolean;
  highlightKeywords: boolean;
  saveHistory: boolean;
  maxHistoryItems: number;
}
