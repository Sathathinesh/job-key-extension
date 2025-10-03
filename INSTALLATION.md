# JobKey Extension - Installation Guide

## Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Extension
```bash
npm run build
```

### 3. Load in Chrome
1. Open Chrome and go to `chrome://extensions/`
2. Enable "Developer mode" (toggle in top right)
3. Click "Load unpacked"
4. Select the `dist` folder from this project

### 4. Create Icons (Required)
The extension needs icon files. You can:

**Option A: Use the icon generator**
1. Open `create_icons.html` in your browser
2. Icons will be automatically downloaded
3. Move them to the `icons/` folder

**Option B: Create your own icons**
- Create PNG files: `icon16.png`, `icon32.png`, `icon48.png`, `icon128.png`
- Place them in the `icons/` folder
- Use a magnifying glass or search symbol design

### 5. Test the Extension
1. Go to any job posting (LinkedIn, Indeed, etc.)
2. Click the JobKey extension icon
3. Click "Extract Keywords"
4. View the extracted keywords organized by category

## Development

### Development Mode
```bash
npm run dev
```
This will watch for changes and rebuild automatically.

### Production Build
```bash
npm run build
```

### Package for Distribution
```bash
npm run package
```

## Features

✅ **Smart Keyword Extraction**: Automatically identifies technical skills, requirements, and qualifications  
✅ **Priority Classification**: Categorizes keywords by importance (high, medium, low)  
✅ **Modern UI**: Beautiful React-based interface with gradient design  
✅ **Universal Compatibility**: Works on all major job sites  
✅ **History Tracking**: Saves your extractions for future reference  
✅ **Settings Page**: Customize the extension behavior  
✅ **Privacy-First**: All processing happens locally  

## Supported Job Sites

- LinkedIn Jobs
- Indeed
- Glassdoor
- AngelList
- Remote.co
- We Work Remotely
- And many more!

## Troubleshooting

### Extension not loading
- Make sure you've run `npm install` and `npm run build`
- Check that the `dist` folder contains all necessary files
- Ensure icons are present in the `icons/` folder

### Keywords not extracting
- Make sure you're on a job posting page (not search results)
- Try refreshing the page
- Check browser console for errors

### Build errors
- Make sure you have Node.js installed
- Try deleting `node_modules` and running `npm install` again
- Check that all dependencies are compatible

## Next Steps

1. **Customize Keywords**: Edit `src/utils/keywordExtractor.ts` to add more technical skills
2. **Improve UI**: Modify `src/popup/popup.css` for custom styling
3. **Add Features**: Extend functionality in the popup or content scripts
4. **Publish**: Package and submit to Chrome Web Store

## Support

If you encounter issues:
1. Check the browser console for errors
2. Verify all files are in the correct locations
3. Make sure the extension has proper permissions
4. Try reloading the extension in `chrome://extensions/`

Happy job hunting! 🚀
