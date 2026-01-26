# AttachmentAV Next.js Example

This is a [Next.js](https://nextjs.org) example application demonstrating file upload with malware scanning using the [AttachmentAV API](https://attachmentav.com). It showcases how to integrate real-time virus scanning into your web application to protect users from malicious files.

## Architecture Diagram

```
┌─────────────────┐
│  User Browser   │
└────────┬────────┘
         │
         │ POST /upload
         ▼
┌─────────────────┐
│ Next.js App     │
│ (API Route)     │
└────────┬────────┘
         │
         │ POST /v1/scan/sync/binary
         ▼
┌─────────────────┐
│ AttachmentAV    │
│ API             │
└─────────────────┘
```

## Getting Started

### Prerequisites

- Node.js 18+ installed
- An AttachmentAV API key (get one at [https://attachmentav.com](https://attachmentav.com))

### Step 1: Clone and Install Dependencies

```bash
# Install dependencies
npm install
# or
yarn install
# or
pnpm install
```

### Step 2: Configure API Key

Create a `.env.local` file in the root directory and add your AttachmentAV API key:

```bash
ATTACHMENTAV_API_KEY=your_api_key_here
```

### Step 3: Run the Development Server

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
```

### Step 4: Test the Application

Open [http://localhost:3000](http://localhost:3000) in your browser. You should see a file upload form where you can:

1. Select a file from your computer
2. Click "Upload File"
3. View the scan results (clean or infected)

## How It Works

### Frontend (`app/page.tsx`)

The frontend is a React component that provides a user-friendly file upload interface:

1. **File Selection**: Uses an HTML file input to let users select files
2. **Form Submission**: When the form is submitted, it creates a `FormData` object containing the file
3. **API Call**: Sends a POST request to `/upload` with the file data
4. **Result Display**: Shows success/error messages based on the scan results

Key features:
- Disables the form during upload to prevent multiple submissions
- Displays the selected filename
- Shows color-coded success (green) or error (red) messages
- Automatically resets the form after successful upload

### Backend (`app/upload/route.ts`)

The API route handles the server-side logic for malware scanning:

1. **Receive File**: Extracts the file from the incoming FormData request
2. **Convert to Buffer**: Converts the file to an ArrayBuffer for transmission
3. **Submit to AttachmentAV**:
   - Sends the binary data to the AttachmentAV API endpoint
   - Includes the API key in the `x-api-key` header
   - Sets `Content-Type: application/octet-stream` for binary data
4. **Process Results**: Analyzes the scan response:
   - `status: 'infected'` → Returns 400 error with malware details
   - `status: 'no'` → Logs warning (file couldn't be scanned)
   - `status: 'clean'` → Returns success response
5. **Return Response**: Sends the scan results back to the frontend

### Security Features

- API key is stored in environment variables (never exposed to the client)
- File validation on both client and server
- Synchronous scanning ensures malware is detected before the file is processed
- Error handling for API failures and network issues

### AttachmentAV Integration

The application uses the **synchronous binary scan** endpoint:
- **Endpoint**: `https://eu.developer.attachmentav.com/v1/scan/sync/binary`
- **Method**: POST
- **Authentication**: API key via `x-api-key` header
- **Content**: Raw binary file data

The API returns a JSON response with:
```json
{
  "status": "clean" | "infected" | "no",
  // Additional scan metadata
}
```

## Project Structure

```
.
├── app/
│   ├── page.tsx           # Frontend file upload form
│   ├── upload/
│   │   └── route.ts       # Backend API route for malware scanning
│   └── ...
├── .env.local             # Environment variables (create this)
└── package.json
```

## Learn More

- [AttachmentAV Documentation](https://attachmentav.com/docs)
- [Next.js Documentation](https://nextjs.org/docs)
- [Next.js API Routes](https://nextjs.org/docs/app/building-your-application/routing/route-handlers)

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme).

Remember to add your `ATTACHMENTAV_API_KEY` environment variable in the Vercel project settings.
