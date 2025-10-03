const fs = require('fs');
const path = require('path');

// Simple build script to copy files and create basic structure
function build() {
  console.log('Building JobKey extension...');
  
  // Create dist directory
  if (!fs.existsSync('dist')) {
    fs.mkdirSync('dist');
  }
  
  // Copy manifest
  fs.copyFileSync('manifest.json', 'dist/manifest.json');
  
  // Create simple placeholder icons
  const iconSizes = [16, 32, 48, 128];
  iconSizes.forEach(size => {
    const iconPath = `dist/icons/icon${size}.png`;
    if (!fs.existsSync('dist/icons')) {
      fs.mkdirSync('dist/icons');
    }
    // Create a simple text file as placeholder
    fs.writeFileSync(iconPath, `Placeholder icon ${size}x${size}`);
  });
  
  console.log('Build complete! Remember to:');
  console.log('1. Run npm install to install dependencies');
  console.log('2. Run npm run build to build with webpack');
  console.log('3. Replace placeholder icons with actual PNG files');
  console.log('4. Load the dist folder as an unpacked extension in Chrome');
}

build();
