// A build from the public repository alone (no premium/ submodule): no Pro
// feature can be activated in it, whatever licence or plan is entered, because
// the code that serves them is not there. Settings says so where Pro is bought
// or needed (Plans & Billing, Connectors) and points to the official build.
// Drawn like the Connectors Pro card it stands in for.

import React from 'react';
import { Lock } from 'lucide-react';
import { useT } from '../../i18n';
import { LiquidGlassButton } from '../../ui-components/LiquidGlassButton';
import { SETTINGS_CARD } from './SettingsRow';
import { LAVENDER_PILL, Tile } from './connectors/parts';
import { openAssistantSettings } from '../../lib/openAssistantSettings';

export const UnofficialBuildCard: React.FC<{ className?: string }> = ({ className = '' }) => {
    const t = useT();
    return (
        <div className={`${SETTINGS_CARD} ${className} flex items-center gap-4 px-4 py-3`} data-unofficial-build-card>
            <Tile><Lock size={18} className="text-text-secondary" /></Tile>
            <span className="min-w-0 flex-1">
                <span className="block settings-title text-text-primary">{t('This is an unofficial build')}</span>
                <span className="mt-0.5 block text-xs text-text-secondary">
                    {t("Pro features can't be activated in it. MocoCue's own Modes, Profile and Auto Answer are in Settings › Assistant.")}
                </span>
            </span>
            <LiquidGlassButton variant="lavender" className={LAVENDER_PILL} onClick={openAssistantSettings}>
                {t('Open')}
            </LiquidGlassButton>
        </div>
    );
};
