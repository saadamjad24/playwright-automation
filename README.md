

## Setup Instructions

1. **Install Dependencies:**
```bash
npm install
npx playwright install
```

2. **Run Week 1 (Web Scraping):**
```bash
git checkout week1
npx playwright test Automation/week1.js --project=chromium --headed
```

3. **Run Week 2 (Form Automation):**
```bash
git checkout week2
npx playwright test Automation/week2.js --project=chromium --headed
```

4. **Run Week 3 (Multi-Tab & iframe Handling):**
```bash
git checkout week3
npx playwright test Automation/week3.js --project=chromium --headed
```

---

## Week 1: Web Scraping Automation

### Site: https://books.toscrape.com/

### What it does:
This automation scrapes book data from books.toscrape.com and generates structured output files.

### Process:
1. Opens the website in browser automatically
2. Loops through first 3 pages
3. Filters books rated 4 and 5 stars only
4. Extracts Title, Price, Rating and Availability for each book
5. Saves all data to a structured JSON file
6. Generates an HTML report from the JSON data
7. Takes a full-page screenshot of each page after scraping

### Output files generated:
- `output/week1/books.json` — scraped book data
- `output/week1/report.html` — visual HTML report
- `output/week1/page-1.png` to `page-3.png` — full page screenshots

---

## Week 2: Form Automation & Dynamic Dropdowns

### Site: https://demoqa.com/automation-practice-form

### What it does:
This automation reads student data from a CSV file and fills out a practice form for each student automatically.

### Process:
1. Reads 3 student records from `data/students.csv`
2. For each student, navigates to the form and fills:
   - Text fields (First Name, Last Name, Email, Mobile)
   - Radio button (Gender)
   - Date picker using calendar widget (DOB)
   - Multi-select subjects using autocomplete dropdown
   - Hobbies checkbox
   - File upload (sample image)
   - State & City dependent dropdowns
3. Submits the form
4. Captures confirmation modal title and logs to console
5. Takes a screenshot of the modal for each student

### Required Data:
Before running Week 2, create the file `data/students.csv` manually.

>  This file is NOT included in the repo as per best practices. Never push data files to GitHub.

### CSV Format:
```csv
FirstName,LastName,Email,Gender,Mobile,DOBYear,DOBMonth,DOBDay,Subject,Hobby,State,City
```

### Example:
```csv
FirstName,LastName,Email,Gender,Mobile,DOBYear,DOBMonth,DOBDay,Subject,Hobby,State,City
Ahmed,Khan,ahmed@example.com,Male,03193456712,1995,May,15,Computer Science,Sports,NCR,Delhi
Fatima,Ali,fatima@example.com,Female,03019876543,1998,August,22,Maths,Reading,Uttar Pradesh,Agra
Usman,Raza,usman@example.com,Male,03195567610,2000,December,10,Physics,Music,Haryana,Karnal
```

### Available Options:
- **Gender:** Male, Female, Other
- **Subject:** Maths, Physics, Chemistry, Computer Science, English etc.
- **Hobby:** Sports, Reading, Music
- **State & City:** NCR (Delhi, Gurgaon), Uttar Pradesh (Agra, Lucknow), Haryana (Karnal, Panipat)

### Output files generated:
- `output/week2/student-1.png` — modal screenshot for student 1
- `output/week2/student-2.png` — modal screenshot for student 2
- `output/week2/student-3.png` — modal screenshot for student 3

---

## Week 3: Multi-Tab & iframe Handling

### Site: https://the-internet.herokuapp.com/

### What it does:
This automation handles multi-tab browsing, iframes, nested frames and HTTP authentication.

### Process:
1. **Multi-Tab Handling** — navigates to /windows, clicks link, switches to new tab, extracts text, closes tab and returns to original
2. **iframe Handling** — navigates to /iframe, switches into TinyMCE iframe, clears existing text, types bold and italic text using keyboard shortcuts
3. **Nested Frames** — navigates to /nested_frames, extracts text from top-left, top-middle, top-right and bottom frames
4. **Basic Auth** — navigates to /basic_auth using admin/admin credentials, handles HTTP authentication
5. **Compiles** all extracted text into a single results.txt file with section headers
6. **Takes screenshots** at each step with descriptive names

### Output files generated:
- `output/week3/results.txt` — compiled text from all sections
- `output/week3/screenshots/01-windows-page.png`
- `output/week3/screenshots/02-new-tab.png`
- `output/week3/screenshots/03-returned-to-original.png`
- `output/week3/screenshots/04-iframe-page.png`
- `output/week3/screenshots/05-iframe-typed.png`
- `output/week3/screenshots/06-nested-frames.png`
- `output/week3/screenshots/07-basic-auth.png`
- `output/week3/screenshots/08-final.png`

## Week 4: API Interaction + Browser Automation Combo

### What it does
- Makes API calls using Playwright request context (GET, POST, PUT, DELETE)
- Logs all response status codes and bodies
- Combines all user data from 2 pages into single array
- Navigates to jsonplaceholder.typicode.com and takes screenshot
- Generates a styled HTML report displaying all users in a table
- Opens local HTML file in browser and takes final screenshot

### Output Files
- output/week4/api-results.txt
- output/week4/report.html
- output/week4/screenshots/01-jsonplaceholder.png
- output/week4/screenshots/02-final-report.png

### Skills Covered
- API automation with Playwright request context
- HTTP methods GET, POST, PUT and DELETE
- Request and response handling
- Combining API and browser workflows
- Generating HTML reports using Node.js


## Week 5: E-Commerce Workflow with Data-Driven Input

### Site Used
- https://www.saucedemo.com/

### What it does
- Reads user credentials and product lists from a JSON config file
- Logs in with 3 different users (standard, problem, performance_glitch)
- Adds each user's specific products to cart by matching product names
- Verifies cart items by logging names and prices
- Proceeds through checkout filling details from config file
- Extracts item total, tax and grand total from overview page
- Takes screenshots at every step
- Logs out after each user
- Generates a summary JSON file with all order details

### Config File
data/week5-config.json is not pushed for security reasons.
Create it locally with user credentials, product lists and checkout details.

### Output Files
- output/week5/summary.json
- output/week5/screenshots/

### Skills Covered
- Data-driven automation using JSON config file
- Config management
- Login and logout cycles
- Cart workflows
- Structured JSON output
- Error handling for broken users

## Week 6: Drag-and-Drop, Sliders & Complex UI Interactions

### Sites Used
- https://the-internet.herokuapp.com/
- https://jqueryui.com/sortable/

### What it does
- Drag and drop Column A and B and takes before and after screenshots
- Moves slider to values 0, 2.5 and 4 using mouse click calculations
- Enters iframe and reverses sortable list with visual highlight animation
- Sends 10 different key presses and logs each result
- Creates local HTML5 canvas and draws a square using mouse events
- Saves all screenshots with timestamps in organized folders

### Output Files
- output/week6/results.txt
- output/week6/canvas.html
- output/week6/screenshots

### Skills Covered
- Drag and drop using mouse events
- Slider manipulation using mouse coordinates
- iframe interaction and JavaScript execution
- Canvas drawing with mouse events
- Key press handling
- Organized file output with timestamps

## Week 7: Email Automation & PDF Generation

### Site Used
- https://mailtrap.io (for email testing)

### What it does
This week links directly with Week 5 output. It reads the order data
generated by Week 5, creates a professional PDF invoice for each user
and sends it to them via email. All results are logged to a file.

### How It Works
The script starts by reading the summary.json file from the Week 5
output folder. This file contains order details for all 3 users
including items ordered, prices and totals. For each user it creates
a PDF invoice using the pdf-lib library. The PDF includes the username,
order date, a table of items with prices, subtotal, tax and grand total.
If a confirmation screenshot exists from Week 5 it is embedded directly
into the PDF. Once the PDF is saved, nodemailer sends it as an email
attachment to the user via Mailtrap. Mailtrap catches the email safely
without delivering it to any real inbox. After each email is sent or
fails, the result is written to email_log.txt with a timestamp.

### Dependencies
- pdf-lib — for generating PDF invoices
- nodemailer — for sending emails via Mailtrap

### Output Files
- output/week7/pdfs/standard_user-invoice.pdf
- output/week7/pdfs/problem_user-invoice.pdf
- output/week7/pdfs/performance_glitch_user-invoice.pdf
- output/week7/email_log.txt

### Note
Week 5 must be run first to generate summary.json and screenshots.
Mailtrap credentials are required for email sending.
Credentials are not pushed to GitHub for security reasons.

## Week 8: Flight Booking with Scheduling & Retry Logic

### Site Used
- https://www.blazedemo.com/

### What it does
This automation performs a complete flight booking workflow for 3 different
routes. It finds the cheapest available flight for each route, fills in
passenger details and completes the booking. All results are compiled into
a styled HTML report with embedded screenshots and emailed via Mailtrap.

### How It Works
The script reads route and passenger details from a config file. For each
route it opens blazedemo.com, selects cities, compares all available flight
prices and picks the cheapest one. It fills passenger and payment details,
submits the booking and extracts the confirmation details. Each route runs
30 seconds apart to simulate scheduled execution. If any step fails it
retries automatically up to 3 times.

### Environment Variables
Create a .env file locally using .env.example as a template:
MAILTRAP_HOST, MAILTRAP_PORT, MAILTRAP_USER, MAILTRAP_PASS

### Output Files
- output/week8/report.html
- output/week8/screenshots/

### Skills Covered
- Error handling and retry mechanisms
- Scheduling with setTimeout
- Price comparison logic
- Consolidated HTML reporting with base64 screenshots
- End to end professional booking workflow
- Email automation with nodemailer
- Environment variables with dotenv