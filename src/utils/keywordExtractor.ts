import { Keyword, KeywordCategory, ExtractedKeywords } from '../types';

export class KeywordExtractor {
  private technicalSkills = [
    // Programming Languages
    'javascript', 'typescript', 'python', 'java', 'c++', 'c#', 'php', 'ruby', 'go', 'rust',
    'swift', 'kotlin', 'scala', 'r', 'matlab', 'perl', 'haskell', 'clojure', 'elixir',
    
    // Web Technologies
    'html', 'css', 'react', 'angular', 'vue', 'node.js', 'express', 'django', 'flask',
    'spring', 'laravel', 'rails', 'asp.net', 'jquery', 'bootstrap', 'sass', 'less',
    
    // Databases
    'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'sqlite', 'oracle',
    'sql server', 'cassandra', 'dynamodb', 'firebase', 'supabase',
    
    // Cloud & DevOps
    'aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab', 'github',
    'terraform', 'ansible', 'ci/cd', 'microservices', 'serverless', 'lambda',
    
    // Data & AI
    'machine learning', 'deep learning', 'tensorflow', 'pytorch', 'pandas', 'numpy',
    'scikit-learn', 'opencv', 'nlp', 'computer vision', 'data science', 'analytics',
    'tableau', 'power bi', 'apache spark', 'hadoop', 'kafka',
    
    // Mobile
    'react native', 'flutter', 'xamarin', 'ionic', 'cordova', 'android', 'ios',
    
    // Other Technologies
    'graphql', 'rest api', 'websocket', 'oauth', 'jwt', 'blockchain', 'ethereum',
    'solidity', 'web3', 'agile', 'scrum', 'kanban'
  ];

  private softSkills = [
    'leadership', 'communication', 'teamwork', 'problem solving', 'critical thinking',
    'time management', 'adaptability', 'creativity', 'analytical', 'collaboration',
    'mentoring', 'presentation', 'negotiation', 'project management', 'customer service',
    'attention to detail', 'multitasking', 'initiative', 'self-motivated', 'results-oriented'
  ];

  private experienceTerms = [
    'years of experience', 'bachelor', 'master', 'phd', 'degree', 'certification',
    'senior', 'junior', 'mid-level', 'entry-level', 'internship', 'freelance',
    'startup', 'enterprise', 'fortune 500', 'remote', 'onsite', 'hybrid'
  ];

  private industryTerms = [
    'fintech', 'healthtech', 'edtech', 'e-commerce', 'saas', 'b2b', 'b2c',
    'marketplace', 'social media', 'gaming', 'streaming', 'ai', 'blockchain',
    'cryptocurrency', 'iot', 'cybersecurity', 'biotech', 'automotive', 'retail'
  ];

  private requirementPatterns = [
    /required/i, /must have/i, /essential/i, /mandatory/i, /prerequisite/i,
    /minimum/i, /at least/i, /years? of/i, /experience with/i, /proficiency in/i
  ];

  private preferredPatterns = [
    /preferred/i, /nice to have/i, /bonus/i, /plus/i, /advantage/i,
    /would be great/i, /ideal/i, /welcome/i, /appreciated/i
  ];

  extractKeywords(text: string): ExtractedKeywords {
    const normalizedText = text.toLowerCase();
    const words = this.tokenizeText(normalizedText);
    
    const skills = this.extractTechnicalSkills(words, normalizedText);
    const requirements = this.extractRequirements(words, normalizedText);
    const preferred = this.extractPreferred(words, normalizedText);
    const experience = this.extractExperience(words, normalizedText);
    const softSkills = this.extractSoftSkills(words, normalizedText);
    const industry = this.extractIndustryTerms(words, normalizedText);

    return {
      skills: { keywords: skills },
      requirements: { keywords: requirements },
      preferred: { keywords: preferred },
      experience: { keywords: experience },
      softSkills: { keywords: softSkills },
      industry: { keywords: industry }
    };
  }

  private tokenizeText(text: string): string[] {
    return text
      .replace(/[^\w\s]/g, ' ')
      .split(/\s+/)
      .filter(word => word.length > 2);
  }

  private extractTechnicalSkills(words: string[], text: string): Keyword[] {
    const foundSkills = new Map<string, number>();
    
    // Check for exact matches
    this.technicalSkills.forEach(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        foundSkills.set(skill, matches.length);
      }
    });

    // Check for multi-word skills
    const multiWordSkills = this.technicalSkills.filter(skill => skill.includes(' '));
    multiWordSkills.forEach(skill => {
      const regex = new RegExp(skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi');
      const matches = text.match(regex);
      if (matches) {
        foundSkills.set(skill, matches.length);
      }
    });

    return this.createKeywords(foundSkills, 'skills');
  }

  private extractRequirements(words: string[], text: string): Keyword[] {
    const foundRequirements = new Map<string, number>();
    
    // Look for requirement patterns
    this.requirementPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        // Extract context around requirement patterns
        const context = this.extractContext(text, pattern, 50);
        const keywords = this.extractKeywordsFromContext(context);
        keywords.forEach(keyword => {
          foundRequirements.set(keyword, (foundRequirements.get(keyword) || 0) + 1);
        });
      }
    });

    return this.createKeywords(foundRequirements, 'requirements');
  }

  private extractPreferred(words: string[], text: string): Keyword[] {
    const foundPreferred = new Map<string, number>();
    
    this.preferredPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        const context = this.extractContext(text, pattern, 50);
        const keywords = this.extractKeywordsFromContext(context);
        keywords.forEach(keyword => {
          foundPreferred.set(keyword, (foundPreferred.get(keyword) || 0) + 1);
        });
      }
    });

    return this.createKeywords(foundPreferred, 'preferred');
  }

  private extractExperience(words: string[], text: string): Keyword[] {
    const foundExperience = new Map<string, number>();
    
    this.experienceTerms.forEach(term => {
      const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        foundExperience.set(term, matches.length);
      }
    });

    return this.createKeywords(foundExperience, 'experience');
  }

  private extractSoftSkills(words: string[], text: string): Keyword[] {
    const foundSoftSkills = new Map<string, number>();
    
    this.softSkills.forEach(skill => {
      const regex = new RegExp(`\\b${skill.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        foundSoftSkills.set(skill, matches.length);
      }
    });

    return this.createKeywords(foundSoftSkills, 'softSkills');
  }

  private extractIndustryTerms(words: string[], text: string): Keyword[] {
    const foundIndustry = new Map<string, number>();
    
    this.industryTerms.forEach(term => {
      const regex = new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      const matches = text.match(regex);
      if (matches) {
        foundIndustry.set(term, matches.length);
      }
    });

    return this.createKeywords(foundIndustry, 'industry');
  }

  private extractContext(text: string, pattern: RegExp, contextLength: number): string {
    const match = text.match(pattern);
    if (!match) return '';
    
    const matchIndex = text.indexOf(match[0]);
    const start = Math.max(0, matchIndex - contextLength);
    const end = Math.min(text.length, matchIndex + match[0].length + contextLength);
    
    return text.substring(start, end);
  }

  private extractKeywordsFromContext(context: string): string[] {
    const words = this.tokenizeText(context);
    const allKeywords = [
      ...this.technicalSkills,
      ...this.softSkills,
      ...this.experienceTerms,
      ...this.industryTerms
    ];
    
    const foundKeywords: string[] = [];
    
    allKeywords.forEach(keyword => {
      if (context.toLowerCase().includes(keyword.toLowerCase())) {
        foundKeywords.push(keyword);
      }
    });
    
    return foundKeywords;
  }

  private createKeywords(keywordMap: Map<string, number>, category: string): Keyword[] {
    return Array.from(keywordMap.entries())
      .map(([text, frequency]) => ({
        text,
        frequency,
        priority: this.calculatePriority(frequency, category),
        category
      }))
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 20); // Limit to top 20 keywords per category
  }

  private calculatePriority(frequency: number, category: string): 'high' | 'medium' | 'low' {
    if (category === 'requirements' || frequency >= 3) {
      return 'high';
    } else if (frequency >= 2 || category === 'skills') {
      return 'medium';
    } else {
      return 'low';
    }
  }
}
