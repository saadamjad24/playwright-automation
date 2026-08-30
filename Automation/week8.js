const { chromium, test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// Load config
const config = JSON.parse(
    fs.readFileSync(path.join(__dirname, '..', 'data', 'week8-config.json'), 'utf-8')
);

// =============================================
// Setup Output Directories
// =============================================
const outputDir = path.join(__dirname, '..', 'output', 'week8');
const screenshotsDir = path.join(outputDir, 'screenshots');

if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
}

const timestamp = () => new Date().toISOString();
let bookingResults = [];

// =============================================
// Helper: Delay
// =============================================
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// =============================================
// Helper: Book One Route With Retry
// =============================================
async function bookRoute(route, attemptNumber = 1) {
    console.log(`\nBooking: ${route.departure} → ${route.destination} (Attempt ${attemptNumber})`);

    const browser = await chromium.launch({
        headless: false,
        slowMo: 500
    });

    const context = await browser.newContext();
    const page = await context.newPage();

    try {

        // --------------------------
        // Task 40: Select Cities
        // --------------------------
        await page.goto('https://www.blazedemo.com/', {
            waitUntil: 'networkidle',
            timeout: 30000
        });

        await page.waitForTimeout(1000);

        // Select departure city
        await page.selectOption('select[name="fromPort"]', route.departure);
        await page.waitForTimeout(500);

        // Select destination city
        await page.selectOption('select[name="toPort"]', route.destination);
        await page.waitForTimeout(500);

        await page.screenshot({
            path: path.join(screenshotsDir, `${route.departure}-${route.destination}-01-search.png`),
            fullPage: true
        });

        // Click find flights
        await page.click('input[type="submit"]');
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);

        await page.screenshot({
            path: path.join(screenshotsDir, `${route.departure}-${route.destination}-02-flights.png`),
            fullPage: true
        });

        // --------------------------
        // Task 40: Find Cheapest Flight — FIXED
        // --------------------------
        console.log('Finding cheapest flight...');

        const rows = page.locator('table tbody tr');
        const rowCount = await rows.count();

        let cheapestPrice = Infinity;
        let cheapestRowIndex = 0;

        for (let i = 0; i < rowCount; i++) {
            const row = rows.nth(i);
            const cells = row.locator('td');
            const cellCount = await cells.count();

            // Log all cells to find correct price column
            console.log(`Row ${i + 1}:`);
            for (let j = 0; j < cellCount; j++) {
                const cellText = await cells.nth(j).textContent();
                console.log(`  Cell ${j}: ${cellText}`);
            }

            // Price is in column index 5
            const priceText = await cells.nth(5).textContent();
            const price = parseFloat(priceText.replace('$', '').trim());
            console.log(`  Price: $${price}`);

            if (price < cheapestPrice) {
                cheapestPrice = price;
                cheapestRowIndex = i;
            }
        }

        console.log(`\nCheapest flight: $${cheapestPrice} (Row ${cheapestRowIndex + 1})`);

        // Click choose flight button for cheapest
        await rows.nth(cheapestRowIndex).locator('input[type="submit"]').click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);

        await page.screenshot({
            path: path.join(screenshotsDir, `${route.departure}-${route.destination}-03-booking.png`),
            fullPage: true
        });

        // --------------------------
        // Task 40: Fill Passenger Details
        // --------------------------
        console.log('Filling passenger details...');

        const p = config.passenger;

        await page.waitForSelector('#inputName', { state: 'visible' });
        await page.fill('#inputName', p.firstName + ' ' + p.lastName);
        await page.waitForTimeout(300);
        await page.fill('#address', p.address);
        await page.waitForTimeout(300);
        await page.fill('#city', p.city);
        await page.waitForTimeout(300);
        await page.fill('#state', p.state);
        await page.waitForTimeout(300);
        await page.fill('#zipCode', p.zipCode);
        await page.waitForTimeout(300);
        await page.selectOption('#cardType', p.cardType);
        await page.waitForTimeout(300);
        await page.fill('#creditCardNumber', p.cardNumber);
        await page.waitForTimeout(300);
        await page.fill('#creditCardMonth', p.cardMonth);
        await page.waitForTimeout(300);
        await page.fill('#creditCardYear', p.cardYear);
        await page.waitForTimeout(300);
        await page.fill('#nameOnCard', p.nameOnCard);
        await page.waitForTimeout(500);

        await page.screenshot({
            path: path.join(screenshotsDir, `${route.departure}-${route.destination}-04-details.png`),
            fullPage: true
        });

        // Submit booking
        await page.waitForSelector('input[type="submit"]', { state: 'visible' });
        await page.click('input[type="submit"]');
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);

        // --------------------------
        // Task 40: Extract Confirmation
        // --------------------------
        console.log('Extracting confirmation details...');

        const confirmationHeader = await page.locator('h1').textContent();
        const tableRows = page.locator('table tr');
        const tableCount = await tableRows.count();

        let confirmationDetails = {};

        for (let i = 0; i < tableCount; i++) {
            const cells = tableRows.nth(i).locator('td');
            const cellCount = await cells.count();

            if (cellCount >= 2) {
                const key = await cells.nth(0).textContent();
                const value = await cells.nth(1).textContent();
                confirmationDetails[key.trim()] = value.trim();
            }
        }

        console.log(`Confirmation: ${confirmationHeader}`);
        console.log(`Details:`, confirmationDetails);

        // Take confirmation screenshot
        const screenshotPath = path.join(
            screenshotsDir,
            `${route.departure}-${route.destination}-05-confirmation.png`
        );

        await page.screenshot({
            path: screenshotPath,
            fullPage: true
        });

        // Read screenshot as base64
        const screenshotBase64 = fs.readFileSync(screenshotPath).toString('base64');

        // Save result
        const result = {
            route: `${route.departure} → ${route.destination}`,
            status: 'PASS',
            attempts: attemptNumber,
            confirmation: confirmationHeader,
            details: confirmationDetails,
            price: `$${cheapestPrice}`,
            timestamp: timestamp(),
            screenshotBase64: screenshotBase64
        };

        bookingResults.push(result);
        console.log(`✅ Booking successful: ${route.departure} → ${route.destination}`);

        await browser.close();
        return result;

    } catch (error) {
        console.log(`❌ Booking failed: ${error.message}`);
        await browser.close();

        // --------------------------
        // Task 41: Retry Logic
        // --------------------------
        if (attemptNumber < config.retry.maxAttempts) {
            console.log(`Retrying in ${config.retry.delayMs}ms... (Attempt ${attemptNumber + 1}/${config.retry.maxAttempts})`);
            await delay(config.retry.delayMs);
            return bookRoute(route, attemptNumber + 1);
        } else {
            console.log(`Failed after ${config.retry.maxAttempts} attempts`);

            const result = {
                route: `${route.departure} → ${route.destination}`,
                status: 'FAIL',
                attempts: attemptNumber,
                error: error.message,
                timestamp: timestamp(),
                screenshotBase64: null
            };

            bookingResults.push(result);
            return result;
        }
    }
}

// =============================================
// Task 42: Scheduling with setTimeout
// =============================================
async function runScheduled() {
    console.log('Starting Week 8: Scheduled Flight Booking...');
    console.log(`Running ${config.routes.length} routes with ${config.scheduling.intervalSeconds}s intervals\n`);

    for (let i = 0; i < config.routes.length; i++) {
        const route = config.routes[i];

        if (i > 0) {
            console.log(`\nWaiting ${config.scheduling.intervalSeconds} seconds before next booking...`);
            await delay(config.scheduling.intervalSeconds * 1000);
        }

        await bookRoute(route);
    }

    // =============================================
    // Task 43: Generate HTML Report
    // =============================================
    console.log('\nGenerating HTML report...');

    const reportRows = bookingResults.map(result => {
        const statusColor = result.status === 'PASS' ? '#27ae60' : '#e74c3c';
        const statusBg = result.status === 'PASS' ? '#d5f5e3' : '#fadbd8';

        const detailsHtml = result.details
            ? Object.entries(result.details).map(([k, v]) =>
                `<tr><td>${k}</td><td>${v}</td></tr>`
            ).join('')
            : '<tr><td colspan="2">No details available</td></tr>';

        const screenshotHtml = result.screenshotBase64
            ? `<img src="data:image/png;base64,${result.screenshotBase64}"
                style="width:100%; border-radius:8px; margin-top:10px;">`
            : '<p style="color:#999">No screenshot available</p>';

        return `
        <div class="booking-card" style="
            background: white;
            border-radius: 12px;
            box-shadow: 0 4px 15px rgba(0,0,0,0.1);
            margin-bottom: 30px;
            overflow: hidden;">

            <div class="card-header" style="
                background: linear-gradient(135deg, #667eea, #764ba2);
                color: white;
                padding: 20px 30px;">
                <h2 style="margin:0; font-size:20px;">✈️ ${result.route}</h2>
                <p style="margin:5px 0 0; opacity:0.8; font-size:13px;">${result.timestamp}</p>
            </div>

            <div style="padding: 20px 30px;">

                <div style="display:flex; gap:15px; margin-bottom:20px;">
                    <div style="
                        background: ${statusBg};
                        color: ${statusColor};
                        padding: 8px 20px;
                        border-radius: 20px;
                        font-weight: bold;
                        font-size: 14px;">
                        ${result.status === 'PASS' ? '✅' : '❌'} ${result.status}
                    </div>
                    <div style="
                        background: #eaf2ff;
                        color: #2980b9;
                        padding: 8px 20px;
                        border-radius: 20px;
                        font-size: 14px;">
                        🔄 Attempts: ${result.attempts}
                    </div>
                    ${result.price ? `
                    <div style="
                        background: #fef9e7;
                        color: #d4ac0d;
                        padding: 8px 20px;
                        border-radius: 20px;
                        font-size: 14px;">
                        💰 ${result.price}
                    </div>` : ''}
                </div>

                ${result.status === 'PASS' ? `
                <h3 style="color:#667eea; margin-bottom:10px;">Confirmation Details</h3>
                <table style="width:100%; border-collapse:collapse; margin-bottom:20px;">
                    <thead>
                        <tr style="background:#667eea; color:white;">
                            <th style="padding:10px; text-align:left;">Field</th>
                            <th style="padding:10px; text-align:left;">Value</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${detailsHtml}
                    </tbody>
                </table>` : `
                <div style="background:#fadbd8; padding:15px; border-radius:8px; color:#c0392b;">
                    <strong>Error:</strong> ${result.error}
                </div>`}

                <h3 style="color:#667eea; margin:20px 0 10px;">Screenshot</h3>
                ${screenshotHtml}

            </div>
        </div>`;
    }).join('');

    const passCount = bookingResults.filter(r => r.status === 'PASS').length;
    const failCount = bookingResults.filter(r => r.status === 'FAIL').length;

    const htmlReport = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Week 8 - Flight Booking Report</title>
    <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            background: #f0f2f5;
            padding: 40px;
        }
        table tbody tr:nth-child(even) { background: #f8f9ff; }
        table tbody td { padding: 10px; border-bottom: 1px solid #eee; font-size:13px; }
    </style>
</head>
<body>

    <div style="max-width:900px; margin:0 auto;">

        <div style="
            background: linear-gradient(135deg, #667eea, #764ba2);
            color: white;
            padding: 40px;
            border-radius: 12px;
            margin-bottom: 30px;
            text-align: center;">
            <h1 style="font-size:32px; margin-bottom:10px;">✈️ Flight Booking Report</h1>
            <p style="opacity:0.85;">Week 8 — Full Workflow Automation | Generated by Playwright</p>
            <p style="opacity:0.7; font-size:13px; margin-top:5px;">${timestamp()}</p>
        </div>

        <div style="display:flex; gap:20px; margin-bottom:30px;">
            <div style="
                flex:1; background:white; border-radius:12px;
                padding:20px; text-align:center;
                box-shadow:0 4px 15px rgba(0,0,0,0.1);">
                <div style="font-size:36px; font-weight:bold; color:#667eea;">
                    ${bookingResults.length}
                </div>
                <div style="color:#888; font-size:13px;">Total Routes</div>
            </div>
            <div style="
                flex:1; background:white; border-radius:12px;
                padding:20px; text-align:center;
                box-shadow:0 4px 15px rgba(0,0,0,0.1);">
                <div style="font-size:36px; font-weight:bold; color:#27ae60;">
                    ${passCount}
                </div>
                <div style="color:#888; font-size:13px;">Successful</div>
            </div>
            <div style="
                flex:1; background:white; border-radius:12px;
                padding:20px; text-align:center;
                box-shadow:0 4px 15px rgba(0,0,0,0.1);">
                <div style="font-size:36px; font-weight:bold; color:#e74c3c;">
                    ${failCount}
                </div>
                <div style="color:#888; font-size:13px;">Failed</div>
            </div>
        </div>

        ${reportRows}

        <div style="
            text-align:center; padding:20px;
            color:#aaa; font-size:12px;">
            Generated on ${timestamp()} — Playwright Week 8 Automation
        </div>

    </div>
</body>
</html>`;

    const reportPath = path.join(outputDir, 'report.html');
    fs.writeFileSync(reportPath, htmlReport);
    console.log(`HTML report saved: ${reportPath}`);

    // =============================================
    // Task 44: Email HTML Report
    // =============================================
    console.log('Sending email with HTML report...');

    const transporter = nodemailer.createTransport({
        host: 'sandbox.smtp.mailtrap.io',
        port: 2525,
        auth: {
            user: 'df23f5e9b3ddb4',
            pass: 'fcffde3cb22e48'
        }
    });

    try {
        const info = await transporter.sendMail({
            from: '"Playwright Automation" <automation@playwright.com>',
            to: 'saadi@example.com',
            subject: `Flight Booking Report — ${new Date().toLocaleDateString()} — ${passCount}/${bookingResults.length} Passed`,
            text: `Flight booking report attached. ${passCount} of ${bookingResults.length} routes booked successfully.`,
            attachments: [
                {
                    filename: 'week8-flight-report.html',
                    path: reportPath
                }
            ]
        });

        console.log(`Report email sent: ${info.messageId}`);

    } catch (error) {
        console.log(`Email failed: ${error.message}`);
    }

    console.log('\nWeek 8 completed successfully!');
    console.log(`Results: ${passCount} passed, ${failCount} failed`);
}

// =============================================
// Playwright Test Wrapper
// =============================================
test('Week 8: Flight Booking with Scheduling & Retry Logic', async () => {
    await runScheduled();
});
