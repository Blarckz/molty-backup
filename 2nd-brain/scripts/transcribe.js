#!/usr/bin/env node
const { pipeline } = require('@xenova/transformers');
const fs = require('fs');
const path = require('path');

const audioPath = process.argv[2] || '/home/petar/.clawdbot/media/inbound/759de572-8fb3-4069-b1ad-1b3ecdaa969b.ogg';

async function main() {
  console.log('Loading whisper model (this may take a minute on first run)...');
  
  const transcriber = await pipeline('automatic-speech-recognition', 'Xenova/whisper-small');
  
  console.log('Transcribing...');
  const result = await transcriber(audioPath, {
    language: 'croatian',
    task: 'transcribe',
  });
  
  console.log('\n--- TRANSCRIPTION ---');
  console.log(result.text);
}

main().catch(console.error);
