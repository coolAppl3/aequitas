import { minuteMilliseconds } from '../../constants/globalConstants';
import { ACCOUNT_VERIFICATION_WINDOW } from '../../constants/accountConstants';

export type AccountVerificationEmailTemplate = {
  displayName: string;
  publicAccountId: string;
  verificationCode: string;
};

export default function accountVerificationEmailTemplate({
  displayName,
  publicAccountId,
  verificationCode,
}: AccountVerificationEmailTemplate): string {
  const origin: string =
    process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : 'https://aequitas.com';

  return `
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="UTF-8" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1.0"
        />
      </head>

      <body>
        <div
          style="
            background-color: #f3ebd0;
            color: #2f4a3a !important;
            padding: 20px;
            color: #cbcbcd;
            font-family: sans-serif;
            font-weight: 500;
          "
        >
          <p>Hey ${displayName},</p>
          <p>Welcome to Aequitas!</p>

          <p>
            To verify your account, please use the following verification code:
            <span style="font-weight: bold">${verificationCode}</span>. If you accidentally closed
            the page, click
            <a href="${origin}/verification/${publicAccountId}">here</a>
            to go back.
          </p>

          <p>
            Your account will be automatically deleted if it's not verified within ${Math.floor(
              ACCOUNT_VERIFICATION_WINDOW / minuteMilliseconds
            )} minutes of being created.
          </p>
          <p>If this request wasn't made by you, feel free to ignore it.</p>

          <p>Warmest regards,</p>
          <p>Aequitas</p>
        </div>
      </body>
    </html>
  `;
}
