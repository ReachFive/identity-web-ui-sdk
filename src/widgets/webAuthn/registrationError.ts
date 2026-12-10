import type { AppError } from '@/helpers/errors';

const PASSKEY_ALREADY_REGISTERED = 'webauthn.registration.alreadyRegistered';

/** A passkey the password manager already holds; the browser error is in `cause`. */
type PasskeyAlreadyRegisteredError = AppError & { cause: DOMException };

/**
 * The browser refuses to create a passkey when the chosen password manager already holds one of
 * the account's passkeys: the API lists them in `excludeCredentials`. The WebAuthn specification
 * gives this case the `InvalidStateError` name. The API is not reached.
 */
const isPasskeyAlreadyRegistered = (error: unknown): error is DOMException =>
    error instanceof DOMException && error.name === 'InvalidStateError';

/**
 * Turns that refusal into an API-shaped error, so a form shows its message and an integrator can
 * tell it apart by its `errorMessageKey`. The browser error stays in `cause`. Any other error is
 * returned as it is.
 */
export function passkeyRegistrationError(error: unknown): unknown {
    if (!isPasskeyAlreadyRegistered(error)) return error;
    const refusal: PasskeyAlreadyRegisteredError = {
        errorId: '',
        error: 'passkey_already_registered',
        errorDescription: error.message,
        errorUserMsg:
            'This password manager already holds a passkey for this account. Choose another device.',
        errorMessageKey: PASSKEY_ALREADY_REGISTERED,
        cause: error,
    };
    return refusal;
}
