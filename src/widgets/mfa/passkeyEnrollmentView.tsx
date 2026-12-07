import React from 'react';

import { Form } from '@/components/form/form';
import { ViewHeader } from '@/components/widget/viewHeader';
import { useI18n } from '@/contexts/i18n';
import { useInvalidateMfaCredentials } from '@/widgets/mfa/queries';
import { useAddWebAuthnDevice } from '@/widgets/webAuthn/queries';

import type { EnrollmentViewProps } from '@/widgets/mfa/mfaWidget';

type PasskeyEnrollmentViewProps = Pick<
    EnrollmentViewProps,
    'accessToken' | 'onSuccess' | 'onError' | 'onBack' | 'onEnrolled'
>;

interface PasskeyFormData {
    friendlyName?: string;
}

/** The name Core gives a passkey registered without one, or with an empty one. */
const defaultPasskeyName = (friendlyName?: string): string =>
    friendlyName === undefined || friendlyName === '' ? window.navigator.platform : friendlyName;

/**
 * Passkey enrollment screen. The device name is optional, as in showWebAuthnDevices. If the
 * browser refuses to create the passkey, the form shows the error and the screen stays open.
 */
export function PasskeyEnrollmentView({
    accessToken,
    onSuccess,
    onError,
    onBack,
    onEnrolled,
}: PasskeyEnrollmentViewProps) {
    const i18n = useI18n();
    const invalidateCredentials = useInvalidateMfaCredentials(onError);
    const addition = useAddWebAuthnDevice({ accessToken, onSuccess, onError });

    const enroll = async ({ friendlyName }: PasskeyFormData) => {
        await addition.mutateAsync(friendlyName ?? '');
        await invalidateCredentials();
        onEnrolled({ factor: 'passkey', friendlyName: defaultPasskeyName(friendlyName) }, 'done');
    };

    return (
        <div className="space-y-4">
            <ViewHeader
                title={i18n('mfa.passkey')}
                backLabel={i18n('mfaList.back')}
                onBack={onBack}
            />
            <Form
                fields={[{ key: 'friendly_name', label: 'mfa.passkey.deviceName' }]}
                submitLabel="mfa.passkey.create"
                showLabels
                handler={enroll}
                onError={onError}
            />
        </div>
    );
}
