# JobKey - Chrome Extension

A powerful Chrome extension that extracts and analyzes keywords from job descriptions to help you optimize your job applications.

## Features

- 🔍 **Smart Keyword Extraction**: Automatically identifies technical skills, requirements, and qualifications
- 🎯 **Priority Classification**: Categorizes keywords by importance (high, medium, low priority)
- 📊 **Visual Analysis**: Beautiful UI showing keyword frequency and relevance
- 💾 **History Tracking**: Saves your extracted keywords for future reference
- 🎨 **Modern Interface**: Clean, responsive design with gradient backgrounds
- ⚡ **Real-time Processing**: Instant keyword extraction from any job posting
- 🔗 **Universal Compatibility**: Works on all major job sites (LinkedIn, Indeed, Glassdoor, etc.)

## Installation

### From Source

1. Clone this repository:
   ```bash
   git clone https://github.com/yourusername/jobkey-extension.git
   cd jobkey-extension
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Build the extension:
   ```bash
   npm run build
   ```

4. Load the extension in Chrome:
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode"
   - Click "Load unpacked" and select the `dist` folder

### Development

For development with hot reloading:

```bash
npm run dev
```

## Usage

1. **Navigate to a job posting** on any job site (LinkedIn, Indeed, Glassdoor, etc.)
2. **Click the JobKey extension icon** in your browser toolbar
3. **Click "Extract Keywords"** to analyze the job description
4. **Review the extracted keywords** organized by category and priority
5. **Use the keywords** to optimize your resume and cover letter

## Keyword Categories

- **Technical Skills**: Programming languages, frameworks, tools
- **Requirements**: Must-have qualifications and experience
- **Preferred**: Nice-to-have qualifications
- **Experience & Education**: Years of experience, degrees, certifications
- **Soft Skills**: Communication, leadership, teamwork
- **Industry Terms**: Domain-specific terminology

## Technology Stack

- **Frontend**: React 18 with TypeScript
- **Build Tool**: Webpack 5
- **Styling**: CSS3 with modern features
- **Chrome APIs**: Manifest V3
- **Keyword Analysis**: Custom NLP algorithms

## Project Structure

```
jobkey-extension/
├── src/
│   ├── popup/           # Extension popup UI
│   ├── content/         # Content script for page analysis
│   ├── background/      # Background service worker
│   ├── utils/           # Keyword extraction algorithms
│   └── types/           # TypeScript type definitions
├── icons/               # Extension icons
├── dist/                # Built extension files
├── manifest.json        # Chrome extension manifest
├── package.json         # Dependencies and scripts
├── tsconfig.json        # TypeScript configuration
├── webpack.config.js    # Webpack build configuration
└── README.md           # This file
```

## Building and Packaging

### Development Build
```bash
npm run dev
```

### Production Build
```bash
npm run build
```

### Package for Distribution
```bash
npm run package
```

This creates a `jobkey-extension.zip` file ready for Chrome Web Store submission.

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature-name`
3. Make your changes
4. Test thoroughly
5. Commit your changes: `git commit -am 'Add feature'`
6. Push to the branch: `git push origin feature-name`
7. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Privacy

JobKey respects your privacy:
- All processing happens locally in your browser
- No data is sent to external servers
- Keywords are stored locally in Chrome's storage
- You can clear your data at any time

## Support

If you encounter any issues or have suggestions:
- Open an issue on GitHub
- Check the troubleshooting section below

## Troubleshooting

### Extension not working on a job site
- Make sure you're on a job posting page (not a search results page)
- Try refreshing the page and clicking the extension again
- Check if the site has changed its structure

### Keywords not being extracted
- Ensure the page has loaded completely
- Try scrolling down to load more content
- Some sites may have dynamic content that loads after the initial page

### Performance issues
- Clear your extension data: Go to Chrome Settings > Extensions > JobKey > Storage
- Restart your browser
- Check if you have too many tabs open

## Changelog

### Version 1.0.0
- Initial release
- Keyword extraction from job descriptions
- Priority-based categorization
- Modern React-based UI
- History tracking
- Universal job site compatibility
