// Options page script for JobKey extension

class JobKeyOptions {
  constructor() {
    this.init();
  }

  async init() {
    await this.loadSettings();
    this.setupEventListeners();
  }

  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get(['jobKeySettings']);
      const settings = result.jobKeySettings || {
        autoExtract: false,
        highlightKeywords: false,
        saveHistory: true,
        maxHistoryItems: 50
      };

      // Update UI with current settings
      document.getElementById('autoExtract').checked = settings.autoExtract;
      document.getElementById('highlightKeywords').checked = settings.highlightKeywords;
      document.getElementById('saveHistory').checked = settings.saveHistory;
      document.getElementById('maxHistoryItems').value = settings.maxHistoryItems;

    } catch (error) {
      console.error('Failed to load settings:', error);
      this.showStatus('Failed to load settings', 'error');
    }
  }

  setupEventListeners() {
    // Save settings button
    document.getElementById('saveSettings').addEventListener('click', () => {
      this.saveSettings();
    });

    // Clear history button
    document.getElementById('clearHistory').addEventListener('click', () => {
      this.clearHistory();
    });

    // Export data button
    document.getElementById('exportData').addEventListener('click', () => {
      this.exportData();
    });

    // Auto-save when toggles change
    document.getElementById('autoExtract').addEventListener('change', () => {
      this.saveSettings();
    });

    document.getElementById('highlightKeywords').addEventListener('change', () => {
      this.saveSettings();
    });

    document.getElementById('saveHistory').addEventListener('change', () => {
      this.saveSettings();
    });

    document.getElementById('maxHistoryItems').addEventListener('change', () => {
      this.saveSettings();
    });
  }

  async saveSettings() {
    try {
      const settings = {
        autoExtract: document.getElementById('autoExtract').checked,
        highlightKeywords: document.getElementById('highlightKeywords').checked,
        saveHistory: document.getElementById('saveHistory').checked,
        maxHistoryItems: parseInt(document.getElementById('maxHistoryItems').value) || 50
      };

      await chrome.storage.sync.set({ jobKeySettings: settings });
      this.showStatus('Settings saved successfully!', 'success');

    } catch (error) {
      console.error('Failed to save settings:', error);
      this.showStatus('Failed to save settings', 'error');
    }
  }

  async clearHistory() {
    if (confirm('Are you sure you want to clear all extraction history? This action cannot be undone.')) {
      try {
        await chrome.storage.local.remove(['jobHistory', 'lastExtractedKeywords']);
        this.showStatus('History cleared successfully!', 'success');
      } catch (error) {
        console.error('Failed to clear history:', error);
        this.showStatus('Failed to clear history', 'error');
      }
    }
  }

  async exportData() {
    try {
      const result = await chrome.storage.local.get(['jobHistory', 'lastExtractedKeywords']);
      
      const exportData = {
        timestamp: new Date().toISOString(),
        version: '1.0.0',
        history: result.jobHistory || [],
        lastExtraction: result.lastExtractedKeywords || null
      };

      const dataStr = JSON.stringify(exportData, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `jobkey-export-${new Date().toISOString().split('T')[0]}.json`;
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      URL.revokeObjectURL(url);
      this.showStatus('Data exported successfully!', 'success');

    } catch (error) {
      console.error('Failed to export data:', error);
      this.showStatus('Failed to export data', 'error');
    }
  }

  showStatus(message, type) {
    const statusElement = document.getElementById('status');
    statusElement.textContent = message;
    statusElement.className = `status ${type}`;
    statusElement.style.display = 'block';

    // Hide status after 3 seconds
    setTimeout(() => {
      statusElement.style.display = 'none';
    }, 3000);
  }
}

// Initialize options page when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new JobKeyOptions();
});
