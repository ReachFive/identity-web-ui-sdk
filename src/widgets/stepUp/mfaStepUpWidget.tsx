import React, { useEffect, useRef } from 'react';

import { useSuspenseQuery } from '@tanstack/react-query';

import type { AuthOptions, Client } from '@reachfive/identity-core';

import { createQueryWidget } from '@/components/widget/queryWidget';
import { useReachfive } from '@/contexts/reachfive';
import { isAppError } from '@/helpers/errors';
import { logWarn } from '@/helpers/logger';
import { noop } from '@/helpers/utils';
import { StepUpNoFactorView } from '@/widgets/stepUp/noFactorView';
import { StepUpFlow } from '@/widgets/stepUp/stepUpFlow';

import type { OnError, OnSuccess } from '@/types';

export type MfaStepUpWidgetProps = {
    /**
     * **Not recommended**
     *
     * The authorization credential JSON Web Token (JWT) used to access the ReachFive API, less than five minutes old.
     *
     * If empty, using an existing SSO session cookie.
     */
    accessToken?: string;
    /**
     * List of authentication options
     */
    auth?: AuthOptions;
    /**
     * Boolean that specifies whether a device can be trusted during step up.
     *
     * @default false
     */
    allowTrustDevice?: boolean;
    /**
     * Callback function called when the request has succeed.
     */
    onSuccess?: OnSuccess;
    /**
     * Callback function called when the request has failed.
     */
    onError?: OnError;
    /**
     * Action used in template
     */
    action?: string;
    /**
     * @deprecated Has no effect.
     */
    showIntro?: boolean;
    /**
     * @deprecated Has no effect: the step-up starts on mount.
     */
    showStepUpStart?: boolean;
};

/** The `errorMessageKey` the API refuses a step-up with when the user has no second factor. */
const NO_REGISTERED_CREDENTIAL = 'error.authn.mfa.stepup.unavailable';

type StepUpResponse = Awaited<ReturnType<Client['getMfaStepUpToken']>>;

type StepUpStart = { token: StepUpResponse } | { noFactor: unknown };

/** The user has no second factor: an expected case, shown as such rather than as an error. */
function NoFactor({ error, onError }: { error: unknown; onError: OnError }) {
    // reported once, even if the effect runs again
    const reported = useRef(false);
    useEffect(() => {
        if (reported.current) return;
        reported.current = true;
        onError(error);
    }, []);
    return <StepUpNoFactorView />;
}

const MfaStepUp = ({
    accessToken,
    auth,
    action,
    allowTrustDevice = false,
    onSuccess = noop,
    onError = noop,
}: MfaStepUpWidgetProps) => {
    const client = useReachfive();
    const requestToken = () => client.getMfaStepUpToken({ options: auth, accessToken, action });
    // One request per widget: the query is shared by key, even when React renders twice.
    const { data } = useSuspenseQuery<StepUpStart>({
        queryKey: ['mfaStepUp', accessToken, action],
        queryFn: () =>
            requestToken().then(
                token => ({ token }),
                (error: unknown) => {
                    if (isAppError(error) && error.errorMessageKey === NO_REGISTERED_CREDENTIAL) {
                        return { noFactor: error };
                    }
                    throw error;
                }
            ),
        staleTime: Infinity,
        retry: false,
    });

    if ('noFactor' in data) return <NoFactor error={data.noFactor} onError={onError} />;

    return (
        <StepUpFlow
            token={data.token.token}
            // a used-up token is replaced by a new one, requested as the first one
            renewToken={() => requestToken().then(response => response.token)}
            amr={data.token.amr}
            auth={auth}
            allowTrustDevice={allowTrustDevice}
            onSuccess={onSuccess}
            onError={onError}
        />
    );
};

export default createQueryWidget<MfaStepUpWidgetProps>({
    component: MfaStepUp,
    prepare: (options, _ctx) => {
        if (options.showStepUpStart !== undefined) {
            logWarn(
                'showStepUpStart is deprecated and has no effect: the step-up starts when the widget opens.'
            );
        }
        return options;
    },
});
