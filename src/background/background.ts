// Background script for JobKey extension
// Handles extension lifecycle, storage, and communication between components

interface JobPageData {
  url: string;
  title: string;
  isJobPage: boolean;
  jobDescriptionLength: number;
  timestamp: number;
}

interface ExtensionSettings {
  autoExtract: boolean;
  highlightKeywords: boolean;
  saveHistory: boolean;
  maxHistoryItems: number;
}

class JobKeyBackground {
  private settings: ExtensionSettings = {
    autoExtract: false,
    highlightKeywords: false,
    saveHistory: true,
    maxHistoryItems: 50
  };

  constructor() {
    this.init();
  }

  private init(): void {
    this.setupMessageListener();
    this.setupInstallListener();
    this.loadSettings();
    this.setupAlarms();
  }

  private setupMessageListener(): void {
    chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
      this.handleMessage(message, sender, sendResponse);
      return true; // Keep message channel open for async response
    });
  }

  private async handleMessage(
    message: any, 
    sender: chrome.runtime.MessageSender, 
    sendResponse: (response?: any) => void
  ): Promise<void> {
    try {
      switch (message.action) {
        case 'jobPageDetected':
          await this.handleJobPageDetected(message.data, sender);
          sendResponse({ success: true });
          break;

        case 'saveKeywords':
          await this.saveKeywords(message.data);
          sendResponse({ success: true });
          break;

        case 'getHistory':
          const history = await this.getHistory();
          sendResponse({ success: true, data: history });
          break;

        case 'getSettings':
          sendResponse({ success: true, data: this.settings });
          break;

        case 'updateSettings':
          await this.updateSettings(message.settings);
          sendResponse({ success: true });
          break;

        case 'clearHistory':
          await this.clearHistory();
          sendResponse({ success: true });
          break;

        case 'getJobPageData':
          const jobData = await this.getJobPageData(sender.tab?.id);
          sendResponse({ success: true, data: jobData });
          break;

        default:
          sendResponse({ success: false, error: 'Unknown action' });
      }
    } catch (error) {
      console.error('Background script error:', error);
      sendResponse({ 
        success: false, 
        error: error instanceof Error ? error.message : 'Unknown error' 
      });
    }
  }

  private async handleJobPageDetected(data: JobPageData, sender: chrome.runtime.MessageSender): Promise<void> {
    if (!this.settings.saveHistory) return;

    const jobData: JobPageData = {
      ...data,
      timestamp: Date.now()
    };

    // Save to storage
    const result = await chrome.storage.local.get(['jobHistory']);
    const history = result.jobHistory || [];
    
    // Remove duplicate entries for the same URL
    const filteredHistory = history.filter((item: JobPageData) => item.url !== data.url);
    
    // Add new entry at the beginning
    filteredHistory.unshift(jobData);
    
    // Limit history size
    if (filteredHistory.length > this.settings.maxHistoryItems) {
      filteredHistory.splice(this.settings.maxHistoryItems);
    }

    await chrome.storage.local.set({ jobHistory: filteredHistory });

    // Update badge if on a job page
    if (data.isJobPage && sender.tab?.id) {
      chrome.action.setBadgeText({
        text: '✓',
        tabId: sender.tab.id
      });
      chrome.action.setBadgeBackgroundColor({
        color: '#4CAF50',
        tabId: sender.tab.id
      });
    }
  }

  private async saveKeywords(data: any): Promise<void> {
    const keywordsData = {
      ...data,
      timestamp: Date.now()
    };

    await chrome.storage.local.set({ 
      lastExtractedKeywords: keywordsData 
    });
  }

  private async getHistory(): Promise<JobPageData[]> {
    const result = await chrome.storage.local.get(['jobHistory']);
    return result.jobHistory || [];
  }

  private async getJobPageData(tabId?: number): Promise<JobPageData | null> {
    if (!tabId) return null;

    try {
      const response = await chrome.tabs.sendMessage(tabId, { action: 'getPageInfo' });
      return response;
    } catch (error) {
      console.error('Failed to get job page data:', error);
      return null;
    }
  }

  private async loadSettings(): Promise<void> {
    const result = await chrome.storage.sync.get(['jobKeySettings']);
    if (result.jobKeySettings) {
      this.settings = { ...this.settings, ...result.jobKeySettings };
    }
  }

  private async updateSettings(newSettings: Partial<ExtensionSettings>): Promise<void> {
    this.settings = { ...this.settings, ...newSettings };
    await chrome.storage.sync.set({ jobKeySettings: this.settings });
  }

  private async clearHistory(): Promise<void> {
    await chrome.storage.local.remove(['jobHistory']);
  }

  private setupInstallListener(): void {
    chrome.runtime.onInstalled.addListener((details) => {
      if (details.reason === 'install') {
        this.handleFirstInstall();
      } else if (details.reason === 'update') {
        this.handleUpdate(details.previousVersion);
      }
    });
  }

  private async handleFirstInstall(): Promise<void> {
    // Set default settings
    await chrome.storage.sync.set({ jobKeySettings: this.settings });
    
    // Create welcome notification
    chrome.notifications.create({
      type: 'basic',
      iconUrl: 'icons/icon48.png',
      title: 'JobKey Installed!',
      message: 'Click the extension icon on job posting pages to extract keywords.'
    });

    // Open welcome page
    chrome.tabs.create({
      url: chrome.runtime.getURL('welcome.html')
    });
  }

  private handleUpdate(previousVersion?: string): void {
    console.log(`JobKey updated from ${previousVersion} to ${chrome.runtime.getManifest().version}`);
    
    // Handle any migration logic here if needed
    if (previousVersion && previousVersion < '1.0.0') {
      // Migration logic for future versions
    }
  }

  private setupAlarms(): void {
    // Set up periodic cleanup of old data
    chrome.alarms.create('cleanup', {
      delayInMinutes: 60,
      periodInMinutes: 1440 // 24 hours
    });

    chrome.alarms.onAlarm.addListener((alarm) => {
      if (alarm.name === 'cleanup') {
        this.performCleanup();
      }
    });
  }

  private async performCleanup(): Promise<void> {
    try {
      // Clean up old history entries (older than 30 days)
      const result = await chrome.storage.local.get(['jobHistory']);
      const history = result.jobHistory || [];
      const thirtyDaysAgo = Date.now() - (30 * 24 * 60 * 60 * 1000);
      
      const filteredHistory = history.filter((item: JobPageData) => 
        item.timestamp > thirtyDaysAgo
      );

      if (filteredHistory.length !== history.length) {
        await chrome.storage.local.set({ jobHistory: filteredHistory });
        console.log(`Cleaned up ${history.length - filteredHistory.length} old history entries`);
      }
    } catch (error) {
      console.error('Cleanup failed:', error);
    }
  }
}

// Initialize background script
const jobKeyBackground = new JobKeyBackground();

// Handle tab updates to clear badges
chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
  if (changeInfo.status === 'complete' && tab.url) {
    // Clear badge when navigating away from job pages
    chrome.action.setBadgeText({ text: '', tabId });
  }
});

// Handle tab removal
chrome.tabs.onRemoved.addListener((tabId) => {
  // Clean up any tab-specific data if needed
});

// Handle extension startup
chrome.runtime.onStartup.addListener(() => {
  console.log('JobKey extension started');
});
