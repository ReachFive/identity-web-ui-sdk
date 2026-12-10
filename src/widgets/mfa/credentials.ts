import { Mail, Smartphone, type LucideIcon } from 'lucide-react';

import { MFA } from '@reachfive/identity-core';

/** An email or phone number credential. Passkeys are managed in their own view. */
export type MfaCredential = MFA.EmailCredential | MFA.PhoneCredential;

/**
 * Keeps only the types this SDK can show and remove. The API may return a type that Core does not
 * declare yet (TOTP, …): it is skipped.
 */
export const isMfaCredential = (credential: MFA.Credential): credential is MfaCredential =>
    MFA.isEmailCredential(credential) || MFA.isPhoneCredential(credential);

/** Display order of the factor types: the email first, as in the mockups. */
const TYPE_ORDER: Record<MfaCredential['type'], number> = { email: 0, sms: 1 };

/** The email and phone number credentials, email first. The API order is kept within a type. */
export const mfaCredentialsOf = (credentials: MFA.Credential[]): MfaCredential[] =>
    credentials
        .filter(isMfaCredential)
        .map((credential, index) => ({ credential, index }))
        .sort(
            (a, b) =>
                TYPE_ORDER[a.credential.type] - TYPE_ORDER[b.credential.type] || a.index - b.index
        )
        .map(({ credential }) => credential);

export const credentialKey = (credential: MfaCredential) =>
    `${credential.type}-${credential.friendlyName}`;

interface CredentialDetails {
    identifier: string;
    /** i18n key of the factor type, the row title. */
    labelKey: string;
    /** i18n key of the trash button label. */
    removeLabelKey: string;
    Icon: LucideIcon;
}

export const credentialDetails = (credential: MfaCredential): CredentialDetails => {
    switch (credential.type) {
        case 'email':
            return {
                identifier: credential.email,
                labelKey: 'mfaList.email',
                removeLabelKey: 'mfa.remove.email',
                Icon: Mail,
            };
        case 'sms':
            return {
                identifier: credential.phoneNumber,
                labelKey: 'mfaList.phoneNumber',
                removeLabelKey: 'mfa.remove.phoneNumber',
                Icon: Smartphone,
            };
    }
};
