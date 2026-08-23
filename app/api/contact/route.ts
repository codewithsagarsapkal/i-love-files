import { NextResponse } from 'next/server';
import { Resend } from 'resend';

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;

    if (!apiKey) {
      console.error('RESEND_API_KEY is not defined in environment variables.');
      return NextResponse.json(
        { error: 'Server email service configuration missing.' },
        { status: 500 }
      );
    }

    const resend = new Resend(apiKey);
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'All required fields must be filled.' }, { status: 400 });
    }

    // 1. Send email to support team
    await resend.emails.send({
      from: 'I Love Files Contact <support@ilovefiles.in>',
      to: 'support@ilovefiles.in',
      replyTo: email,
      subject: `[Contact Form] ${subject || 'New Inquiry'} from ${name}`,
      html: `
        <h3>New Contact Form Submission</h3>
        <p><strong>Name:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Subject:</strong> ${subject || 'N/A'}</p>
        <p><strong>Message:</strong></p>
        <p style="background: #f4f4f4; padding: 10px; border-radius: 5px;">${message.replace(/\n/g, '<br>')}</p>
      `,
    });

    // 2. Send Auto-Response email to user
    await resend.emails.send({
      from: 'I Love Files <support@ilovefiles.in>',
      to: email,
      subject: 'Thank you for contacting I Love Files!',
      html: `
        <div style="font-family: sans-serif; padding: 20px; color: #333;">
          <h2>Hi ${name},</h2>
          <p>Thank you for reaching out to <strong>I Love Files</strong>.</p>
          <p>We have received your message regarding "<strong>${subject || 'your inquiry'}</strong>". Our support team will review it and reply back within 24 hours.</p>
          <br>
          <p>Best regards,</p>
          <p><strong>I Love Files Team</strong></p>
        </div>
      `,
    });

    return NextResponse.json({ success: true, message: 'Emails sent successfully!' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}