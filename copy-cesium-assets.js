// copy-cesium-assets.js
const fs = require('fs-extra');
const path = require('path');

const cesiumSource = path.join(__dirname, 'node_modules/cesium/Build/Cesium');
const publicDestination = path.join(__dirname, 'public/Cesium');

const dirsToCopy = ['Assets', 'Workers', 'ThirdParty', 'Widgets'];

console.log('Starting Cesium asset copy...');

// 1. Ensure the destination directory exists and is clean
fs.emptyDirSync(publicDestination);

// 2. Copy the necessary directories
dirsToCopy.forEach(dir => {
    const sourceDir = path.join(cesiumSource, dir);
    const destDir = path.join(publicDestination, dir);
    try {
        fs.copySync(sourceDir, destDir);
        console.log(`- Copied ${dir} to public/Cesium/${dir}`);
    } catch (err) {
        console.error(`Error copying ${dir}:`, err);
    }
});

console.log('Cesium asset copy complete.');