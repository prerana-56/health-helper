/*const puppeteer = require('puppeteer');

async function verifyDoctor(regNo) {
    const browser = await puppeteer.launch({ headless: true }); // true = no window pops up
    const page = await browser.newPage();

    try {
        // 1. Go to the NMC Search page
        await page.goto('https://www.nmc.org.in/information-desk/indian-medical-register/', {
            waitUntil: 'networkidle2',
        });

        // 2. Type the registration number into the specific input field
        // Note: You need to inspect the page to get the exact ID/Class
        await page.type('#doctorRegdNo', regNo); 

        // 3. Click the Search button
        await page.click('#doctor_advance_Details');

        // 4. Wait for the results table to load
        await page.waitForSelector('.table-responsive', { timeout: 5000 });

        // 5. Extract the data
        const doctorData = await page.evaluate(() => {
            const row = document.querySelector('table tbody tr');
            if (!row) return null;

            const cols = row.querySelectorAll('td');
            return {
                name: cols[4]?.innerText.trim(),
                stateCouncil: cols[5]?.innerText.trim(),
            };
        });

        await browser.close();
        return doctorData;

    } catch (error) {
        await browser.close();
        console.error("Scraping failed:", error);
        return null;
    }
}
    */