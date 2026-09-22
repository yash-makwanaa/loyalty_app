import { logger } from '@cashoco/shared';
import axios from 'axios';
import { S3ClientSingleton } from '../utils/s3-client';
import { Upload } from '@aws-sdk/lib-storage';
import { Readable } from 'node:stream';
import { audioHandlerInstructions } from '../tasks/system-prompt';

export class AudioHandler {
  async generateAudioTranscript(script: string) {
    try {
      const response = await axios.post(
        'https://api.openai.com/v1/audio/speech',
        {
          model: 'gpt-4o-mini-tts',
          input: script,
          voice: 'sage',
          instructions: audioHandlerInstructions,
          response_format: 'mp3',
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.OPENAI_API_KEY}`,
            'Content-Type': 'application/json',
          },
          responseType: 'arraybuffer',
        },
      );

      return Buffer.from(response.data);
    } catch (error: any) {
      const errorMessage = error.message || String(error);
      logger.error(`Error while generating audio transcript ${errorMessage}`);
      throw new Error(`Error while generating audio transcript: ${errorMessage}`);
    }
  }
  async uploadToS3(id: string, audioBuffer: Buffer) {
    const filename = `${id}.mp3`;
    const s3Client = new S3ClientSingleton();
    const upload = new Upload({
      client: s3Client,
      params: {
        Bucket: process.env.AWS_INSIGHTS_BUCKET,
        Key: filename,
        Body: Readable.from(audioBuffer),
        ContentType: 'audio/mpeg',
      },
    });
    await upload.done();
    return filename;
  }
}
