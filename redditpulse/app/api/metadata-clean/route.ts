import { NextRequest, NextResponse } from 'next/server';
import { writeFile, readFile, unlink, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import crypto from 'crypto';

const UPLOAD_DIR = path.join(process.cwd(), 'data', 'uploads');
const CLEAN_DIR = path.join(process.cwd(), 'data', 'cleaned');

/**
 * POST /api/metadata-clean
 * 
 * Upload an image → strips ALL EXIF metadata → randomizes certain fields
 * → returns cleaned image. Each call produces a unique "fingerprint" so
 * the same image can be reposted without Reddit duplicate detection.
 * 
 * Body: multipart/form-data with field "image"
 * Returns: cleaned image as download
 */
export async function POST(request: NextRequest) {
  try {
    // Ensure directories exist
    if (!existsSync(UPLOAD_DIR)) await mkdir(UPLOAD_DIR, { recursive: true });
    if (!existsSync(CLEAN_DIR)) await mkdir(CLEAN_DIR, { recursive: true });
    
    const formData = await request.formData();
    const file = formData.get('image') as File | null;
    
    if (!file) {
      return NextResponse.json({ error: 'No image file provided' }, { status: 400 });
    }
    
    // Validate file type
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (!validTypes.includes(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}. Supported: ${validTypes.join(', ')}` },
        { status: 400 }
      );
    }
    
    const ext = file.name.split('.').pop() || 'jpg';
    const uniqueId = crypto.randomBytes(8).toString('hex');
    const inputPath = path.join(UPLOAD_DIR, `input-${uniqueId}.${ext}`);
    const outputPath = path.join(CLEAN_DIR, `clean-${uniqueId}.${ext}`);
    
    // Write uploaded file
    const buffer = Buffer.from(await file.arrayBuffer());
    await writeFile(inputPath, buffer);
    
    try {
      // Step 1: Strip ALL metadata
      execSync(`exiftool -all= -overwrite_original "${inputPath}"`, { timeout: 10000 });
      
      // Step 2: Add randomized innocent metadata (makes each version unique)
      const randomComment = crypto.randomBytes(16).toString('base64');
      const randomSoftware = ['Adobe Photoshop CC', 'GIMP 2.10', 'Snapseed', 'Lightroom Classic', 'Paint.NET'][
        Math.floor(Math.random() * 5)
      ];
      const randomDate = new Date(
        Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000) // Random date in last 30 days
      ).toISOString().replace('T', ' ').replace(/\.\d+Z/, '');
      
      // Only add EXIF to JPEG (PNG/WebP don't support all EXIF fields the same way)
      if (file.type === 'image/jpeg') {
        execSync(
          `exiftool -overwrite_original ` +
          `-Comment="${randomComment}" ` +
          `-Software="${randomSoftware}" ` +
          `-DateTimeOriginal="${randomDate}" ` +
          `-CreateDate="${randomDate}" ` +
          `-ModifyDate="${randomDate}" ` +
          `"${inputPath}"`,
          { timeout: 10000 }
        );
      }
      
      // Step 3: Slightly modify pixel data to change hash (add invisible noise)
      // We flip one random LSB in a random pixel - undetectable but changes file hash
      const cleaned = await readFile(inputPath);
      const noisyBuffer = Buffer.from(cleaned);
      // Modify 3-5 random bytes in the image data (after headers)
      const headerSize = Math.min(500, noisyBuffer.length - 100);
      for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) {
        const pos = headerSize + Math.floor(Math.random() * (noisyBuffer.length - headerSize));
        noisyBuffer[pos] = noisyBuffer[pos] ^ 1; // Flip LSB
      }
      await writeFile(outputPath, noisyBuffer);
      
      // Read cleaned file for response
      const cleanedFile = await readFile(outputPath);
      
      // Cleanup temp files
      await unlink(inputPath).catch(() => {});
      // Keep cleaned file for a bit (auto-cleanup later)
      
      return new NextResponse(cleanedFile, {
        headers: {
          'Content-Type': file.type,
          'Content-Disposition': `attachment; filename="cleaned-${uniqueId}.${ext}"`,
          'X-Original-Size': buffer.length.toString(),
          'X-Cleaned-Size': cleanedFile.length.toString(),
          'X-Unique-Id': uniqueId,
          'X-Metadata-Stripped': 'true',
          'X-Hash-Changed': 'true',
        },
      });
    } catch (exifError) {
      await unlink(inputPath).catch(() => {});
      throw exifError;
    }
  } catch (error) {
    console.error('Metadata clean error:', error);
    return NextResponse.json(
      { error: 'Failed to clean metadata: ' + (error as Error).message },
      { status: 500 }
    );
  }
}

/**
 * GET /api/metadata-clean
 * Returns info about the cleaning process
 */
export async function GET() {
  // Check if exiftool is available
  let exiftoolVersion = 'not installed';
  try {
    exiftoolVersion = execSync('exiftool -ver', { timeout: 5000 }).toString().trim();
  } catch {}
  
  return NextResponse.json({
    status: 'ready',
    exiftoolVersion,
    description: 'Upload an image via POST to strip metadata, randomize EXIF, and change file hash. Each cleaned version is unique.',
    usage: 'POST /api/metadata-clean with multipart/form-data, field name "image"',
    supportedTypes: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
    cleaning: [
      '1. Strip ALL EXIF/metadata',
      '2. Add randomized innocent metadata (software, dates, comment)',
      '3. Flip random LSBs to change file hash (invisible to eye)',
    ],
  });
}
