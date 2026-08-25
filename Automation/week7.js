const { test } = require('@playwright/test');
const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');
const { PDFDocument, rgb, StandardFonts } = require('pdf-lib');

test('Week 7: Email Automation & PDF Generation', async () => {

    // =============================================
    // Setup Output Directories
    // =============================================
    const week5OutputDir = path.join(__dirname, '..', 'output', 'week5');
    const week7OutputDir = path.join(__dirname, '..', 'output', 'week7');
    const pdfsDir = path.join(week7OutputDir, 'pdfs');

    if (!fs.existsSync(pdfsDir)) {
        fs.mkdirSync(pdfsDir, { recursive: true });
    }

    let emailLog = '';
    const timestamp = () => new Date().toISOString();

    // =============================================
    // Task 33: Read Week 5 Summary JSON
    // =============================================
    console.log('Task 33: Reading Week 5 summary JSON...');

    const summaryPath = path.join(week5OutputDir, 'summary.json');

    if (!fs.existsSync(summaryPath)) {
        console.log('Week 5 summary.json not found!');
        return;
    }

    const summaryData = JSON.parse(fs.readFileSync(summaryPath, 'utf-8'));
    console.log(`Found ${summaryData.length} user orders`);

    // =============================================
    // Setup Email Transporter (Mailtrap)
    // =============================================
    const transporter = nodemailer.createTransport({
        host: 'sandbox.smtp.mailtrap.io',
        port: 2525,
        auth: {
            user: 'df23f5e9b3ddb4',
            pass: 'fcffde3cb22e48'
        }
    });

    // =============================================
    // Loop through each user
    // =============================================
    for (const userOrder of summaryData) {
        console.log(`\nProcessing: ${userOrder.user}`);

        // =============================================
        // Task 34: Generate PDF Invoice
        // =============================================
        console.log(`Generating PDF for ${userOrder.user}...`);

        const pdfDoc = await PDFDocument.create();
        const page = pdfDoc.addPage([600, 800]);
        const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
        const boldFont = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

        const { width, height } = page.getSize();
        let yPos = height - 50;

        // --------------------------
        // Header
        // --------------------------
        page.drawRectangle({
            x: 0,
            y: height - 100,
            width: width,
            height: 100,
            color: rgb(0.4, 0.49, 0.92)
        });

        page.drawText('ORDER INVOICE', {
            x: 50,
            y: height - 45,
            size: 28,
            font: boldFont,
            color: rgb(1, 1, 1)
        });

        page.drawText('Playwright Automation — Week 7', {
            x: 50,
            y: height - 75,
            size: 12,
            font: font,
            color: rgb(1, 1, 1)
        });

        yPos = height - 130;

        // --------------------------
        // User Info
        // --------------------------
        page.drawText('CUSTOMER DETAILS', {
            x: 50,
            y: yPos,
            size: 14,
            font: boldFont,
            color: rgb(0.4, 0.49, 0.92)
        });

        yPos -= 25;

        page.drawText(`Username: ${userOrder.user}`, {
            x: 50,
            y: yPos,
            size: 12,
            font: font,
            color: rgb(0, 0, 0)
        });

        yPos -= 20;

        page.drawText(`Order Date: ${new Date(userOrder.timestamp).toLocaleString()}`, {
            x: 50,
            y: yPos,
            size: 12,
            font: font,
            color: rgb(0, 0, 0)
        });

        yPos -= 40;

        // --------------------------
        // Items Table Header
        // --------------------------
        page.drawText('ORDER ITEMS', {
            x: 50,
            y: yPos,
            size: 14,
            font: boldFont,
            color: rgb(0.4, 0.49, 0.92)
        });

        yPos -= 25;

        page.drawRectangle({
            x: 50,
            y: yPos - 5,
            width: 500,
            height: 22,
            color: rgb(0.9, 0.9, 0.9)
        });

        page.drawText('Item Name', {
            x: 60,
            y: yPos,
            size: 11,
            font: boldFont,
            color: rgb(0, 0, 0)
        });

        page.drawText('Price', {
            x: 480,
            y: yPos,
            size: 11,
            font: boldFont,
            color: rgb(0, 0, 0)
        });

        yPos -= 25;

        // --------------------------
        // Items List
        // --------------------------
        if (userOrder.items_ordered && userOrder.items_ordered.length > 0) {
            for (const item of userOrder.items_ordered) {
                page.drawText(item.name, {
                    x: 60,
                    y: yPos,
                    size: 11,
                    font: font,
                    color: rgb(0, 0, 0)
                });

                page.drawText(item.price, {
                    x: 480,
                    y: yPos,
                    size: 11,
                    font: font,
                    color: rgb(0, 0, 0)
                });

                yPos -= 20;

                page.drawLine({
                    start: { x: 50, y: yPos + 5 },
                    end: { x: 550, y: yPos + 5 },
                    thickness: 0.5,
                    color: rgb(0.8, 0.8, 0.8)
                });
            }
        } else {
            page.drawText('No items recorded', {
                x: 60,
                y: yPos,
                size: 11,
                font: font,
                color: rgb(0.5, 0.5, 0.5)
            });
            yPos -= 20;
        }

        yPos -= 20;

        // --------------------------
        // Totals Section
        // --------------------------
        page.drawRectangle({
            x: 50,
            y: yPos - 70,
            width: 500,
            height: 80,
            color: rgb(0.97, 0.97, 0.97)
        });

        page.drawText('ORDER SUMMARY', {
            x: 60,
            y: yPos,
            size: 13,
            font: boldFont,
            color: rgb(0.4, 0.49, 0.92)
        });

        yPos -= 22;

        page.drawText(`${userOrder.item_total}`, {
            x: 60,
            y: yPos,
            size: 11,
            font: font,
            color: rgb(0, 0, 0)
        });

        yPos -= 18;

        page.drawText(`${userOrder.tax}`, {
            x: 60,
            y: yPos,
            size: 11,
            font: font,
            color: rgb(0, 0, 0)
        });

        yPos -= 18;

        page.drawText(`${userOrder.total}`, {
            x: 60,
            y: yPos,
            size: 13,
            font: boldFont,
            color: rgb(0, 0, 0)
        });

        yPos -= 50;

        // --------------------------
        // Embed Week 5 Screenshot — FIXED
        // --------------------------
        const userIndex = summaryData.indexOf(userOrder) + 1;
        const screenshotPattern = `${userIndex}-${userOrder.user}-confirmation.png`;
        const screenshotPath = path.join(
            week5OutputDir,
            'screenshots',
            screenshotPattern
        );

        if (fs.existsSync(screenshotPath)) {
            console.log(`Embedding screenshot for ${userOrder.user}...`);

            const screenshotBytes = fs.readFileSync(screenshotPath);
            const screenshotImage = await pdfDoc.embedPng(screenshotBytes);
            const imgDims = screenshotImage.scale(0.4);

            page.drawText('ORDER CONFIRMATION SCREENSHOT', {
                x: 50,
                y: yPos,
                size: 12,
                font: boldFont,
                color: rgb(0.4, 0.49, 0.92)
            });

            yPos -= 15;

            page.drawImage(screenshotImage, {
                x: 50,
                y: yPos - imgDims.height,
                width: imgDims.width,
                height: imgDims.height
            });

            yPos -= imgDims.height + 20;

        } else {
            console.log(`No screenshot found for ${userOrder.user}`);
            page.drawText('(No confirmation screenshot available)', {
                x: 50,
                y: yPos,
                size: 10,
                font: font,
                color: rgb(0.5, 0.5, 0.5)
            });
        }

        // --------------------------
        // Footer
        // --------------------------
        page.drawText(`Generated on: ${timestamp()}`, {
            x: 50,
            y: 30,
            size: 9,
            font: font,
            color: rgb(0.5, 0.5, 0.5)
        });

        page.drawText('Playwright Automation Project — Week 7', {
            x: 50,
            y: 15,
            size: 9,
            font: font,
            color: rgb(0.5, 0.5, 0.5)
        });

        // Save PDF
        const pdfBytes = await pdfDoc.save();
        const pdfPath = path.join(pdfsDir, `${userOrder.user}-invoice.pdf`);
        fs.writeFileSync(pdfPath, pdfBytes);
        console.log(`PDF saved: ${pdfPath}`);

        // =============================================
        // Task 35 & 36 & 37: Send Email
        // =============================================
        console.log(`Sending email for ${userOrder.user}...`);

        const orderDate = new Date(userOrder.timestamp).toLocaleDateString();
        const subject = `Order Confirmation - ${userOrder.user} - ${orderDate}`;

        let itemsList = '';
        if (userOrder.items_ordered && userOrder.items_ordered.length > 0) {
            userOrder.items_ordered.forEach(item => {
                itemsList += `  • ${item.name} — ${item.price}\n`;
            });
        } else {
            itemsList = '  No items recorded\n';
        }

        const emailBody = `
Hello ${userOrder.user},

Thank you for your order! Here is your order summary:

ORDER DETAILS
=============
Username  : ${userOrder.user}
Date      : ${new Date(userOrder.timestamp).toLocaleString()}

ITEMS ORDERED
=============
${itemsList}
TOTALS
======
${userOrder.item_total}
${userOrder.tax}
${userOrder.total}

Please find your invoice PDF attached to this email.

Thank you for shopping with us!

---
Playwright Automation Project
Week 7 — Email Automation
        `;

        try {
            const mailOptions = {
                from: '"Playwright Automation" <automation@playwright.com>',
                to: `${userOrder.user}@example.com`,
                subject: subject,
                text: emailBody,
                attachments: [
                    {
                        filename: `${userOrder.user}-invoice.pdf`,
                        path: pdfPath
                    }
                ]
            };

            const info = await transporter.sendMail(mailOptions);
            console.log(`Email sent for ${userOrder.user}: ${info.messageId}`);

            emailLog += `[${timestamp()}] SUCCESS — ${userOrder.user}\n`;
            emailLog += `  Subject: ${subject}\n`;
            emailLog += `  Message ID: ${info.messageId}\n`;
            emailLog += `  PDF: ${pdfPath}\n\n`;

        } catch (error) {
            console.log(`Email failed for ${userOrder.user}: ${error.message}`);

            emailLog += `[${timestamp()}] FAILED — ${userOrder.user}\n`;
            emailLog += `  Subject: ${subject}\n`;
            emailLog += `  Error: ${error.message}\n\n`;
        }

        // Wait 5 seconds between each email — FIXED
        console.log('Waiting 5 seconds before next email...');
        await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // =============================================
    // Task 38: Save Email Log
    // =============================================
    console.log('\nSaving email log...');
    const logPath = path.join(week7OutputDir, 'email_log.txt');
    fs.writeFileSync(logPath, emailLog);
    console.log(`Email log saved: ${logPath}`);

    console.log('\nWeek 7 completed successfully!');
});