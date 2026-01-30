#!/usr/bin/env node
const puppeteer = require('puppeteer');

const EMAIL = 'peroclawdbot@gmail.com';
const PASSWORD = process.argv[2] || 'korade123';
const SERVICE_ACCOUNT = 'clawdbot12@model-gearing-485812-n5.iam.gserviceaccount.com';

async function main() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1280, height: 800 });

  try {
    // Go to Google sign in
    console.log('Going to Google sign in...');
    await page.goto('https://accounts.google.com/signin', { waitUntil: 'networkidle2' });

    // Enter email
    console.log('Entering email...');
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    await page.type('input[type="email"]', EMAIL);
    await page.click('#identifierNext');
    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    await new Promise(r => setTimeout(r, 2000));

    // Enter password
    console.log('Entering password...');
    await page.waitForSelector('input[type="password"]', { visible: true, timeout: 10000 });
    await page.type('input[type="password"]', PASSWORD);
    await page.click('#passwordNext');
    await page.waitForNavigation({ waitUntil: 'networkidle2' }).catch(() => {});
    await new Promise(r => setTimeout(r, 3000));

    // Go to Calendar settings
    console.log('Going to Calendar settings...');
    await page.goto('https://calendar.google.com/calendar/u/0/r/settings/calendar', { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));

    // Take screenshot to see where we are
    await page.screenshot({ path: '/tmp/calendar-step1.png' });
    console.log('Screenshot saved to /tmp/calendar-step1.png');

    // Try to find and click the primary calendar
    console.log('Looking for calendar settings...');
    const calendarLink = await page.$('a[href*="settings/calendar"]');
    if (calendarLink) {
      await calendarLink.click();
      await new Promise(r => setTimeout(r, 2000));
    }

    // Go directly to share settings
    await page.goto(`https://calendar.google.com/calendar/u/0/r/settings/calendar/${encodeURIComponent(EMAIL)}`, { waitUntil: 'networkidle2' });
    await new Promise(r => setTimeout(r, 2000));
    await page.screenshot({ path: '/tmp/calendar-step2.png' });
    console.log('Screenshot saved to /tmp/calendar-step2.png');

    // Look for "Add people" or share section
    const addPeopleBtn = await page.$('[aria-label*="Add people"]') || await page.$('button:has-text("Add people")');
    if (addPeopleBtn) {
      console.log('Found Add people button');
      await addPeopleBtn.click();
      await new Promise(r => setTimeout(r, 1000));
      
      // Type service account email
      const emailInput = await page.$('input[type="email"], input[aria-label*="email"]');
      if (emailInput) {
        await emailInput.type(SERVICE_ACCOUNT);
        await new Promise(r => setTimeout(r, 500));
      }
    }

    await page.screenshot({ path: '/tmp/calendar-final.png' });
    console.log('Final screenshot saved to /tmp/calendar-final.png');
    console.log('Done. Check screenshots for result.');

  } catch (err) {
    console.error('Error:', err.message);
    await page.screenshot({ path: '/tmp/calendar-error.png' });
  } finally {
    await browser.close();
  }
}

main();
