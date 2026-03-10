# Voice AI Pipeline POC

## 1. Project Description
This Proof-of-Concept (POC) project implements a complete Voice AI pipeline using Node.js, Express, and the official OpenAI API. It allows users to upload an audio file containing speech, processes it through a multi-step AI pipeline, and returns an AI-generated voice response.

## 2. Pipeline Explanation
The pipeline consists of the following steps:
1. **Audio Upload**: An Express endpoint (`POST /voice`) accepts an audio file using Multer via a `multipart/form-data` POST request.
2. **Speech-to-Text**: The server transcribes the uploaded audio into text using OpenAI's `whisper-1` model.
3. **LLM Processing**: The transcribed text is sent to the `gpt-4o-mini` model, dynamically instructed to respond naturally and clearly in the user's language.
4. **Text-to-Speech**: The generated AI text response is converted back into spoken audio using OpenAI's TTS capabilities with the `gpt-4o-mini-tts` model and the `alloy` voice.
5. **Response**: The server returns the generated MP3 audio buffer directly to the client.

## 3. Setup Instructions
1. Ensure you have Node.js installed on your machine.
2. Clone or extract this project into a directory.
3. Open a terminal in the project directory.
4. Run `npm install` to install all the necessary dependencies.
5. Setup your environment variables by modifying the `.env` file (see below).

## 4. How to run the server
1. Ensure you have your `.env` file in the root directory and add your real **OpenAI API Key**:
   ```
   OPENAI_API_KEY=your_actual_api_key_here
   PORT=3000
   ```
2. Start the server by running:
   ```bash
   node server.js
   ```
   Or using npm:
   ```bash
   npm start
   ```
3. The server will start and listen on `http://localhost:3000`.

## 5. How to test the endpoint using curl
You can use the `curl` command-line tool to test the API endpoint. You will need a sample audio file (e.g., `sample.mp3`) in your current directory. The curl request will upload the audio file to the `/voice` endpoint and save the AI's spoken response back to your machine as `response.mp3`.

## 6. Example request
```bash
curl -X POST http://localhost:3000/voice \
  -F "audio=@sample.mp3" \
  --output response.mp3
```

*(Note: If you run this on command prompt or powershell on Windows, make sure you write it on one line if the `\` multi-line continuation is not well supported: `curl -X POST http://localhost:3000/voice -F "audio=@sample.mp3" --output response.mp3`)*
