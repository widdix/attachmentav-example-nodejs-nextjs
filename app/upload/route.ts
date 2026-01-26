import { NextRequest, NextResponse } from "next/server"

const ATTACHMENTAV_API_KEY = process.env.ATTACHMENTAV_API_KEY;
const ATTACHMENTAV_URL = 'https://eu.developer.attachmentav.com/v1/scan/sync/binary';

if (!ATTACHMENTAV_API_KEY) {
  throw new Error('ATTACHMENTAV_API_KEY environment variable is not set');
}

async function submitFileForMalwareScan(file: File) {
  const buffer = await file.arrayBuffer();

  return await fetch(ATTACHMENTAV_URL, {
    method: 'POST',
    headers: {
      'x-api-key': ATTACHMENTAV_API_KEY,
      'Content-Type': 'application/octet-stream',
      'Content-Length': buffer.byteLength.toString(),
    },
    body: buffer,
    duplex: 'half',
  } as RequestInit & { duplex?: 'full' | 'half' });
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const file = formData.get('file') as File;

  if (!file) {
    return NextResponse.json({ error: 'No file provided' }, { status: 400 });
  }

  const response = await submitFileForMalwareScan(file);
  if (!response.ok) {
    console.error(`AttachmentAV API error: ${response.status} ${response.statusText}`);
    console.error(await response.text());
    return NextResponse.json({ error: '' }, { status: 500 });
  }

  const scanResult = await response.json();

  if (scanResult.status === 'infected') {
    return NextResponse.json({
      error: 'Malware detected',
      details: scanResult,
    }, { status: 400 });
  } else if (scanResult.status === 'no') {
    console.warn(`File could not be scanned: ${JSON.stringify(scanResult)}`);
  }

  return NextResponse.json({
    message: 'File uploaded and scanned successfully',
    filename: file.name,
    scan: scanResult,
  });
}