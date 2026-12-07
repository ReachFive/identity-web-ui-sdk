import { MFA } from '@reachfive/identity-core';

import { mfaCredentialsOf, type MfaCredential } from '@/widgets/mfa/credentials';

import type { Config } from '@/types';

export type AddableFactor = 'passkey' | 'email' | 'sms';

export type MfaProfile = {
    email?: string;
    emailVerified?: boolean;
    phoneNumber?: string;
    phoneNumberVerified?: boolean;
};

export interface FactorChoices {
    /** The MFA credentials already set up. */
    enabled: MfaCredential[];
    passkeyCount: number;
    /** The factors the user can still add, in display order. */
    addable: AddableFactor[];
}

export type CredentialGroups = Pick<FactorChoices, 'enabled' | 'passkeyCount'>;

/** One row per MFA credential, email first; passkeys are only counted. */
export function groupCredentials(credentials: MFA.Credential[]): CredentialGroups {
    return {
        enabled: mfaCredentialsOf(credentials),
        passkeyCount: credentials.filter(MFA.isPasskeyCredential).length,
    };
}

export function factorChoices(
    config: Pick<Config, 'webAuthn' | 'mfaEmailEnabled' | 'mfaSmsEnabled' | 'mfaWebauthnEnabled'>,
    credentials: MFA.Credential[],
    profile: MfaProfile
): FactorChoices {
    const { enabled, passkeyCount } = groupCredentials(credentials);
    const has = (type: MfaCredential['type']) => enabled.some(c => c.type === type);

    const addable: AddableFactor[] = [];
    // a passkey also needs the WebAuthn feature of the account
    if (config.webAuthn && config.mfaWebauthnEnabled && passkeyCount === 0) addable.push('passkey');
    if (config.mfaEmailEnabled && !has('email') && profile.email) addable.push('email');
    if (config.mfaSmsEnabled && !has('sms')) addable.push('sms');

    return { enabled, passkeyCount, addable };
}

/**
 * Whether starting the enrollment sends no code: the API enables the factor at once when the
 * identifier is already verified on the profile.
 */
export function sendsNoCode(
    factor: 'email' | 'sms',
    profile: MfaProfile,
    phoneNumber?: string
): boolean {
    if (factor === 'email') return profile.emailVerified === true;
    return (
        phoneNumber !== undefined &&
        phoneNumber === profile.phoneNumber &&
        profile.phoneNumberVerified === true
    );
}
