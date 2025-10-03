import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import { KeywordExtractor } from '../utils/keywordExtractor';
import { KeywordCategory, ExtractedKeywords } from '../types';

const Popup: React.FC = () => {
  const [keywords, setKeywords] = useState<ExtractedKeywords | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const extractKeywords = async () => {
    setLoading(true);
    setError(null);
    setKeywords(null);

    try {
      const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
      
      if (!tab.id) {
        throw new Error('No active tab found');
      }

      // Inject content script to extract job description
      const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: extractJobDescription
      });

      const jobDescription = results[0]?.result;
      
      if (!jobDescription) {
        throw new Error('No job description found on this page');
      }

      // Extract keywords using our algorithm
      const extractor = new KeywordExtractor();
      const extractedKeywords = extractor.extractKeywords(jobDescription);
      
      setKeywords(extractedKeywords);
      
      // Save to storage for future reference
      await chrome.storage.local.set({
        lastExtractedKeywords: extractedKeywords,
        lastJobDescription: jobDescription,
        timestamp: Date.now()
      });

    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to extract keywords');
    } finally {
      setLoading(false);
    }
  };

  const loadLastExtraction = async () => {
    try {
      const result = await chrome.storage.local.get(['lastExtractedKeywords']);
      if (result.lastExtractedKeywords) {
        setKeywords(result.lastExtractedKeywords);
      }
    } catch (err) {
      console.error('Failed to load last extraction:', err);
    }
  };

  useEffect(() => {
    loadLastExtraction();
  }, []);

  const getPriorityClass = (priority: 'high' | 'medium' | 'low') => {
    return `keyword-tag ${priority}-priority`;
  };

  const renderKeywordCategory = (category: KeywordCategory, title: string) => {
    if (!category.keywords.length) return null;

    return (
      <div className="keyword-category">
        <div className="category-title">{title}</div>
        <div className="keyword-list">
          {category.keywords.map((keyword, index) => (
            <span
              key={index}
              className={getPriorityClass(keyword.priority)}
              title={`Frequency: ${keyword.frequency}, Priority: ${keyword.priority}`}
            >
              {keyword.text}
            </span>
          ))}
        </div>
      </div>
    );
  };

  const getTotalKeywords = () => {
    if (!keywords) return 0;
    return Object.values(keywords).reduce((total, category) => total + category.keywords.length, 0);
  };

  const getHighPriorityCount = () => {
    if (!keywords) return 0;
    return Object.values(keywords).reduce((total, category) => 
      total + category.keywords.filter(k => k.priority === 'high').length, 0);
  };

  return (
    <div className="container">
      <div className="header">
        <div className="logo">🔍 JobKey</div>
        <div className="subtitle">Extract keywords from job descriptions</div>
      </div>

      <button 
        className="extract-btn" 
        onClick={extractKeywords}
        disabled={loading}
      >
        {loading ? 'Extracting...' : 'Extract Keywords'}
      </button>

      {loading && (
        <div className="loading">
          <div className="spinner"></div>
          <div>Analyzing job description...</div>
        </div>
      )}

      {error && (
        <div className="error">
          {error}
        </div>
      )}

      {keywords && !loading && (
        <div className="keywords-section">
          <div className="stats">
            <div className="stat-item">
              <div className="stat-number">{getTotalKeywords()}</div>
              <div className="stat-label">Total Keywords</div>
            </div>
            <div className="stat-item">
              <div className="stat-number">{getHighPriorityCount()}</div>
              <div className="stat-label">High Priority</div>
            </div>
          </div>

          {renderKeywordCategory(keywords.skills, 'Technical Skills')}
          {renderKeywordCategory(keywords.requirements, 'Requirements')}
          {renderKeywordCategory(keywords.preferred, 'Preferred Qualifications')}
          {renderKeywordCategory(keywords.experience, 'Experience & Education')}
          {renderKeywordCategory(keywords.softSkills, 'Soft Skills')}
          {renderKeywordCategory(keywords.industry, 'Industry Terms')}

          {getTotalKeywords() === 0 && (
            <div className="no-keywords">
              No keywords found. Make sure you're on a job posting page.
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Function to extract job description from the page
function extractJobDescription(): string {
  // Common selectors for job descriptions
  const selectors = [
    '[data-testid="job-description"]',
    '.job-description',
    '.job-details',
    '.description',
    '.job-content',
    '.job-summary',
    '[class*="description"]',
    '[class*="job-content"]',
    '[class*="job-details"]',
    'div[role="main"]',
    'main',
    'article'
  ];

  for (const selector of selectors) {
    const element = document.querySelector(selector);
    if (element) {
      const text = element.innerText || element.textContent || '';
      if (text.length > 100) { // Minimum length to be considered a job description
        return text;
      }
    }
  }

  // Fallback: get all text content
  const bodyText = document.body.innerText || document.body.textContent || '';
  return bodyText.length > 200 ? bodyText : '';
}

// Render the popup
const container = document.getElementById('root');
if (container) {
  const root = createRoot(container);
  root.render(<Popup />);
}
