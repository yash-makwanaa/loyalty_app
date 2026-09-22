import twilio from 'twilio';

export async function createTwilioCall(phoneNumber: string, title: string, message: string) {
  const client = twilio(process.env.TWILIO_ACCOUNT_SID!, process.env.TWILIO_AUTH_TOKEN!);

  const voiceResponse = new twilio.twiml.VoiceResponse();

  voiceResponse.say(
    {
      voice: 'Polly.Olivia-Neural',
    },
    `Hello! This is daxi your personal assistant. This is to remind you for ${title}. ${message}`,
  );
  voiceResponse.hangup();
  await client.calls.create({
    from: process.env.TWILIO_PHONE_NUMBER!,
    to: phoneNumber,
    twiml: voiceResponse.toString(),
  });
}
