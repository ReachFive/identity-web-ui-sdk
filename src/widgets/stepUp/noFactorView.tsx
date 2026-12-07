import React from 'react';

import { ViewHeader } from '@/components/widget/viewHeader';
import { useI18n } from '@/contexts/i18n';

/** Shown in place of the step-up when the user has no second factor to verify with. */
export function StepUpNoFactorView() {
    const i18n = useI18n();
    return (
        <div className="space-y-4">
            <ViewHeader title={i18n('mfa.stepUp.title')} />
            <p className="text-center text-muted-foreground">{i18n('mfaList.empty')}</p>
        </div>
    );
}
