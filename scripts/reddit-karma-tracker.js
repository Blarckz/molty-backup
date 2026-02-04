#!/usr/bin/env node

/**
 * Reddit Karma Tracker
 * -------------------
 * Automatically tracks karma for accounts in the Reddit tracker spreadsheet
 * and records history entries in the KarmaHistory sheet.
 * 
 * Usage:
 *   node reddit-karma-tracker.js
 * 
 * Requirements:
 *   - Service account credentials in ~/.clawdbot/secrets/sa.json
 *   - Reddit spreadsheet with Accounts and KarmaHistory sheets
 */

const fs = require('fs');
const path = require('path');
const { google } = require('googleapis');
const fetch = require('node-fetch');

const REDDIT_SPREADSHEET_ID = '19Vq0rZqKYm36gBKR4yJUKIIqb0oE4AJd7wUzHc6gM5g';
const USER_AGENT = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36';

// Fetch Reddit account karma via scraping (no API key required)
async function getRedditKarma(username) {
  try {
    const response = await fetch(`https://www.reddit.com/user/${username}/about.json`, {
      headers: {
        'User-Agent': USER_AGENT,
      }
    });
    
    const data = await response.json();
    
    if (data.error || !data.data) {
      console.error(`Error fetching karma for ${username}:`, data.error || 'No data');
      return null;
    }
    
    return {
      username,
      karma: data.data.total_karma,
      postKarma: data.data.link_karma,
      commentKarma: data.data.comment_karma,
      created: data.data.created_utc,
      timestamp: new Date().toISOString(),
    };
  } catch (error) {
    console.error(`Error fetching karma for ${username}:`, error.message);
    return null;
  }
}

// Initialize Google Sheets client
async function initSheetsClient() {
  const saPath = path.join(process.env.HOME || '', '.clawdbot', 'secrets', 'sa.json');
  const raw = fs.readFileSync(saPath, 'utf8');
  const creds = JSON.parse(raw);

  const auth = new google.auth.JWT({
    email: creds.client_email,
    key: creds.private_key,
    scopes: ['https://www.googleapis.com/auth/spreadsheets'],
  });

  await auth.authorize();
  return google.sheets({ version: 'v4', auth });
}

// Main function
async function main() {
  try {
    const sheets = await initSheetsClient();
    
    // Get accounts from Accounts sheet
    console.log('Fetching account list...');
    const accountsRes = await sheets.spreadsheets.values.get({
      spreadsheetId: REDDIT_SPREADSHEET_ID,
      range: 'Accounts!A2:B',
    });
    
    const accounts = (accountsRes.data.values || [])
      .map(row => ({
        username: row[0],
        status: row[1] || '',
      }))
      .filter(a => a.username && (a.status.toLowerCase() === 'live' || a.status.toLowerCase() === 'active'));
    
    console.log(`Found ${accounts.length} active accounts to track`);
    
    // Check if KarmaHistory sheet exists, create if not
    try {
      await sheets.spreadsheets.values.get({
        spreadsheetId: REDDIT_SPREADSHEET_ID,
        range: 'KarmaHistory!A1:D1',
      });
    } catch (error) {
      console.log('KarmaHistory sheet not found, creating it...');
      
      // Add sheet
      await sheets.spreadsheets.batchUpdate({
        spreadsheetId: REDDIT_SPREADSHEET_ID,
        requestBody: {
          requests: [
            {
              addSheet: {
                properties: {
                  title: 'KarmaHistory',
                  gridProperties: {
                    rowCount: 1000,
                    columnCount: 4,
                  },
                },
              },
            },
          ],
        },
      });
      
      // Add headers
      await sheets.spreadsheets.values.update({
        spreadsheetId: REDDIT_SPREADSHEET_ID,
        range: 'KarmaHistory!A1:D1',
        valueInputOption: 'RAW',
        requestBody: {
          values: [['Date', 'Username', 'Karma', 'Notes']],
        },
      });
    }
    
    // Get existing karma history entries to avoid duplicates
    console.log('Checking existing history...');
    const historyRes = await sheets.spreadsheets.values.get({
      spreadsheetId: REDDIT_SPREADSHEET_ID,
      range: 'KarmaHistory!A2:C',
    });
    
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
    const existingEntries = new Set();
    
    (historyRes.data.values || []).forEach(row => {
      const date = row[0];
      const username = row[1];
      
      if (date === today) {
        existingEntries.add(username.toLowerCase());
      }
    });
    
    console.log(`Found ${existingEntries.size} existing entries for today`);
    
    // Fetch karma for each account
    console.log('Fetching karma data...');
    const karmaPromises = accounts
      .filter(a => !existingEntries.has(a.username.toLowerCase()))
      .map(a => getRedditKarma(a.username));
    
    const karmaResults = await Promise.all(karmaPromises);
    const validResults = karmaResults.filter(Boolean);
    
    console.log(`Retrieved karma for ${validResults.length} accounts`);
    
    if (validResults.length === 0) {
      console.log('No new karma data to record, exiting');
      return;
    }
    
    // Prepare data for the sheet
    const historyRows = validResults.map(result => [
      today,
      result.username,
      result.karma.toString(),
      `Auto-tracked`,
    ]);
    
    // Append to KarmaHistory sheet
    console.log('Updating karma history...');
    await sheets.spreadsheets.values.append({
      spreadsheetId: REDDIT_SPREADSHEET_ID,
      range: 'KarmaHistory!A2:D',
      valueInputOption: 'RAW',
      insertDataOption: 'INSERT_ROWS',
      requestBody: {
        values: historyRows,
      },
    });
    
    // Update karma values in Accounts sheet
    console.log('Updating account karma values...');
    
    // First get the current accounts data with indices
    const fullAccountsRes = await sheets.spreadsheets.values.get({
      spreadsheetId: REDDIT_SPREADSHEET_ID,
      range: 'Accounts!A2:F',
    });
    
    const accountUpdates = [];
    
    (fullAccountsRes.data.values || []).forEach((row, index) => {
      const username = row[0];
      const result = validResults.find(r => r.username.toLowerCase() === username.toLowerCase());
      
      if (result) {
        // A2 is the first cell, so we add 2 to the index for the row
        const rowIndex = index + 2;
        
        accountUpdates.push({
          range: `Accounts!C${rowIndex}:F${rowIndex}`,
          values: [
            [
              result.karma.toString(),
              result.postKarma.toString(),
              result.commentKarma.toString(),
              new Date().toISOString(),
            ]
          ],
        });
      }
    });
    
    if (accountUpdates.length > 0) {
      await sheets.spreadsheets.values.batchUpdate({
        spreadsheetId: REDDIT_SPREADSHEET_ID,
        requestBody: {
          valueInputOption: 'RAW',
          data: accountUpdates,
        },
      });
    }
    
    console.log('Done!');
    console.log(`Added ${historyRows.length} history entries`);
    console.log(`Updated ${accountUpdates.length} account records`);
    
  } catch (error) {
    console.error('Error in karma tracker:', error.message);
    if (error.stack) console.error(error.stack);
    process.exit(1);
  }
}

// Run the script
main().catch(console.error);