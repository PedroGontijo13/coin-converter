'use client';

import { useEffect } from 'react';

declare global {
    interface Window {
        adsbygoogle?: Record<string, unknown>[];
    }
}

/** Renders nothing until both the AdSense client id and a real slot id are set. */
export const AdUnit = ({ slotId }: { slotId?: string }) => {
    const clientId = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;
    const enabled = Boolean(clientId && slotId);

    useEffect(() => {
        if (!enabled) return;
        try {
            (window.adsbygoogle = window.adsbygoogle || []).push({});
        } catch {
            // An ad blocker or a slow script: the page works without the ad.
        }
    }, [enabled]);

    if (!enabled) return null;

    return (
        <div className="ad-container text-center">
            <ins
                className="adsbygoogle"
                style={{ display: 'block' }}
                data-ad-client={clientId}
                data-ad-slot={slotId}
                data-ad-format="auto"
                data-full-width-responsive="true"
            />
        </div>
    );
};
