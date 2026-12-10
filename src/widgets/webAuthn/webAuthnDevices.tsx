import React from 'react';

import type { DeviceCredential } from '@reachfive/identity-core';

import { Form } from '@/components/form/form';
import { Alternative, Heading, Info } from '@/components/miscComponent';
import { ItemGroup } from '@/components/ui/item';
import { useI18n } from '@/contexts/i18n';
import { noop } from '@/helpers/utils';

import { DeviceItem } from './deviceItem';
import { passkeyName } from './passkeyName';
import { useAddWebAuthnDevice, useRemoveWebAuthnDevice, useWebAuthnDevices } from './queries';

import type { OnError, OnSuccess } from '@/types';

type DeviceInputFormData = {
    friendlyName?: string;
};

interface DevicesListProps {
    devices: DeviceCredential[];
    removeWebAuthnDevice: (id: string) => void;
    showIntro?: boolean;
}

const DevicesList = ({ devices, removeWebAuthnDevice, showIntro }: DevicesListProps) => {
    const i18n = useI18n();

    return (
        <div className="space-y-4">
            {showIntro && <Heading>{i18n('webauthn.registredDevices.list')}</Heading>}

            <ItemGroup>
                {devices.map(device => (
                    <DeviceItem
                        key={device.id}
                        device={device}
                        removeWebAuthnDevice={removeWebAuthnDevice}
                    />
                ))}
            </ItemGroup>
        </div>
    );
};

export interface WebAuthnDevicesProps {
    /**
     * The authorization credential JSON Web Token (JWT) used to access the ReachFive API, less than five minutes old.
     */
    accessToken: string;
    /**
     * Show the introduction text.
     *
     * @default true
     */
    showIntro?: boolean;
    /**
     * Whether the form fields's labels are displayed on the login view.
     *
     * @default false
     */
    showLabels?: boolean;
    /**
     * Callback function called when the request has succeed.
     */
    onSuccess?: OnSuccess;
    /**
     * Callback function called when the request has failed.
     */
    onError?: OnError;
}

/**
 * Lists, adds and removes the user's passkey (FIDO2) devices. Reads them with suspense queries:
 * render it under a query client and the widget boundaries.
 */
export function WebAuthnDevices({
    accessToken,
    showIntro = true,
    showLabels = false,
    onError = noop,
    onSuccess = noop,
}: WebAuthnDevicesProps) {
    const i18n = useI18n();
    const { data: devices } = useWebAuthnDevices(accessToken);
    const removal = useRemoveWebAuthnDevice({ accessToken, onSuccess, onError });
    const addition = useAddWebAuthnDevice({ accessToken, onSuccess, onError });

    return (
        <div className="space-y-4">
            {devices.length === 0 ? (
                <Info>{i18n('webauthn.registredDevices.no.list')}</Info>
            ) : (
                <DevicesList
                    devices={devices}
                    removeWebAuthnDevice={id => removal.mutate(id)}
                    showIntro={showIntro}
                />
            )}

            <Alternative className="text-muted-foreground">
                {i18n('webauthn.registredDevices.add')}
            </Alternative>

            <Form
                fields={['friendly_name']}
                submitLabel="add"
                supportMultipleSubmits
                resetAfterSuccess
                showLabels={showLabels}
                handler={({ friendlyName }: DeviceInputFormData) =>
                    addition.mutateAsync(
                        passkeyName(
                            friendlyName,
                            devices.map(device => device.friendlyName)
                        )
                    )
                }
                onError={onError}
            />
        </div>
    );
}
