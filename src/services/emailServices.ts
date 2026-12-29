import { SMTPError } from 'nodemailer/lib/smtp-connection';
import { logUnexpectedError } from '../logs/errorLogger';
import accountRecoveryEmailTemplate, {
  AccountRecoveryEmailTemplate,
} from '../util/email/emailTemplates/accountRecoveryTemplate';
import accountVerificationEmailTemplate, {
  AccountVerificationEmailTemplate,
} from '../util/email/emailTemplates/accountVerificationTemplate';
import { emailTransporter } from '../util/email/emailTransporter';
import { NodemailerError } from 'nodemailer';

type SendEmailServiceType = {
  to: string;
  subject: string;
  html: string;
};

type SendEmailServiceData = {
  emailSent: boolean;
  quotaReached: boolean;
};

async function sendEmailService({
  to,
  subject,
  html,
}: SendEmailServiceType): Promise<SendEmailServiceData> {
  try {
    const { accepted } = await emailTransporter.sendMail({
      from: `Aequitas <${process.env.TRANSPORTER_EMAIL}>`,
      to,
      subject,
      html,
    });

    const emailSent: boolean = accepted.length > 0;

    if (!emailSent) {
      await logUnexpectedError({
        err: null,
        serviceName: sendEmailService.name,
        description: 'Failed to send email.',
      });

      return {
        emailSent: false,
        quotaReached: false,
      };
    }

    return {
      emailSent,
      quotaReached: false,
    };
  } catch (err: unknown) {
    console.log(err as NodemailerError);

    if (!isNodeMailerError(err)) {
      return {
        emailSent: false,
        quotaReached: false,
      };
    }

    if (err.response === 'Sending rate or daily sending limit exceeded. Retry later.') {
      await logUnexpectedError({
        err,
        serviceName: sendEmailService.name,
        description: 'Email quota reached.',
      });

      return {
        emailSent: false,
        quotaReached: true,
      };
    }

    await logUnexpectedError({
      err,
      serviceName: sendEmailService.name,
      description: 'Failed to send email.',
    });

    return {
      emailSent: false,
      quotaReached: false,
    };
  }
}

function isNodeMailerError(err: unknown): err is NodemailerError {
  if (typeof err !== 'object' || err === null) {
    return false;
  }

  if (!('response' in err) || !('responseCode' in err)) {
    return false;
  }

  return true;
}

export async function sendAccountVerificationEmailService(
  payload: { to: string } & AccountVerificationEmailTemplate
): Promise<SendEmailServiceData> {
  const { to, ...rest } = payload;

  return await sendEmailService({
    to,
    subject: 'Aequitas - Account Verification',
    html: accountVerificationEmailTemplate({ ...rest }),
  });
}

export async function sendAccountRecoveryEmailService(
  payload: { to: string } & AccountRecoveryEmailTemplate
): Promise<SendEmailServiceData> {
  const { to, ...rest } = payload;

  return await sendEmailService({
    to,
    subject: 'Aequitas - Account Recovery',
    html: accountRecoveryEmailTemplate({ ...rest }),
  });
}
