import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useT } from '../../i18n';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CheckCircle, AlertCircle, X } from 'lucide-react';
import { getMeetingInterfaceTheme, type MeetingInterfaceTheme } from '../../lib/meetingInterfaceTheme';
import { getLicenseSnapshot, setLicenseSnapshot } from '../../lib/licenseCache';
import { BEAT, EASE_ENTER, EASE_LEAVE, INK, SETTLE } from '../../lib/plansMotion';

// ─── Card wrapper ────────────────────────────────────────────
function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
    return (
        <div className={`bg-bg-item-surface rounded-2xl border border-border-subtle overflow-hidden ${className}`}>
            {children}
        </div>
    );
}

interface NativelyProSettingsProps {
    initialIsPremium?: boolean | null;
    /**
     * True for one beat immediately after the licence is ACTIVATED, so the
     * status card can play its arrival. Owned by the parent because gaining Pro
     * relocates this section to a different DOM slot: this component is
     * destroyed and remounted with `isPremium` already true, and so cannot
     * detect the transition itself.
     */
    justActivated?: boolean;
    /**
     * Fired when the Pro-active card has finished animating OUT after a
     * deactivation. The parent must not commit `isPremium: false` before this:
     * doing so relocates this section between DOM slots, which destroys the tree
     * mid-animation. Driving the commit from the animation's own completion
     * removes the race a fixed timer would have — main emits
     * `license-status-changed` from inside the IPC handler, i.e. BEFORE the
     * promise this component awaits resolves, so a parent-side timer starts
     * running before the exit has even begun.
     */
    onExitComplete?: () => void;
    /**
     * The PARENT's copy of isPremium, which is what decides which DOM slot this
     * section renders in. Used to stop this component's own branch from leading
     * that slot — see onStatusChanged.
     */
    parentIsPremium?: boolean;
    /**
     * Reports the deactivation phase upward. The parent defers its (destructive)
     * slot swap only while an exit has actually been CLAIMED here; every other
     * cause of losing Pro has nothing on screen to animate out.
     */
    onDeactivatePhase?: (phase: 'idle' | 'pending' | 'exiting') => void;
}

export const NativelyProSettings: React.FC<NativelyProSettingsProps> = ({
    initialIsPremium = null,
    justActivated = false,
    onExitComplete,
    parentIsPremium = false,
    onDeactivatePhase,
}) => {
    const t = useT();
    const prefersReducedMotion = useReducedMotion();
    const [interfaceTheme, setInterfaceTheme] = useState<MeetingInterfaceTheme>(() => {
        const theme = getMeetingInterfaceTheme();
        return theme === 'default' ? 'liquid-glass' : theme;
    });

    useEffect(() => {
        const handleStorage = () => {
            const theme = getMeetingInterfaceTheme();
            setInterfaceTheme(theme === 'default' ? 'liquid-glass' : theme);
        };
        window.addEventListener('storage', handleStorage);
        return () => window.removeEventListener('storage', handleStorage);
    }, []);

    // Surfaced under the Deactivate button — deactivation is the only action
    // this component still owns (license-key *entry* moved to the unified
    // "Natively key" card in NativelyApiSettings.tsx).
    const [errorMessage, setErrorMessage] = useState('');

    // Seeded from the process-level snapshot so a revisit's first render already
    // knows whether this is a standalone licence or an API-bundled one. Without
    // it, `licenseProvider` was undefined on first paint, the component fell
    // through to the standalone branch, and the "Pro License Active" card
    // rendered for about a second before the details call resolved and hid it
    // again for API-plan users.
    const [isPremium, setIsPremium] = useState<boolean | null>(
        initialIsPremium ?? getLicenseSnapshot()?.isPremium ?? null,
    );
    // Distinguishes a Pro entitlement bundled with a Natively API plan
    // ('natively_api' — server-validated per request, stored with hwid: '',
    // not device-slot-limited) from a standalone device license
    // ('dodo'/'gumroad' — HWID-bound, where deactivating frees a real
    // activation slot). The deactivate caption below is only true for the
    // latter. Undefined (unknown / still loading) deliberately falls through
    // to the device-license wording rather than under-warning.
    const [licenseProvider, setLicenseProvider] = useState<string | undefined>(getLicenseSnapshot()?.provider);
    // A Pro pack whose AI or speech-to-text is off Natively API: its Pro is
    // paused, not missing (electron/services/packs/packProRule.ts).
    const [packProPaused, setPackProPaused] = useState<string | null>(null);

    // 'pending' spans the licence-server round trip; 'exiting' spans the card's
    // departure animation, after which the parent unmounts this whole subtree.
    type DeactivatePhase = 'idle' | 'pending' | 'exiting';
    const [deactivatePhase, _setDeactivatePhase] = useState<DeactivatePhase>('idle');
    const onDeactivatePhaseRef = useRef(onDeactivatePhase);
    onDeactivatePhaseRef.current = onDeactivatePhase;
    // Single funnel so no call site can change the phase without telling the
    // parent — the parent's decision to defer its slot swap depends on it.
    const setDeactivatePhase = useCallback((phase: DeactivatePhase) => {
        _setDeactivatePhase(phase);
        onDeactivatePhaseRef.current?.(phase);
    }, []);
    // The license listener is registered once in a [] effect, so its closure
    // would otherwise read the phase from first render forever.
    const deactivatePhaseRef = useRef<DeactivatePhase>('idle');
    deactivatePhaseRef.current = deactivatePhase;
    const suppressRefreshRef = useRef(false);
    const parentIsPremiumRef = useRef(parentIsPremium);
    parentIsPremiumRef.current = parentIsPremium;

    // Gates the receipt card's entrance to a FRESH activation only — an
    // animation seen on every visit is one that should not exist.
    // LATCHED, never unlatched. `justActivated` is transient in the parent, and
    // reading it directly would make the root's `animate` prop go from an object
    // back to `undefined` when it expires — which framer treats as a NEW target
    // resolving toward `initial` — i.e. the card would animate itself back out
    // ~1.2s after arriving. Latching means the prop only ever has to be true for
    // a single render and the entrance is a genuine one-shot.
    const celebrateRef = useRef(false);
    if (justActivated) celebrateRef.current = true;
    const celebrate = celebrateRef.current;

    const refreshLicense = async () => {
        try {
            const details = await window.electronAPI?.licenseGetDetails?.();
            if (details) {
                setIsPremium(details.isPremium ?? false);
                setLicenseProvider((details as any).provider);
                setPackProPaused((details as any).packProPaused ?? null);
                setLicenseSnapshot({
                    isPremium: details.isPremium ?? false,
                    provider: (details as any).provider,
                });
            } else {
                setIsPremium(prev => prev ?? false);
                // Unreachable unless the preload bridge is missing. Drop the
                // persisted hint rather than let it outlive the state it
                // described — a cold next start beats a permanently wrong one.
                setLicenseSnapshot(null);
            }
        } catch {
            const check = window.electronAPI?.licenseCheckPremiumAsync ?? window.electronAPI?.licenseCheckPremium;
            if (check) {
                try {
                    const active = await check();
                    setIsPremium(active);
                    // Provider is unknowable on this path, and `undefined`
                    // already means "assume standalone" for the caption below.
                    setLicenseSnapshot({ isPremium: active });
                } catch {
                    setIsPremium(prev => prev ?? false);
                }
            } else {
                setIsPremium(prev => prev ?? false);
            }
        }
    };

    useEffect(() => {
        refreshLicense();
        // Listen to license status changes if the main process sends them.
        // Always re-fetch full details rather than trusting the event payload:
        // it only carries `isPremium`, not `provider`, so taking the fast path
        // would leave `licenseProvider` stale after an activate/deactivate.
        const onStatusChanged = (data?: { isPremium?: boolean }) => {
            // This event is the ONLY truthful signal that a deactivation really
            // happened. `license:deactivate` returns `{ success: true }`
            // unconditionally (ipcHandlers.ts:495 — the await is wrapped in an
            // empty catch), so the resolved promise says nothing; main sends
            // this event only on the path where LicenseManager.deactivate()
            // actually completed. Starting the exit here rather than off the
            // promise means a FAILED deactivation never plays it: the card stays
            // put, spinner running, until the guard surfaces the error.
            if (deactivatePhaseRef.current === 'pending' && data?.isPremium === false) {
                setDeactivatePhase('exiting');
                return;
            }
            // THE CHILD'S BRANCH MUST NEVER LEAD THE PARENT'S SLOT.
            // The parent positions this section from its own copy of isPremium.
            // Re-deriving ours first repaints us — still in the OLD slot — as
            // the branch the NEW slot is meant to show, and the relocation that
            // follows is the visible flicker.
            if (data?.isPremium === false && parentIsPremiumRef.current) return;
            // While the exit is playing, the PARENT owns our removal — it swaps
            // this section between two DOM slots on `isPremium`, which destroys
            // this tree.
            if (suppressRefreshRef.current) return;
            refreshLicense();
        };
        const removeLicenseListener = window.electronAPI?.onLicenseStatusChanged?.(onStatusChanged);

        return () => {
            removeLicenseListener?.();
        };
    }, []);

    // Backstop for a deactivation that reports success but never actually takes
    // effect. `license:deactivate` in the main process returns `{ success: true }`
    // unconditionally — the await around `LicenseManager.deactivate()` is wrapped
    // in a `catch {}` that swallows failures — so a network error looks identical
    // to success from here. Without this the card would fade out and then
    // reappear when the parent's flip never came, with nothing said. If we are
    // still mounted and still 'exiting' after this long, the flip is not coming.
    const exitGuardRef = useRef<number | null>(null);
    useEffect(() => () => { if (exitGuardRef.current) window.clearTimeout(exitGuardRef.current); }, []);

    // The deferred half of the "branch must not lead the slot" rule above: once
    // the parent has committed the new position, read the real state.
    useEffect(() => { refreshLicense(); }, [parentIsPremium]);

    const handleDeactivate = async () => {
        // Hard guard, and the reason no confirmation dialog is needed here: the
        // real hazard of a mis-click is not the deactivation (re-entering the key
        // restores it) but firing TWO round trips and burning two activation-slot
        // operations on the licence server.
        if (deactivatePhase !== 'idle') return;
        setDeactivatePhase('pending');
        suppressRefreshRef.current = true;
        try {
            await window.electronAPI?.licenseDeactivate?.();
            // Deliberately does NOT advance to 'exiting' here, and deliberately
            // no refreshLicense(). The resolved promise is not evidence — see
            // onStatusChanged above, which is what actually moves us on. This
            // only arms the failure guard.
            exitGuardRef.current = window.setTimeout(() => {
                if (deactivatePhaseRef.current !== 'pending') return;
                suppressRefreshRef.current = false;
                setErrorMessage('Deactivation did not complete. Please try again.');
                setDeactivatePhase('idle');
                refreshLicense();
            }, 2500);
        } catch (e: any) {
            suppressRefreshRef.current = false;
            setErrorMessage(e.message || 'Deactivation failed.');
            setDeactivatePhase('idle');
        }
    };

    if (isPremium === null) {
        return <div className="p-8 flex justify-center"><div className="w-5 h-5 border-2 border-white/40 border-t-transparent rounded-full animate-spin" /></div>;
    }

    // Pro that came bundled with a Natively API plan: render nothing at all.
    // Someone already on an API plan has Pro through it, so the section has
    // nothing to offer them: the "Pro License Active" card would offer a
    // Deactivate button for a licence they never bought.
    if (isPremium && licenseProvider === 'natively_api') {
        return null;
    }

    // The pack holds Pro but its AI or speech-to-text is on another provider:
    // say why instead of offering Pro for sale to someone who bought it.
    if (packProPaused) {
        return (
            <p data-pack-pro-paused={packProPaused} className="text-[12px] text-text-secondary px-1 leading-snug">
                {t('Your pack includes MocoCue AI Pro, paused while AI or transcription uses another provider. Switch both back to MocoCue AI API to turn Pro on again.')}
            </p>
        );
    }

    return (
        <motion.div
            className="space-y-6"
            layout="position"
            data-interface-theme={interfaceTheme}
            onAnimationComplete={() => {
                if (deactivatePhase !== 'exiting') return;
                if (exitGuardRef.current) { window.clearTimeout(exitGuardRef.current); exitGuardRef.current = null; }
                onExitComplete?.();
            }}
            style={{ contain: 'layout' }}
            initial={celebrate && !prefersReducedMotion ? { opacity: 0 } : false}
            animate={
                deactivatePhase === 'exiting'
                    ? (prefersReducedMotion ? { opacity: 0 } : { opacity: 0, scale: 0.985 })
                    : { opacity: 1, scale: 1 }
            }
            transition={
                prefersReducedMotion
                    ? { duration: INK.out, layout: { duration: 0 } }
                    : deactivatePhase === 'exiting'
                        ? { duration: INK.out, ease: EASE_LEAVE }
                        : {
                            layout: { duration: SETTLE.activate, ease: EASE_ENTER },
                            opacity: { duration: INK.in, ease: EASE_ENTER, delay: BEAT },
                            scale: { duration: INK.in, ease: EASE_ENTER, delay: BEAT },
                        }
            }
        >
            {isPremium ? (
                /* A settled state, not a destination: nothing here needs doing,
                   and the one action available is one the user rarely wants. */
                <motion.div
                    initial={
                        !celebrate ? false
                            : { opacity: 0, scale: 0.985 }
                    }
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: INK.in, ease: EASE_ENTER, delay: BEAT }}
                >
                <Card className="pro-active-card">
                    <div className="flex items-center gap-3.5 px-4 py-3.5">
                        <motion.span
                            className="shrink-0 inline-flex"
                            initial={celebrate && !prefersReducedMotion ? { scale: 0.6, opacity: 0 } : false}
                            animate={celebrate && !prefersReducedMotion ? { scale: [0.6, 1.12, 1], opacity: [0, 1, 1] } : undefined}
                            transition={{ duration: 0.42, delay: 0.30, times: [0, 0.62, 1], ease: EASE_ENTER }}
                        >
                            <CheckCircle size={18} className="pro-active-check" strokeWidth={2.2} />
                        </motion.span>
                        {/* min-w-0 so the label truncates instead of shoving the
                            button off the row at narrow modal widths. */}
                        <div className="min-w-0 flex-1">
                            <h2 className="pro-active-ink text-[13.5px] font-semibold tracking-[-0.01em]">Pro License Active</h2>
                            <p className="pro-active-sub text-[11.5px] leading-snug mt-0.5">
                                Unlocked on this device. Deactivate to free it for another computer.
                            </p>
                        </div>
                        <button
                            onClick={handleDeactivate}
                            disabled={deactivatePhase !== 'idle'}
                            data-phase={deactivatePhase}
                            aria-busy={deactivatePhase === 'pending'}
                            className="pro-deactivate-cta shrink-0 px-3.5 py-1.5 text-[12px] font-medium flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-none"
                        >
                            {deactivatePhase === 'idle' ? (
                                <><X size={13} /> Deactivate</>
                            ) : (
                                <><span className="pro-deactivate-spinner" aria-hidden /> Deactivating…</>
                            )}
                        </button>
                    </div>
                    <AnimatePresence>
                        {errorMessage && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.26, ease: EASE_ENTER }}
                                style={{ overflow: 'hidden' }}
                                className="relative z-[3]"
                            >
                                <div className="mx-4 mb-3.5 flex items-center gap-2 px-3 py-2 bg-[rgba(60,6,6,0.42)] border border-[rgba(255,180,180,0.34)] rounded-lg text-[12px] text-[#FFD9D9] font-medium">
                                    <AlertCircle size={14} className="shrink-0" /> {errorMessage}
                                </div>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </Card>
                </motion.div>
            ) : (
                <Card className="pro-inactive-card">
                    <div className="px-4 py-3.5">
                        <p className="text-[12px] text-text-secondary leading-snug">
                            {t('No Pro license is active on this device. Add an existing license key or MocoCue AI API key above.')}
                        </p>
                    </div>
                </Card>
            )}
        </motion.div>
    );
};
