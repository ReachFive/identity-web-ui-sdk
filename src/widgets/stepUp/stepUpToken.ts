import { useCallback, useRef } from 'react';

import { useConfig } from '@/contexts/config';
import { isAppError } from '@/helpers/errors';

/** The default of `step-up-token.max_trials`, when the remote settings do not tell. */
export const DEFAULT_STEP_UP_TOKEN_MAX_USES = 3;

/** Returns the token for the next use. */
export type TakeStepUpToken = () => Promise<string>;

/**
 * Hands out the step-up token, one use at a time. The API accepts a token a limited number of
 * times: once it is used up, a new one is requested with `renew`, when given. Without `renew`, the
 * same token is handed out and the API refuses it.
 */
export function useStepUpToken(token: string, renew?: () => Promise<string>): TakeStepUpToken {
    const { stepUpTokenMaxUses } = useConfig();
    const maxUses = stepUpTokenMaxUses ?? DEFAULT_STEP_UP_TOKEN_MAX_USES;
    const current = useRef({ token, uses: 0 });
    // the latest `renew`, so the returned function stays the same across renders
    const renewRef = useRef(renew);
    renewRef.current = renew;

    return useCallback(async () => {
        const renewToken = renewRef.current;
        if (renewToken && current.current.uses >= maxUses) {
            current.current = { token: await renewToken(), uses: 0 };
        }
        current.current = { ...current.current, uses: current.current.uses + 1 };
        return current.current.token;
    }, [maxUses]);
}

const REFUSED_TOKEN_KEYS = new Set([
    'error.authn.mfa.stepup.invalidToken',
    'error.authn.mfa.stepup.expiredToken',
]);

/**
 * The API refuses the step-up token: it was used the number of times allowed, has expired, or
 * cannot be read. Only a new token lets the user go on.
 */
export const isStepUpTokenRefused = (error: unknown): boolean =>
    isAppError(error) &&
    error.errorMessageKey !== undefined &&
    REFUSED_TOKEN_KEYS.has(error.errorMessageKey);
