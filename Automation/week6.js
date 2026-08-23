const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

test('Week 6: Drag N Drop, Sliders nd Complex UI Interactions', async ({ page }) => {

    
    // Setup Output Directories
   
    const outputDir = path.join(__dirname, '..', 'output', 'week6');
    const screenshotsDir = path.join(outputDir, 'screenshots');

    if (!fs.existsSync(screenshotsDir)) {
        fs.mkdirSync(screenshotsDir, { recursive: true });
    }

    // Timestamp helper
    const timestamp = () => new Date().toISOString().replace(/[:.]/g, '-');

    let results = '';

    
    //  Drag & Drop
        console.log('Task: Drag & Drop');

    await page.goto('https://the-internet.herokuapp.com/drag_and_drop');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Before screenshot
    await page.screenshot({
        path: path.join(screenshotsDir, `${timestamp()}-01-dragdrop-before.png`),
        fullPage: true
    });

    // Get column A and B
    const columnA = page.locator('#column-a');
    const columnB = page.locator('#column-b');

    // Get positions
    const boxA = await columnA.boundingBox();
    const boxB = await columnB.boundingBox();

    // Perform drag and drop using mouse events
    await page.mouse.move(boxA.x + boxA.width / 2, boxA.y + boxA.height / 2);
    await page.mouse.down();
    await page.waitForTimeout(500);
    await page.mouse.move(boxB.x + boxB.width / 2, boxB.y + boxB.height / 2, { steps: 10 });
    await page.waitForTimeout(500);
    await page.mouse.up();
    await page.waitForTimeout(1000);

    // After screenshot
    await page.screenshot({
        path: path.join(screenshotsDir, `${timestamp()}-02-dragdrop-after.png`),
        fullPage: true
    });

    // Log results
    const colAText = await columnA.textContent();
    const colBText = await columnB.textContent();
    console.log(`Column A now shows: ${colAText}`);
    console.log(`Column B now shows: ${colBText}`);

    results += 'Task: Drag & Drop\n';
    results += `Column A: ${colAText}\n`;
    results += `Column B: ${colBText}\n\n`;

    // Task: Sliders
    console.log('Task: Sliders...');

    await page.goto('https://the-internet.herokuapp.com/horizontal_slider');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    const slider = page.locator('input[type="range"]');
    const sliderValues = [0, 2.5, 4];

    results += ' Task : Sliders \n';

    for (const value of sliderValues) {
        const sliderBox = await slider.boundingBox();

        // Calculate position (0-5 range)
        const percentage = value / 5;
        const x = sliderBox.x + sliderBox.width * percentage;
        const y = sliderBox.y + sliderBox.height / 2;

        await page.mouse.click(x, y);
        await page.waitForTimeout(500);

        const currentValue = await page.locator('#range').textContent();
        console.log(`Slider set to: ${currentValue}`);
        results += `Slider Value: ${currentValue}\n`;

        await page.screenshot({
            path: path.join(screenshotsDir, `${timestamp()}-03-slider-${value}.png`),
            fullPage: true
        });
    }

    results += '\n';

    // Task : Sortable List 
    console.log('Task: Sortable List..');

    await page.goto('https://jqueryui.com/sortable/');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(2000);

    // Switch into iframe
    const sortableFrame = page.frameLocator('.demo-frame');
    const listItems = sortableFrame.locator('#sortable li');
    const count = await listItems.count();

    // Log original order
    console.log('Original order:');
    results += ' Task : Sortable List \n';
    results += 'Original order:\n';

    for (let i = 0; i < count; i++) {
        const text = await listItems.nth(i).textContent();
        console.log(`  ${i + 1}. ${text}`);
        results += `  ${i + 1}. ${text}\n`;
    }

    // Screenshot before
    await page.screenshot({
        path: path.join(screenshotsDir, `${timestamp()}-04-sortable-before.png`),
        fullPage: true
    });

    // Get iframe element
    const iframeElement = await page.$('.demo-frame');
    const frame = await iframeElement.contentFrame();

    await frame.evaluate(() => {
        const ul = document.getElementById('sortable');
        const items = Array.from(ul.querySelectorAll('li'));

        items.forEach((item, i) => {
            setTimeout(() => {
                item.style.background = 'yellow';
                item.style.transition = 'background 0.3s';
                setTimeout(() => {
                    item.style.background = '';
                }, 400);
            },
             i * 300);
        });
    });

    // Wait for all highlights to finish
    await page.waitForTimeout(count * 300 + 500);

    // Reverse the list with red highlight
    await frame.evaluate(() => {
        const ul = document.getElementById('sortable');
        const items = Array.from(ul.querySelectorAll('li'));
        items.reverse().forEach(item => {
            item.style.background = '#ff6b6b';
            ul.appendChild(item);
        });
    });

    await page.waitForTimeout(500);

    // Remove all highlights
    await frame.evaluate(() => {
        const ul = document.getElementById('sortable');
        const items = Array.from(ul.querySelectorAll('li'));
        items.forEach(item => {
            item.style.background = '';
        });
    });

    await page.waitForTimeout(1000);

    // Log new order
    console.log('New order after rearranging:');
    results += 'New order after rearranging:\n';

    for (let i = 0; i < count; i++) {
        const text = await listItems.nth(i).textContent();
        console.log(`  ${i + 1}. ${text}`);
        results += `  ${i + 1}. ${text}\n`;
    }

    results += '\n';

    // Screenshot after
    await page.screenshot({
        path: path.join(screenshotsDir, `${timestamp()}-05-sortable-after.png`),
        fullPage: true
    });

   
    // Task: Key Presses
    
    console.log('Task: Key Presses...');

    await page.goto('https://the-internet.herokuapp.com/key_presses');
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    const keys = [
        'a', 'b', 'c',
        'Shift', 'Enter', 'Tab',
        'ArrowUp', 'ArrowDown',
        'Escape', 'Backspace'
    ];

    results += ' Task: Key Presses \n';

    for (const key of keys) {
        await page.click('#target');
        await page.waitForTimeout(200);
        await page.keyboard.press(key);
        await page.waitForTimeout(500);

        const result = await page.locator('#result').textContent();
        console.log(`Key: ${key} → Result: ${result}`);
        results += `Key: ${key} → Result: ${result}\n`;

        await page.screenshot({
            path: path.join(screenshotsDir, `${timestamp()}-06-key-${key}.png`),
            fullPage: true
        });
    }

    results += '\n';

    
    // Task: Canvas Drawing 
   
    console.log('Task : Canvas Drawing...');

    // Create local canvas HTML
    const canvasHtml = `
<!DOCTYPE html>
<html>
<head>
    <title>Canvas Drawing</title>
    <style>
        body {
            margin: 0;
            background: #f0f0f0;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            height: 100vh;
            font-family: Arial;
        }
        h2 { margin-bottom: 10px; color: #333; }
        canvas {
            background: white;
            border: 2px solid #333;
            cursor: crosshair;
        }
    </style>
</head>
<body>
    <h2>Canvas Drawing — Week 6</h2>
    <canvas id="myCanvas" width="600" height="400"></canvas>
    <script>
        const canvas = document.getElementById('myCanvas');
        const ctx = canvas.getContext('2d');
        ctx.strokeStyle = '#e74c3c';
        ctx.lineWidth = 4;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

        let drawing = false;
        let lastX = 0;
        let lastY = 0;

        canvas.addEventListener('mousedown', (e) => {
            drawing = true;
            lastX = e.offsetX;
            lastY = e.offsetY;
            ctx.beginPath();
            ctx.moveTo(lastX, lastY);
        });

        canvas.addEventListener('mousemove', (e) => {
            if (!drawing) return;
            ctx.lineTo(e.offsetX, e.offsetY);
            ctx.stroke();
            lastX = e.offsetX;
            lastY = e.offsetY;
        });

        canvas.addEventListener('mouseup', () => {
            drawing = false;
            ctx.closePath();
        });

        canvas.addEventListener('mouseleave', () => {
            drawing = false;
        });
    </script>
</body>
</html>`;

    // Save and open local canvas
    const canvasHtmlPath = path.join(outputDir, 'canvas.html');
    fs.writeFileSync(canvasHtmlPath, canvasHtml);

    await page.goto(`file:///${canvasHtmlPath.replace(/\\/g, '/')}`);
    await page.waitForLoadState('networkidle');
    await page.waitForTimeout(1000);

    // Find canvas element
    const canvas = page.locator('#myCanvas');
    const canvasBox = await canvas.boundingBox();

    // Square coordinates
    const startX = canvasBox.x + 100;
    const startY = canvasBox.y + 80;
    const size = 200;

    console.log('Drawing square on canvas...');

    // Move to starting position
    await page.mouse.move(startX, startY);
    await page.waitForTimeout(300);

    // Press mouse down
    await page.mouse.down();
    await page.waitForTimeout(300);

    // Draw top line 
    await page.mouse.move(startX + size, startY, { steps: 30 });
    await page.waitForTimeout(300);

    // Draw right line 
    await page.mouse.move(startX + size, startY + size, { steps: 30 });
    await page.waitForTimeout(300);

    // Draw bottom line
    await page.mouse.move(startX, startY + size, { steps: 30 });
    await page.waitForTimeout(300);

    // Draw left line
    await page.mouse.move(startX, startY, { steps: 30 });
    await page.waitForTimeout(300);

    // Release mouse
    await page.mouse.up();
    await page.waitForTimeout(1000);

    // Take screenshot
    await page.screenshot({
        path: path.join(screenshotsDir, `${timestamp()}-07-canvas-drawing.png`),
        fullPage: true
    });

    results += ' Task : Canvas Drawing \n';
    results += 'Drew a square shape on local HTML5 canvas\n\n';

    console.log('Canvas drawing completed ');

   
    // Task: Save results
  
    console.log('Saving results...');
    fs.writeFileSync(path.join(outputDir, 'results.txt'), results);
    console.log('Results saved!');

    console.log('\nWeek 6 completed successfully!');
});