import { minuteMilliseconds } from '../../constants/globalConstants';
import { ACCOUNT_RECOVERY_WINDOW } from '../../constants/accountConstants';

export type AccountRecoveryEmailTemplate = {
  displayName: string;
  publicAccountId: string;
  recoveryCode: string;
};

export default function accountRecoveryEmailTemplate({
  displayName,
  publicAccountId,
  recoveryCode,
}: AccountRecoveryEmailTemplate): string {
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
          <p>We've received your account recovery request.</p>

          <p>
            To recover your account, please use the following recovery code:
            <span style="font-weight: bold">${recoveryCode}</span>. If you've accidentally closed
            the page, click
            <a href="${origin}/recovery/${publicAccountId}">here</a>
            to go back.
          </p>

          <p>
            This code will expire in ${Math.floor(ACCOUNT_RECOVERY_WINDOW / minuteMilliseconds)}
            minutes.
          </p>
          <p>
            If this request wasn't made by you, make sure your inbox is secure then feel free to
            ignore it.
          </p>

          <p>Warmest regards,</p>
          <p>Aequitas</p>
        </div>
      </body>
    </html>
  `;
}
