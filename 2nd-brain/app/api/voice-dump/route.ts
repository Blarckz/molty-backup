import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';
import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { join } from 'path';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const audioFile = formData.get('audio') as File;
    const context = formData.get('context') as string || '';
    
    if (!audioFile) {
      return NextResponse.json({ error: 'No audio file provided' }, { status: 400 });
    }

    // Convert to buffer for Whisper
    const buffer = Buffer.from(await audioFile.arrayBuffer());
    
    // Create a File-like object for OpenAI
    const file = new File([buffer], audioFile.name || 'audio.webm', { 
      type: audioFile.type || 'audio/webm' 
    });

    // Step 1: Transcribe with Whisper
    const transcription = await openai.audio.transcriptions.create({
      file: file,
      model: 'whisper-1',
      language: 'hr', // Croatian, will auto-detect if mixed
      response_format: 'text',
    });

    const transcript = transcription;

    // Step 2: Extract structured data with GPT
    const extraction = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: `You are analyzing a voice dump from Petar, who runs a construction business and marketing operations.
Extract the following from the transcript:
1. ACTION_ITEMS: Specific tasks mentioned (with assignee if mentioned)
2. DECISIONS: Any decisions made
3. PEOPLE: Names/roles mentioned
4. PROJECTS: Project names or sites mentioned
5. NUMBERS: Any amounts, dates, measurements
6. SUMMARY: 2-3 sentence summary

Output as JSON with these exact keys. Be concise. If a category is empty, use empty array.
Croatian or English input - always output in English.`
        },
        {
          role: 'user',
          content: `Context: ${context}\n\nTranscript:\n${transcript}`
        }
      ],
      response_format: { type: 'json_object' },
    });

    const extracted = JSON.parse(extraction.choices[0].message.content || '{}');

    // Step 3: Generate markdown for memory
    const now = new Date();
    const timestamp = now.toISOString().slice(0, 16).replace('T', ' ');
    const dateStr = now.toISOString().slice(0, 10);
    
    const markdown = `## Voice Dump - ${timestamp}

**Summary:** ${extracted.SUMMARY || 'No summary'}

### Transcript
${transcript}

### Extracted
${extracted.ACTION_ITEMS?.length ? `**Action Items:**\n${extracted.ACTION_ITEMS.map((a: string) => `- [ ] ${a}`).join('\n')}` : ''}
${extracted.DECISIONS?.length ? `\n**Decisions:**\n${extracted.DECISIONS.map((d: string) => `- ${d}`).join('\n')}` : ''}
${extracted.PEOPLE?.length ? `\n**People:** ${extracted.PEOPLE.join(', ')}` : ''}
${extracted.PROJECTS?.length ? `\n**Projects:** ${extracted.PROJECTS.join(', ')}` : ''}
${extracted.NUMBERS?.length ? `\n**Numbers:** ${extracted.NUMBERS.join(', ')}` : ''}

---
`;

    // Optionally append to daily memory file
    const memoryDir = join(process.cwd(), '..', 'memory');
    const memoryFile = join(memoryDir, `${dateStr}.md`);
    
    let savedToMemory = false;
    try {
      if (!existsSync(memoryDir)) {
        mkdirSync(memoryDir, { recursive: true });
      }
      const existingContent = existsSync(memoryFile) 
        ? require('fs').readFileSync(memoryFile, 'utf-8') 
        : `# ${dateStr}\n\n`;
      writeFileSync(memoryFile, existingContent + '\n' + markdown);
      savedToMemory = true;
    } catch (e) {
      console.error('Failed to save to memory:', e);
    }

    return NextResponse.json({
      ok: true,
      transcript,
      extracted,
      markdown,
      savedToMemory,
      memoryFile: savedToMemory ? memoryFile : null,
    });

  } catch (error: any) {
    console.error('Voice dump error:', error);
    return NextResponse.json({ 
      error: error.message || 'Processing failed' 
    }, { status: 500 });
  }
}

// GET endpoint to check status
export async function GET() {
  return NextResponse.json({
    status: 'ready',
    description: 'POST audio file to transcribe and extract action items',
    usage: 'POST /api/voice-dump with formData: audio (file), context (optional string)',
  });
}
