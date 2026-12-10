import React from 'react';

import { Button } from '@/components/ui/button';
import { ViewHeader } from '@/components/widget/viewHeader';
import { useI18n } from '@/contexts/i18n';

interface StepUpTokenRefusedViewProps {
    onRestart: () => void;
}

/**
 * Shown in place of the step-up when the API refuses the step-up token and the widget cannot
 * request a new one: the user has to sign in again.
 */
export function StepUpTokenRefusedView({ onRestart }: StepUpTokenRefusedViewProps) {
    const i18n = useI18n();
    return (
        <div className="space-y-4">
            <ViewHeader title={i18n('mfa.stepUp.title')} />
            <p className="text-center text-muted-foreground">{i18n('mfa.stepUp.expired')}</p>
            <Button type="button" className="w-full" onClick={onRestart}>
                {i18n('mfa.stepUp.signInAgain')}
            </Button>
        </div>
    );
}
