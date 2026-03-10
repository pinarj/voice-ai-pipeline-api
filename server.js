const express = require('express');
const multer = require('multer');
const dotenv = require('dotenv');
const { OpenAI } = require('openai');
const fs = require('fs');

// Load environment variables from .env file
dotenv.config();

const app = express();
const port = process.env.PORT || 3000;

// Configure multer to save uploaded files to a temporary 'uploads' directory
const upload = multer({ dest: 'uploads/' });

// Initialize official OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post('/voice', upload.single('audio'), async (req, res) => {
  // Check if an audio file was uploaded
  if (!req.file) {
    return res.status(400).json({ error: 'No audio file provided. Please upload an audio file.' });
  }

  const originalExtension = req.file.originalname.split('.').pop();
  const filePath = `${req.file.path}.${originalExtension}`;
  fs.renameSync(req.file.path, filePath);

  try {
    // ---- Step 1 & 2: Speech-to-Text (Whisper) ----
    console.log('Transcribing audio...');
    const transcription = await openai.audio.transcriptions.create({
      file: fs.createReadStream(filePath),
      model: 'whisper-1',
    });
    
    const userText = transcription.text;
    console.log('User Transcription:', userText);

    // ---- Step 3: LLM Processing (GPT-4o-mini) ----
    console.log('Generating AI response...');
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content: 'Respond naturally and clearly in the same language as the user.',
        },
        { role: 'user', content: userText },
      ],
    });

    const aiResponse = completion.choices[0].message.content;
    console.log('AI Response:', aiResponse);

    // ---- Step 4: Text-to-Speech ----
    console.log('Converting text to speech...');
    // Note: The requested model 'gpt-4o-mini-tts' is used here as requested.
    // If you encounter a "model not found" error, consider changing this standard 'tts-1'.
    const mp3Response = await openai.audio.speech.create({
      model: 'gpt-4o-mini-tts',
      voice: 'alloy',
      input: aiResponse,
    });

    // Convert the audio response into a buffer
    const buffer = Buffer.from(await mp3Response.arrayBuffer());
    
    // Clean up the uploaded temp file as we are done with it
    fs.unlinkSync(filePath);

    // ---- Step 5: Response ----
    console.log('Sending audio response to client.');
    // Set headers and send MP3 buffer directly to client
    res.set({
      'Content-Type': 'audio/mpeg',
      'Content-Disposition': 'attachment; filename="response.mp3"',
    });
    
    return res.send(buffer);

  } catch (error) {
    console.error('Error processing voice pipeline:', error);
    
    // Clean up temporary file to avoid clutter if an error occurs
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    
    return res.status(500).json({ error: 'Internal server error processing the audio.', details: error.message });
  }
});

// Start the server
app.listen(port, () => {
  console.log(`Voice AI POC server listening at http://localhost:${port}`);
});
