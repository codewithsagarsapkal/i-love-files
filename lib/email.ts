import { Resend } from 'resend';

// Hardcoded fallback key hata di gayi hai
const resend = new Resend(process.env.RESEND_API_KEY);
const FROM_EMAIL = 'I Love Files <support@ilovefiles.in>';
const ADMIN_EMAIL = 'support@ilovefiles.in';

/**
 * 1. Welcome Email Notification
 */
export async function sendWelcomeEmail(userEmail: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: userEmail,
      subject: 'Welcome to I Love Files! 🚀',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #f59e0b; margin-bottom: 8px;">Welcome to I Love Files!</h2>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">
            Hi there,<br/><br/>
            Thank you for signing up for <strong>I Love Files</strong>. You now have access to our suite of PDF & Media tools.
          </p>
          <div style="background-color: #f8fafc; padding: 15px; border-radius: 8px; margin: 20px 0;">
            <p style="margin: 0; color: #334155; font-size: 13px;">
              ⚡ <strong>Daily Limit:</strong> You have 20 free operations every day.
            </p>
          </div>
          <p style="color: #475569; font-size: 14px;">
            Need higher limits or premium features? You can upgrade to our <strong>Pro Plan</strong> anytime from your dashboard.
          </p>
          <div style="margin-top: 30px; text-align: center;">
            <a href="https://ilovefiles.in/dashboard" style="background-color: #f59e0b; color: #0f172a; font-weight: bold; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Go to Dashboard</a>
          </div>
          <hr style="margin-top: 40px; border: none; border-top: 1px solid #e2e8f0;" />
          <p style="color: #94a3b8; font-size: 11px; text-align: center;">© I Love Files. All rights reserved.</p>
        </div>
      `,
    });

    if (error) {
      console.error('[Resend Error - Welcome Email]:', error);
    } else {
      console.log('Welcome email sent successfully:', data?.id);
    }
  } catch (err) {
    console.error('Unexpected error in sendWelcomeEmail:', err);
  }
}

/**
 * 2. Subscription Purchase Confirmation Email (Sent to User)
 */
export async function sendPlanPurchaseEmail(userEmail: string, planName: string, amount: number, expiryDate: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: userEmail,
      subject: `🎉 Pro Plan Activated - I Love Files`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #16a34a; margin-bottom: 8px;">Payment Successful! 🎉</h2>
          <p style="color: #475569; font-size: 14px;">
            Thank you for upgrading to <strong>I Love Files Pro</strong>! Your plan has been successfully activated.
          </p>
          <table style="width: 100%; border-collapse: collapse; margin: 20px 0; font-size: 14px;">
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 10px 0; color: #64748b;">Plan:</td>
              <td style="padding: 10px 0; font-weight: bold; text-align: right; color: #0f172a; text-transform: capitalize;">${planName}</td>
            </tr>
            <tr style="border-bottom: 1px solid #e2e8f0;">
              <td style="padding: 10px 0; color: #64748b;">Amount Paid:</td>
              <td style="padding: 10px 0; font-weight: bold; text-align: right; color: #0f172a;">₹${amount} INR</td>
            </tr>
            <tr>
              <td style="padding: 10px 0; color: #64748b;">Valid Until:</td>
              <td style="padding: 10px 0; font-weight: bold; text-align: right; color: #16a34a;">${expiryDate}</td>
            </tr>
          </table>
          <p style="color: #475569; font-size: 14px;">
            Enjoy unlimited access, faster processing, and high-priority file tools!
          </p>
          <div style="margin-top: 30px; text-align: center;">
            <a href="https://ilovefiles.in/dashboard" style="background-color: #16a34a; color: #ffffff; font-weight: bold; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">View Invoice & Dashboard</a>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('[Resend Error - Purchase Email]:', error);
    } else {
      console.log('Purchase email sent successfully:', data?.id);
    }
  } catch (err) {
    console.error('Unexpected error in sendPlanPurchaseEmail:', err);
  }
}

/**
 * 3. New Payment Notification Email (Sent to Admin at support@ilovefiles.in)
 */
export async function sendAdminPaymentNotification({
  userEmail,
  planName,
  amount,
  paymentId,
}: {
  userEmail: string;
  planName: string;
  amount: number | string;
  paymentId: string;
}) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: ADMIN_EMAIL,
      subject: `🚨 New Payment Received: ${planName} (₹${amount})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px; background-color: #ffffff;">
          <h2 style="color: #4f46e5; margin-top: 0;">🎉 New Purchase Alert!</h2>
          <p style="color: #374151; font-size: 14px;">A user has successfully upgraded their plan on I Love Files.</p>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          
          <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">User Email:</td>
              <td style="padding: 8px 0; color: #111827;">${userEmail}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Plan Name:</td>
              <td style="padding: 8px 0; color: #111827; text-transform: capitalize;">${planName}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Amount Paid:</td>
              <td style="padding: 8px 0; color: #059669; font-weight: bold;">₹${amount}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; font-weight: bold; color: #4b5563;">Payment ID:</td>
              <td style="padding: 8px 0; color: #6b7280; font-family: monospace;">${paymentId}</td>
            </tr>
          </table>
          
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;" />
          <p style="font-size: 11px; color: #94a3b8; text-align: center; margin: 0;">I Love Files Automatic Payment Notification System</p>
        </div>
      `,
    });

    if (error) {
      console.error('[Resend Error - Admin Payment Notification]:', error);
    } else {
      console.log('Admin payment alert sent successfully:', data?.id);
    }
  } catch (err) {
    console.error('Unexpected error in sendAdminPaymentNotification:', err);
  }
}

/**
 * 4. Plan Expiry Warning Email (2 Days Before)
 */
export async function sendPlanExpiryWarningEmail(userEmail: string, expiryDate: string) {
  try {
    const { data, error } = await resend.emails.send({
      from: FROM_EMAIL,
      to: userEmail,
      subject: '⚠️ Your Pro Plan Expires in 2 Days - I Love Files',
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #dc2626; margin-bottom: 8px;">Your Pro Plan is Expiring Soon</h2>
          <p style="color: #475569; font-size: 14px; line-height: 1.6;">
            Hi there,<br/><br/>
            This is a friendly reminder that your <strong>I Love Files Pro Plan</strong> will expire on <strong>${expiryDate}</strong> (in 2 days).
          </p>
          <p style="color: #475569; font-size: 14px;">
            Renew your plan now to maintain uninterrupted access to unlimited conversions and premium tools.
          </p>
          <div style="margin-top: 30px; text-align: center;">
            <a href="https://ilovefiles.in/pricing" style="background-color: #f59e0b; color: #0f172a; font-weight: bold; padding: 12px 24px; text-decoration: none; border-radius: 8px; display: inline-block;">Renew Pro Plan</a>
          </div>
        </div>
      `,
    });

    if (error) {
      console.error('[Resend Error - Expiry Email]:', error);
    } else {
      console.log('Expiry email sent successfully:', data?.id);
    }
  } catch (err) {
    console.error('Unexpected error in sendPlanExpiryWarningEmail:', err);
  }
}