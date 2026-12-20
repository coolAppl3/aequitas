# Changelog

## [0.0.4] (2025-12-21)

### Features

- Added the following components:
  - `Head`.
  - `InstructionCard`.
  - `NotFound`.
  - `NavbarLinks`.
  - `BottomNavbar`.
  - `Calendar`.
  - `DefaultFormGroup`.
  - `PasswordFormGroup`.
  - `CheckboxFormGroup`.
- Added the following page components:
  - `SignUp`.
  - `ContinueAccountVerification`.
  - `AccountVerification`.
- Added `signUpFormValidationReducer`.
- Added `useHandleApiError` custom hook.
- Added `CalendarContext`, `CalendarProvider`, and `useCalendar` custom hook.
- Added the following services:
  - `signUpService()`.
  - `continueAccountVerificationService()`.
  - `confirmAccountVerificationService()`.
  - `resendAccountVerificationEmailService()`.
- Added an optional `maxLength` prop to `DefaultFormGroup`.
- Added the following utility functions:
  - `containsInvalidWhitespace()`.
  - `validateEmail()`.
  - `validateNewPassword()`.
  - `validatePassword()`.
  - `validateUsername()`.
  - `validateDisplayName()`.
  - `validateDateOfBirthTimestamp()`.
  - `getDateString()`.
  - `getApiErrorData()`.
  - `isValidUuid()`.
  - `isValidHexCode()`.
  - `validateCode()`.
- Added `globalConstants` with the following constants:
  - `minuteMilliseconds`.
  - `hourMilliseconds`.
  - `dayMilliseconds`.
- Added the following SVG icons:
  - `MultipleCardsIcon`.
  - `HomeIcon`.
  - `SignInIcon`.
  - `ChevronIcon`.
  - `EyeIcon`.
  - `EyeShutIcon`.
  - `CheckIcon`.
- Added `basic-before-definitions` and `basic-after-definitions` class definitions to simplify usage throughout the app and reduce boilerplate.
- Added `shake`, `pop-in`, `pop-ou` animations.


### Changes

- Reworked verification process to use a verification code instead of a verification token, reworking the endpoint, email template, and relevant services, helpers, and utilities.
- Reworked look of `InstructionCard` to better fit the app's theme.
- Redesigned `TopNavbar`and removed its components.
- Redesigned `ToastMessage`:
  - Now is liquid-glass themed.
  - Doesn't have different text color depending on the type.
  - Appears at the bottom on smaller screens.
  - Lasts three seconds instead of just two.


### Bug Fixes

- Fixed `409` being used instead of `404` in `findAccountVerificationRequestService()`.
- Fixed incorrect error reason in `findAccountVerificationRequestService()`.


### Code Refactoring

- Added periods at the end of all toast messages.
- Moved `isValidUuid()` and `isValidHexCode()` to `globalValidation`.
- Simplified if-condition in `findAccountVerificationRequestService()`.


## [0.0.3] (2025-12-13)

### Features

- Added `authRouter` with the following endpoints:
  - GET `auth/session`.
  - DELETE `auth/session`.
- Added `auth/session` to `manualAuthenticationEndpoints` in `authenticator`.
- Added `axiosInstance`.
- Added the following services on both the back and front ends:
  - `validateAuthSessionService()`.
  - `signOutService()`.
- Added the following helpers:
  - `getCollectionDetailsForNewBillHelper()`.
  - `destroyAuthSessionHelper()`.
  - `extendAuthSessionHelper()`.
- Added error logging to `sendEmailService()`.
- Added `initCronJobs()` and the following cron jobs:
  - `deleteUnverifiedAccountsCronJob()`.
  - `deleteStaleAccountVerificationRequestsCronJob()`.
- Added `HistoryContext`, `HistoryProvider`, and `useHistory` custom hook.
- Added `AuthProvider`, `AuthContext`, and `useAuth` custom hook.
- Added `ToastMessageContext`, `ToastMessageProvider`, and `useToastMessage` custom hook.
- Added `SignOutContext`, `SignOutProvider`, and `useSignOut` custom hook.
- Added `ConfirmModalContext`, `ConfirmModalProvider`, and `useConfirmModal` custom hook.
- Added `InfoModalContext`, `InfoModalProvider`, and `useInfoModal` custom hook.
- Added `Home` page component.
- Added stub for `LoadingSkeleton` component.
- Added the following components:
  - `Router`.
  - `ToastMessage`.
  - `Container`.
  - `Button`.
  - `ConfirmModal`.
  - `InfoModal`.
  - `TopNavbarAccountMenu`.
  - `TopNavbarButtons`.
  - `TopNavbar`.
- Added the following SVG icons:
  - `MenuIcon`.
  - `CrossIcon`.
  - `PersonIcon`.
  - `SignOutIcon`.


### Changes

- Changed color pallette and approach to color balance and overall theme.
- Renamed `Providers` to `CommonProviders`.
- Updated logo, favicons, and web manifest to match new theme.
- Changed `danger` color and removed `danger-popup` color.
- Changed default `font-weight` to 500 and removed `text-secondary` from *.

  
### Improvements

- Improved consistency for how errors are logged in relation to the logic behind services and helpers.
- Improved `slide-up` animation.


### Code Refactoring

- Renamed `SendEmailService` type to `SendEmailServiceType`.


## [0.0.2] (2025-12-10)

### Features

- Added the following tables:
  - `currencies`.
  - `collections`.
  - `bills`.
  - `bill_tags`.
- Added the following routers:
  - `collectionsRouter`.
  - `billsRouter`.
- Added the following endpoints:
  - POST `collections`.
  - PATCH `collections/title`.
  - PATCH `collections/currency`.
  - POST `bills`.
  - PATCH `bills`.
  - DELETE `bills`.
  - DELETE `bills/all/:collectionId`.
- Added the following services:
  - `createCollectionService()`.
  - `updateCollectionTitleService()`.
  - `updateCollectionCurrencyCodeService()`.
  - `createBillService()`.
  - `updateBillService()`.
  - `deleteBillService()`.
  - `deleteAllBillsService()`.
- Added the following helpers:
  - `verifyParticipantUuidHelper()`.
  - `insertBillTagsHelper()`.
  - `setCollectionUpdatedOnTimestampHelper()`.
  - `handleBillTagsReconciliationHelper()`.
- Added the following constants:
  - `MAX_COLLECTIONS_COUNT`.
  - `BILL_TAGS_COUNT_LIMIT`.
  - `MAX_BILL_AMOUNT`.
  - `MAX_BILLS_COUNT`.
- Added the following utility functions:
  - `isValidCurrencyCode()`.
  - `isValidCollectionTitle()`.
  - `isValidParticipantDetails()`.
  - `sanitizeBillTags() and isValidBillTagName()`.
  - `isValidBillTitle()`.
- Added `currencies.csv` file and inserted the currencies within into the currencies table.
- Added `authenticator`to handle authentication for all applicable endpoints.
- Added `handleAuthenticatorFailure()`.


### Changes

- Updated the CORS policy for local development purposes.


### Bug Fixes

- Fixed minor inconsistencies with `isValidUuid()` and `isValidHexCode()`.


### Code Refactoring

- ADded line breaks between table column definitions and constraints for better readability in `initDb()`.
- Refactored `incrementFailedSignInAttemptsHelper()` for consistency.


## [0.0.1] (2025-11-26)

### Features

- Set up initial application structure.
- Added `dbPool`.
- Added `initDb()`.
- Added `emailTransporter`.
- Added `accountVerificationEmailTemplate()`.
- Added the following tables:
  - `accounts`.
  - `account_verification`.
  - `account_recovery`.
  - `email_update`.
  - `account_deletion`.
  - `auth_sessions`.
  - `unexpected_errors`.
- Added `accountsRouter` and the following endpoints:
  - POST `accounts/signUp`.
  - POST `accounts/verification/continue`.
  - PATCH `accounts/verification/resendEmail`.
  - PATCH `accounts/verification/confirm`.
  - POST `accounts/signIn`.
- Added the following services:
  - `createAccountService()`.
  - `checkEmailOrUsernameTakenService()`.
  - `createAccountVerificationRequestService()`.
  - `sendEmailService()`.
  - `sendAccountVerificationEmailService()`.
  - `continueAccountVerificationRequestService()`.
  - `findAccountVerificationRequestService()`.
  - `signInService()`.
- Added the following helpers:
  - `deleteAccountHelper()`.
  - `incrementAccountRequestEmailsSentHelper()`.
  - `verifyAccountHelper()`.
  - `incrementFailedAccountRequestAttemptsHelper()`.
  - `createAuthSessionHelper()`.
  - `purgeAuthSessionsHelper()`.
  - `incrementFailedSignInAttemptsHelper()`.
  - `handleIncorrectPasswordHelper()`.
- Added the following constants files:
  - `globalConstants`.
  - `accountConstants`.
  - `authConstants`.
- Added the following utility functions:
  - `isSqlError()`.
  - `logUnexpectedError()`.
  - `getErrorData()`.
  - `generateCryptoUuid()`.
  - `generateHexCode()`.
  - `isValidUuid()`.
  - `isValidHexCode()`.
  - `setResponseCookie()`.
  - `getRequestCookie()`.
  - `removeRequestCookie()`.
  - `undefinedValuesDetected()`.
  - `containsInvalidWhitespace()`.
  - `isValidDateOfBirthTimestamp()`.
  - `isValidEmail()`.
  - `isValidNewPassword()`.
  - `isValidPassword()`.
  - `isValidUsername()`.
  - `isValidDisplayName()`.