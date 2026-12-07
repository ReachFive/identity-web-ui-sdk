import React from 'react';

import { Form } from '@/components/form/form';
import { ViewHeader } from '@/components/widget/viewHeader';
import { useI18n } from '@/contexts/i18n';
import { useReachfive } from '@/contexts/reachfive';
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

/**
 * The first name not given to another passkey: the platform name, as Core uses, then
 * "MacIntel (2)", "MacIntel (3)"… The API refuses a name already taken, before the browser prompt.
 */
const freePasskeyName = (base: string, taken: readonly string[]): string => {
    const names = new Set(taken);
    let name = base;
    for (let n = 2; names.has(name); n++) name = `${base} (${n})`;
    return name;
};

/**
 * Passkey enrollment screen. The device name is optional: left empty, the passkey is named after
 * the platform, numbered if another passkey already has that name. If the browser refuses to
 * create the passkey, the form shows the error and the screen stays open.
 */
export function PasskeyEnrollmentView({
    accessToken,
    onSuccess,
    onError,
    onBack,
    onEnrolled,
}: PasskeyEnrollmentViewProps) {
    const i18n = useI18n();
    const client = useReachfive();
    const invalidateCredentials = useInvalidateMfaCredentials(onError);
    const addition = useAddWebAuthnDevice({ accessToken, onSuccess, onError });

    // read on submit, so a passkey added elsewhere since the screen opened is counted
    const nameOf = async (typed?: string): Promise<string> => {
        if (typed !== undefined && typed !== '') return typed;
        const devices = await client.listWebAuthnDevices(accessToken);
        return freePasskeyName(
            window.navigator.platform,
            devices.map(device => device.friendlyName)
        );
    };

    const enroll = async ({ friendlyName }: PasskeyFormData) => {
        const name = await nameOf(friendlyName);
        await addition.mutateAsync(name);
        await invalidateCredentials();
        onEnrolled({ factor: 'passkey', friendlyName: name }, 'done');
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
