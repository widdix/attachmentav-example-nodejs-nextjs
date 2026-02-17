import { NextRequest, NextResponse } from "next/server"
import pLimit from "p-limit"

const MAX_CONCURRENT_REQUESTS = 3;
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

interface ScanResult {
  filename: string;
  scan?: {
    status: string;
    [key: string]: any;
  };
  error?: string;
  status?: string;
}

export async function POST(req: NextRequest) {
  const formData = await req.formData();
  const files = formData.getAll('file') as File[];

  if (!files || files.length === 0) {
    return NextResponse.json({ error: 'No files provided' }, { status: 400 });
  }

  // Limit concurrent scans
  const limit = pLimit(MAX_CONCURRENT_REQUESTS);

  // Scan all files with concurrency limit
  const scanPromises = files.map(file =>
    limit(async (): Promise<ScanResult> => {
      try {
        const response = await submitFileForMalwareScan(file);

        if (!response.ok) {
          console.error(`attachmentAV API error for ${file.name}: ${response.status} ${response.statusText}`);
          console.error(await response.text());
          return {
            filename: file.name,
            error: 'Scan failed',
            status: 'error'
          };
        }

        const scanResult = await response.json();
        return {
          filename: file.name,
          scan: scanResult
        };
      } catch (error) {
        console.error(`Error scanning ${file.name}:`, error);
        return {
          filename: file.name,
          error: 'Scan failed',
          status: 'error'
        };
      }
    })
  );

  const results = await Promise.all(scanPromises);

  // Check if any files are infected
  const infectedFiles = results.filter(r => r.scan?.status === 'infected');
  const errorFiles = results.filter(r => r.status === 'error');

  if (infectedFiles.length > 0) {
    return NextResponse.json({
      error: `${infectedFiles.length} file(s) infected`,
      results
    }, { status: 400 });
  }

  if (errorFiles.length > 0) {
    return NextResponse.json({
      error: `${errorFiles.length} file(s) failed to scan`,
      results
    }, { status: 500 });
  }

  return NextResponse.json({
    message: `${files.length} file(s) scanned successfully`,
    results
  });
}
