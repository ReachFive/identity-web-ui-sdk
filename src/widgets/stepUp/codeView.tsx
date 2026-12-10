import React, { useMemo, useState } from 'react';

import type { AuthOptions, PasswordlessResponse } from '@reachfive/identity-core';

import { Form } from '@/components/form/form';
import { Intro } from '@/components/miscComponent';
import { ViewHeader } from '@/components/widget/viewHeader';
import { useConfig } from '@/contexts/config';
import { useI18n } from '@/contexts/i18n';
import { useReachfive } from '@/contexts/reachfive';
import { useTrustDeviceField } from '@/widgets/mfa/trustDeviceField';
import { completeStepUp } from '@/widgets/stepUp/redirect';
import { DEFAULT_STEP_UP_TOKEN_MAX_USES, type TakeStepUpToken } from '@/widgets/stepUp/stepUpToken';

import type { OnError, OnSuccess } from '@/types';
import type { CodeFactor } from '@/widgets/stepUp/factors';

export interface StepUpCodeViewProps {
    /** Hands out the step-up token a new code is sent with. */
    takeToken: TakeStepUpToken;
    authType: CodeFactor;
    /** The challenge of the code first sent. */
    challengeId: string;
    auth?: AuthOptions;
    allowTrustDevice?: boolean;
    /** Whether the trust box starts ticked, from a choice made on a previous screen. */
    defaultTrustDevice?: boolean;
    onBack?: () => void;
    onSuccess: OnSuccess;
    onError: OnError;
}

interface CodeFormData {
    verificationCode: string;
    trustDevice?: boolean;
}

/** The challenge of a code sent for a step-up. Throws when the response has none. */
export function challengeOf(response: PasswordlessResponse): string {
    if (!response.challengeId) throw new Error('The step-up code was sent without a challenge');
    return response.challengeId;
}

/** Code entry screen of a step-up. */
export function StepUpCodeView({
    takeToken,
    authType,
    challengeId: firstChallengeId,
    auth,
    allowTrustDevice,
    defaultTrustDevice = false,
    onBack,
    onSuccess,
    onError,
}: StepUpCodeViewProps) {
    const client = useReachfive();
    const { rbaEnabled, stepUpTokenMaxUses } = useConfig();
    const i18n = useI18n();
    // every code sent opens a new challenge
    const [challengeId, setChallengeId] = useState(firstChallengeId);
    const showTrustDevice = allowTrustDevice === true && rbaEnabled === true;
    const trustDeviceField = useTrustDeviceField(defaultTrustDevice);

    const fields = useMemo(() => {
        // each code sent uses the step-up token once
        const resend = async () => {
            try {
                const stepUp = await takeToken();
                const response = await client.startPasswordless({ authType, stepUp });
                setChallengeId(challengeOf(response));
            } catch (error) {
                onError(error);
                throw error;
            }
        };
        return [
            {
                key: 'verification_code',
                maxSends: stepUpTokenMaxUses ?? DEFAULT_STEP_UP_TOKEN_MAX_USES,
                onResend: resend,
                // no auto-submit with the checkbox: the user must be able to tick it first
                autoSubmit: !showTrustDevice,
            },
            ...(showTrustDevice ? [trustDeviceField] : []),
        ];
    }, [
        client,
        authType,
        takeToken,
        stepUpTokenMaxUses,
        showTrustDevice,
        trustDeviceField,
        onError,
    ]);

    const verify = async ({ verificationCode, trustDevice }: CodeFormData) => {
        const authResult = await client.verifyMfaPasswordless({
            challengeId,
            verificationCode,
            trustDevice,
        });
        onSuccess({ name: 'login_2nd_step', authType, authResult });
        if (trustDevice) onSuccess({ name: 'mfa_trusted_device_added' });
        completeStepUp(auth, authResult);
    };

    return (
        <div className="space-y-4">
            {onBack ? (
                <ViewHeader
                    title={i18n('mfa.code.title')}
                    backLabel={i18n('mfaList.back')}
                    onBack={onBack}
                />
            ) : (
                <ViewHeader title={i18n('mfa.code.title')} />
            )}
            <Intro>{i18n(`passwordless.${authType}.verification.intro`)}</Intro>
            <Form fields={fields} submitLabel="mfa.verify" handler={verify} onError={onError} />
        </div>
    );
}
