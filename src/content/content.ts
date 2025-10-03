// Content script for JobKey extension
// This script runs on all web pages and provides functionality for keyword extraction

class JobKeyContentScript {
  private isJobPage: boolean = false;
  private jobDescription: string = '';
  private highlightedKeywords: Set<string> = new Set();

  constructor() {
    this.init();
  }

  private init(): void {
    this.detectJobPage();
    this.setupMessageListener();
    this.addPageObserver();
  }

  private detectJobPage(): void {
    // Common indicators of job posting pages
    const jobIndicators = [
      'apply now', 'job description', 'requirements', 'qualifications',
      'responsibilities', 'benefits', 'salary', 'remote', 'full-time',
      'part-time', 'contract', 'internship'
    ];

    const pageText = document.body.innerText.toLowerCase();
    const indicatorCount = jobIndicators.filter(indicator => 
      pageText.includes(indicator)
    ).length;

    this.isJobPage = indicatorCount >= 3;
    
    if (this.isJobPage) {
      this.extractJobDescription();
      this.notifyBackgroundScript();
    }
  }

  private extractJobDescription(): void {
    // Priority selectors for job descriptions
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
        if (text.length > 200) {
          this.jobDescription = text;
          break;
        }
      }
    }

    // Fallback to body text if no specific element found
    if (!this.jobDescription) {
      this.jobDescription = document.body.innerText || '';
    }
  }

  private setupMessageListener(): void {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      switch (message.action) {
        case 'extractJobDescription':
          sendResponse({
            success: true,
            jobDescription: this.jobDescription,
            isJobPage: this.isJobPage,
            url: window.location.href,
            title: document.title
          });
          break;

        case 'highlightKeywords':
          this.highlightKeywords(message.keywords);
          sendResponse({ success: true });
          break;

        case 'removeHighlights':
          this.removeHighlights();
          sendResponse({ success: true });
          break;

        case 'getPageInfo':
          sendResponse({
            url: window.location.href,
            title: document.title,
            isJobPage: this.isJobPage,
            jobDescriptionLength: this.jobDescription.length
          });
          break;

        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    });
  }

  private addPageObserver(): void {
    // Watch for dynamic content changes (SPA navigation)
    const observer = new MutationObserver((mutations) => {
      let shouldRecheck = false;
      
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList' && mutation.addedNodes.length > 0) {
          shouldRecheck = true;
        }
      });

      if (shouldRecheck) {
        setTimeout(() => {
          this.detectJobPage();
        }, 1000);
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  private notifyBackgroundScript(): void {
    chrome.runtime.sendMessage({
      action: 'jobPageDetected',
      data: {
        url: window.location.href,
        title: document.title,
        isJobPage: this.isJobPage,
        jobDescriptionLength: this.jobDescription.length
      }
    });
  }

  private highlightKeywords(keywords: string[]): void {
    this.removeHighlights();

    keywords.forEach(keyword => {
      this.highlightKeyword(keyword);
      this.highlightedKeywords.add(keyword);
    });
  }

  private highlightKeyword(keyword: string): void {
    const walker = document.createTreeWalker(
      document.body,
      NodeFilter.SHOW_TEXT,
      null,
      false
    );

    const textNodes: Text[] = [];
    let node;

    while (node = walker.nextNode()) {
      textNodes.push(node as Text);
    }

    textNodes.forEach(textNode => {
      const text = textNode.textContent || '';
      const regex = new RegExp(`\\b${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi');
      
      if (regex.test(text)) {
        const highlightedText = text.replace(regex, `<mark class="jobkey-highlight">$&</mark>`);
        
        if (highlightedText !== text) {
          const wrapper = document.createElement('div');
          wrapper.innerHTML = highlightedText;
          
          const parent = textNode.parentNode;
          if (parent) {
            while (wrapper.firstChild) {
              parent.insertBefore(wrapper.firstChild, textNode);
            }
            parent.removeChild(textNode);
          }
        }
      }
    });
  }

  private removeHighlights(): void {
    const highlights = document.querySelectorAll('.jobkey-highlight');
    highlights.forEach(highlight => {
      const parent = highlight.parentNode;
      if (parent) {
        parent.replaceChild(document.createTextNode(highlight.textContent || ''), highlight);
        parent.normalize();
      }
    });
    
    this.highlightedKeywords.clear();
  }

  // Public method to get job description (can be called from popup)
  public getJobDescription(): string {
    return this.jobDescription;
  }

  public isJobPostingPage(): boolean {
    return this.isJobPage;
  }
}

// Initialize the content script
const jobKeyContentScript = new JobKeyContentScript();

// Make it globally available for debugging
(window as any).jobKeyContentScript = jobKeyContentScript;
