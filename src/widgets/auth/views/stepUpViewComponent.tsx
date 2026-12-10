import React from 'react';

import { useRouting } from '@/contexts/routing';
import { noop } from '@/helpers/utils';
import { selectLogin } from '@/widgets/auth/authWidget';
import { StepUpFlow, type StepUpViewState } from '@/widgets/stepUp/stepUpFlow';

import type { InitialScreen } from '@/../constants.ts';
import type { OnError, OnSuccess } from '@/types';

export interface StepUpViewProps {
    /**
     * Callback function called when the request has succeed.
     */
    onSuccess?: OnSuccess;
    /**
     * Callback function called when the request has failed.
     */
    onError?: OnError;
    initialScreen?: InitialScreen;
    allowWebAuthnLogin?: boolean;
}

/**
 * The step-up screens, opened by a login view with the step-up token and the accepted factors.
 * The token comes from the login: once the API refuses it, the user is offered to sign in again.
 */
export const StepUpView = ({
    onSuccess = noop,
    onError = noop,
    initialScreen,
    allowWebAuthnLogin,
}: StepUpViewProps) => {
    const { goTo, params } = useRouting();
    const { token, amr, auth, allowTrustDevice } = params as StepUpViewState;

    return (
        <StepUpFlow
            token={token}
            amr={amr}
            auth={auth}
            allowTrustDevice={allowTrustDevice}
            onRestart={() => goTo(selectLogin(initialScreen, allowWebAuthnLogin))}
            onSuccess={onSuccess}
            onError={onError}
        />
    );
};

export default StepUpView;
