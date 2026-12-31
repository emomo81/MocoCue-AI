import { pageUrl } from '../../config/website';
import {
  AlertCircle,
  ArrowUpRight,
  Brain,
  CheckCircle,
  ChevronDown,
  Clock,
  Layers,
  Loader2,
  Mic,
  RefreshCw,
  Search,
  Trash2,
} from 'lucide-react';
import DiagnosticReportActions from './DiagnosticReportActions';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, LayoutGroup, useReducedMotion } from 'framer-motion';
import { FreeTrialModal } from '../trial/FreeTrialModal';
import { useTrialRemaining } from '../trial/useTrialRemaining';
import { getMeetingInterfaceTheme, type MeetingInterfaceTheme } from '../../lib/meetingInterfaceTheme';
import { BEAT, EASE_ENTER, EASE_LEAVE, INK, SETTLE } from '../../lib/plansMotion';
import { Presence, SettingsMotionReady, SwapLabel } from './SettingsRow';
import { isTrialClaimedLocally, markTrialClaimedLocally } from '../../lib/trialCampaign.mjs';
import { trialRefusal } from '../../lib/trial/trialStart.mjs';
import { CHECKOUT_URLS } from '../../config/urls';
import { KeyResendHelp, KeyResendLink } from './KeyResendHelp';
import type { NativelyPackKeyState } from '../../types/nativelyUsage';
import {
  apiPlanLabel, endedPackFromRefusal, formatMeetingTime, isPackPlan, packStatus,
  type PackStatus,
} from '../../lib/apiPlans.mjs';
import {
  formatCompact, formatMeter, normalizeQuota, TRIAL_FALLBACK_LIMITS,
  type NativelyQuota, type NativelyPlanLimits, type NativelyUsageResponse, type TrialUsage, type TrialLimits, type UsageMeter,
} from '../../types/nativelyUsage';

// ─── Types ───────────────────────────────────────────────────
// Shapes come from src/types/nativelyUsage.ts, which the preload bridge shares.
interface UsageData {
  plan: string;
  member_since: string;
  quota: NativelyQuota;
  /** The plan row the server enforced. Absent on a cache written by an older build. */
  limits?: NativelyPlanLimits;
  /** 'monthly' | 'yearly' | 'pack'. Absent from servers and caches before 2026-11-06. */
  billing_period?: NativelyUsageResponse['billing_period'];
  /** A Pro pack's hours and use-by date; null on every other plan. */
  pack?: NativelyUsageResponse['pack'];
  /** Credit a plan change carried over (already in `limits`); null or absent when none. */
  carry?: NativelyUsageResponse['carry'];
}

const MASKED_NATIVELY_KEY = '•'.repeat(24);

// Last-known usage, remembered across tab switches AND app restarts.
const USAGE_STORAGE_KEY = 'natively_api_usage_v1';

function readUsageCache(): UsageData | null {
  try {
    const raw = localStorage.getItem(USAGE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const q = parsed?.quota;
    if (!q?.ai || !q?.voice || !q?.research || typeof q.ai.percent !== 'number') return null;
    const resets = Date.parse(parsed.quota.resets_at);
    if (Number.isFinite(resets) && resets < Date.now()) return null;
    return parsed as UsageData;
  } catch {
    return null;
  }
}

let usageCache: UsageData | null = readUsageCache();

let trialOfferLastSettled = false;

function setUsageCache(next: UsageData | null): void {
  usageCache = next;
  try {
    if (next) localStorage.setItem(USAGE_STORAGE_KEY, JSON.stringify(next));
    else localStorage.removeItem(USAGE_STORAGE_KEY);
  } catch {
    // Storage unavailable or full — in-memory caching still works for this
    // session, only the cross-restart benefit is lost.
  }
}

// Compatibility island: the retained UnlockProPlans paywall page still reads
// this plan catalogue. The public License & Usage settings tab no longer shows
// these plans or opens their checkouts.
export const PLANS = [
  {
    id: 'natively_api_standard_monthly',
    name: 'Standard',
    planKey: 'standard',
    price: '$8',
    yearlyPrice: '$80',
    url: CHECKOUT_URLS.apiStandard,
    yearlyUrl: CHECKOUT_URLS.apiStandardYearly,
    badgeText: 'Basic',
    includesPro: false,
    description: 'Essential transcription and AI requests for light, everyday use.',
    note: 'Does not include the MocoCue AI Pro desktop app license. Your own API keys still work.',
    features: [
      'Light everyday AI usage',
      'Light transcription volume',
      'Occasional web searches',
    ],
  },
  {
    id: 'natively_api_pro_monthly',
    name: 'Pro',
    planKey: 'pro',
    price: '$15',
    yearlyPrice: '$150',
    url: CHECKOUT_URLS.apiPro,
    yearlyUrl: CHECKOUT_URLS.apiProYearly,
    badgeText: 'Recommended',
    includesPro: true,
    description: 'The full MocoCue AI Pro app plus API usage for daily work.',
    note: 'Includes the full MocoCue AI Pro desktop app license while you are subscribed.',
    features: [
      'Daily professional AI usage',
      'Regular meeting transcription',
      'Frequent web searches',
      'MocoCue AI Pro features',
    ],
  },
  {
    id: 'natively_api_max_monthly',
    name: 'Max',
    planKey: 'max',
    price: '$25',
    yearlyPrice: '$250',
    url: CHECKOUT_URLS.apiMax,
    yearlyUrl: CHECKOUT_URLS.apiMaxYearly,
    badgeText: 'Best value',
    includesPro: true,
    description: 'Higher volume for developers and teams doing more.',
    note: 'Includes the full MocoCue AI Pro desktop app license while you are subscribed.',
    features: [
      'High-volume AI usage',
      'Heavy meeting transcription',
      'High-volume web searches',
      'MocoCue AI Pro features',
    ],
  },
  {
    id: 'natively_api_ultra_monthly',
    name: 'Ultra',
    planKey: 'ultra',
    price: '$35',
    yearlyPrice: '$350',
    url: CHECKOUT_URLS.apiUltra,
    yearlyUrl: CHECKOUT_URLS.apiUltraYearly,
    badgeText: 'For heavy users',
    includesPro: true,
    description: 'For heavy daily use and long meeting days.',
    note: 'Includes the full MocoCue AI Pro desktop app license while you are subscribed.',
    features: [
      'Very high AI usage',
      'Very heavy meeting transcription',
      'Very high-volume web searches',
      'MocoCue AI Pro features',
    ],
  },
  {
    id: 'natively_api_unlimited_monthly',
    name: 'Unlimited',
    planKey: 'unlimited',
    price: '$45',
    yearlyPrice: '$450',
    url: CHECKOUT_URLS.apiUnlimited,
    yearlyUrl: CHECKOUT_URLS.apiUnlimitedYearly,
    badgeText: 'Unlimited meetings',
    includesPro: true,
    description: 'All-day meetings and all-day AI usage, under our fair use policy.',
    note: 'Includes the full MocoCue AI Pro desktop app license while you are subscribed.',
    features: [
      'All-day meetings',
      'All-day AI usage',
      "3x Ultra's web searches",
      'MocoCue AI Pro features',
    ],
  },
] as const;

// ─── Quota bar ───────────────────────────────────────────────
function ResourceMeter({
  label,
  icon: Icon,
  meter,
  sub = false,
  percentOnly = false,
}: {
  label: string;
  icon?: React.ElementType;
  meter: UsageMeter | undefined;
  /** Rendered smaller and unlabelled by icon, for the Knowledge breakdown. */
  sub?: boolean;
  /** Show only the percentage, never the plan's allowance. */
  percentOnly?: boolean;
}) {
  if (!meter) return null;
  const pct = Number.isFinite(meter.visual_percent) ? meter.visual_percent : 0;
  const real = Number.isFinite(meter.percent) ? meter.percent : 0;
  const isHigh = real >= 80;
  const isOver = real > 100;
  return (
    <div className={sub ? 'space-y-1.5' : 'space-y-2'}>
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {Icon && <Icon size={12} className="text-text-tertiary" strokeWidth={1.75} />}
          <span className={`${sub ? 'text-[11px]' : 'text-[12px]'} text-text-secondary truncate`}>{label}</span>
        </div>
        <span
          className={`${sub ? 'text-[11px]' : 'text-[12px]'} tabular-nums shrink-0 ${
            isHigh ? 'text-amber-500 font-medium' : 'text-text-tertiary'
          }`}
        >
          {percentOnly ? (
            meter.limit == null ? 'Unlimited' : `${Math.round(real)}%`
          ) : (
            <>
              {formatMeter(meter)}
              {meter.limit != null && (
                <span className="opacity-60"> · {Math.round(real)}%</span>
              )}
            </>
          )}
        </span>
      </div>
      <div className={`${sub ? 'h-[4px]' : 'h-[6px]'} natively-meter-track`}>
        <div
          className={`natively-meter-fill transition-[width] duration-700 ease-out motion-reduce:transition-none ${
            isOver ? 'natively-meter-fill--over' : isHigh ? 'natively-meter-fill--high' : ''
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function KnowledgeUsage({ knowledge, percentOnly = false }: { knowledge: NativelyQuota['knowledge'] | undefined; percentOnly?: boolean }) {
  const [open, setOpen] = useState(false);
  if (!knowledge) return null;
  const pct = Number.isFinite(knowledge.percent) ? knowledge.percent : 0;
  const worstHalf = Number.isFinite(knowledge.max_half_percent as number)
    ? (knowledge.max_half_percent as number)
    : pct;
  const isHigh = worstHalf >= 80;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex items-center gap-2 min-w-0 cursor-pointer group"
        >
          <Layers size={12} className="text-text-tertiary" strokeWidth={1.75} />
          <span className="text-[12px] text-text-secondary group-hover:text-text-primary transition-colors duration-150 motion-reduce:transition-none">
            Knowledge Usage
          </span>
          <ChevronDown
            size={11}
            strokeWidth={2}
            className={`text-text-tertiary transition-transform duration-200 motion-reduce:transition-none ${open ? 'rotate-180' : ''}`}
          />
        </button>
        <span
          className={`text-[12px] tabular-nums shrink-0 ${isHigh ? 'text-amber-500 font-medium' : 'text-text-tertiary'}`}
        >
          {Math.round(pct)}%
        </span>
      </div>
      <div className="h-[6px] natively-meter-track">
        <div
          className={`natively-meter-fill transition-[width] duration-700 ease-out motion-reduce:transition-none ${
            worstHalf > 100 ? 'natively-meter-fill--over' : isHigh ? 'natively-meter-fill--high' : ''
          }`}
          style={{ width: `${Math.min(100, Math.max(0, knowledge.visual_percent ?? 0))}%` }}
        />
      </div>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="knowledge-detail"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.18, ease: EASE_ENTER }}
            style={{ overflow: 'hidden' }}
          >
            <div className="pl-5 pt-1 space-y-2.5">
              <ResourceMeter label="Embeddings" meter={knowledge.embedding} sub percentOnly={percentOnly} />
              <ResourceMeter label="Reranking" meter={knowledge.reranker} sub percentOnly={percentOnly} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Active trial card ───────────────────────────────────────
function ActiveTrialCard({ expiresAt, onOptions }: { expiresAt: string; onOptions: () => void }) {
  const { clock, ended, isWarning } = useTrialRemaining(expiresAt);
  return (
    <div>
      <SectionLabel>Free trial active</SectionLabel>
      <Card>
        <div className="px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-[15px] font-medium text-text-primary tracking-[-0.01em]">
                {ended ? (
                  'Your free trial has ended'
                ) : (
                  <>
                    <span className={`tabular-nums transition-colors duration-500 ease-out ${isWarning ? 'text-amber-500' : ''}`}>{clock}</span>
                    {' left in your free trial'}
                  </>
                )}
              </p>
              <p className="text-[12px] text-text-secondary mt-1 leading-snug">
                {ended
                  ? 'Add a key or activate an existing license to keep going.'
                  : 'Your usage so far is below.'}
              </p>
            </div>

            <button
              onClick={onOptions}
              data-state="secondary"
              className="natively-key-cta shrink-0 h-9 px-5 flex items-center justify-center gap-1.5 text-[13px] font-medium select-none cursor-pointer"
            >
              See your options
              <ArrowUpRight size={14} strokeWidth={2.2} />
            </button>
          </div>
        </div>
      </Card>
    </div>
  );
}

// ─── Card wrapper ────────────────────────────────────────────
function CtaLabel({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <SettingsMotionReady.Provider value={true}>
      <Presence kind="text" id={id}>{children}</Presence>
    </SettingsMotionReady.Provider>
  );
}

function Card({ children, className = '' }: { children: React.ReactNode; className?: string }) {
  return (
    <div
      className={`natively-key-card bg-bg-item-surface rounded-2xl border border-border-subtle overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
}

// ─── Section label ───────────────────────────────────────────
function SectionLabel({ children, aside }: { children: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-3 px-1 mb-2">
      <p className="text-[11px] font-medium text-text-tertiary uppercase tracking-[0.07em]">
        {children}
      </p>
      {aside}
    </div>
  );
}

// ─── Trial meter ─────────────────────────────────────────────
function trialMeter(used: number, limit: number, unit: UsageMeter['unit']): UsageMeter {
  const safeUsed = Number.isFinite(used) && used > 0 ? used : 0;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 0;
  const percent = safeLimit > 0 ? (safeUsed / safeLimit) * 100 : 0;
  return {
    used: safeUsed,
    limit: safeLimit > 0 ? safeLimit : null,
    remaining: safeLimit > 0 ? Math.max(0, safeLimit - safeUsed) : null,
    percent: Number(percent.toFixed(1)),
    visual_percent: Math.min(100, Math.max(0, Number(percent.toFixed(1)))),
    unit,
  };
}

// ─── Pack meeting time ───────────────────────────────────────
function PackMeetingTime({ status }: { status: PackStatus }) {
  const left = status.secondsLeft;
  const isHigh = status.hoursKnown && status.usedPercent >= 80;
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <Clock size={12} className="text-text-tertiary" strokeWidth={1.75} />
          <span className="text-[12px] text-text-secondary truncate">Meeting time</span>
        </div>
        <span className={`text-[12px] tabular-nums shrink-0 ${isHigh || status.ended ? 'text-amber-500 font-medium' : 'text-text-tertiary'}`}>
          {status.ended
            ? (status.endedReason === 'hours_used' ? 'Hours used up' : 'Ended')
            : status.hoursKnown && left != null
              ? `${formatMeetingTime(left)} left of ${formatMeetingTime(status.secondsTotal)}`
              : 'Until the use-by date'}
        </span>
      </div>
      {status.hoursKnown && (
        <div className="h-[6px] natively-meter-track">
          <div
            className={`natively-meter-fill transition-[width] duration-700 ease-out motion-reduce:transition-none ${
              status.ended || status.usedPercent >= 100 ? 'natively-meter-fill--over' : isHigh ? 'natively-meter-fill--high' : ''
            }`}
            style={{ width: `${status.usedPercent}%` }}
          />
        </div>
      )}
    </div>
  );
}

function carryLine(carry: any, { formatNumber = (n: number) => String(n), formatDate = (iso: string) => iso } = {}) {
  if (!carry || typeof carry !== 'object') return null;
  const parts: string[] = [];
  if (carry.ai_tokens > 0) parts.push(`${formatNumber(carry.ai_tokens)} AI tokens`);
  if (carry.transcription_minutes > 0) parts.push(`${carry.transcription_minutes} voice min`);
  const knowledge = (carry.embedding_tokens || 0) + (carry.reranker_tokens || 0);
  if (knowledge > 0) parts.push(`${formatNumber(knowledge)} knowledge tokens`);
  if (!parts.length) return null;
  const from = carry.from_plan ? ` from ${planLabelOf(carry.from_plan)}` : '';
  const until = carry.expires_at ? `, until ${formatDate(carry.expires_at)}` : '';
  return `Includes ${parts.join(', ')} carried over${from}${until}.`;
}

function planLabelOf(plan: string) {
  if (plan === 'pack_light') return 'the Light pack';
  if (plan === 'pack_heavy') return 'the Heavy pack';
  if (plan === 'starter') return 'Standard';
  return plan.charAt(0).toUpperCase() + plan.slice(1);
}

function heldPackNote(state: any, { formatDate = (iso: string) => iso } = {}) {
  if (!state || !state.held) return null;
  if (state.inUse && state.until) return `In use until ${formatDate(state.until)}. Anything left then expires and your plan is used again.`;
  if (state.inUse) return 'In use now. Anything left expires when the pack ends, then your plan is used again.';
  if (state.stoppedEarly) return 'Your plan covers what this pack has used up. The pack is used again if your plan runs out of it too.';
  return null;
}

// ─── Component ───────────────────────────────────────────────
interface NativelyApiSettingsProps {
  initialIsSaved?: boolean;
  /**
   * Rendered between the Natively key card and the usage panel. A slot exists
   * because that seam is INSIDE this component, so a parent cannot reach it by
   * reordering siblings. Used by PlansSettings to place the "Pro License
   * Active" receipt directly under the credential box it relates to.
   */
  afterKeySection?: React.ReactNode;
}

export const NativelyApiSettings: React.FC<NativelyApiSettingsProps> = ({ initialIsSaved = false, afterKeySection }) => {
  const prefersReducedMotion = useReducedMotion();
  const cachedKeyKnown = !!usageCache;
  const [apiKey, setApiKey] = useState(() => (initialIsSaved || cachedKeyKnown ? MASKED_NATIVELY_KEY : ''));
  const [isSaved, setIsSaved] = useState(initialIsSaved || cachedKeyKnown);
  // "Lost your key?" (KeyResendHelp): hidden until asked for.
  const [resendOpen, setResendOpen] = useState(false);
  const resendLinkRef = useRef<HTMLButtonElement>(null);
  const [isLoading, setIsLoading] = useState(!(initialIsSaved || cachedKeyKnown));
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [proNotice, setProNotice] = useState<string | null>(null);
  const [diagOffer, setDiagOffer] = useState(false);
  useEffect(() => {
    const off = window.electronAPI?.onLicenseStatusChanged?.((d) => { if (d?.isPremium) { setProNotice(null); setDiagOffer(false); } });
    void window.electronAPI?.getLastConnectionNotice?.().then((d) => {
      if (d && !d.healed && d.verdict !== 'reachable') { setProNotice((cur) => cur ?? d.message); setDiagOffer(true); }
    }).catch(() => {});
    const offDiag = window.electronAPI?.onConnectDiagnosis?.((d) => {
      if (d && !d.healed && d.verdict !== 'reachable') { setProNotice(d.message); setDiagOffer(true); }
    });
    return () => { off?.(); offDiag?.(); };
  }, []);
  const [justSaved, setJustSaved] = useState(false);
  const [justActivatedPro, setJustActivatedPro] = useState(false);
  const justSavedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const justActivatedProTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => {
    if (justSavedTimerRef.current) clearTimeout(justSavedTimerRef.current);
    if (justActivatedProTimerRef.current) clearTimeout(justActivatedProTimerRef.current);
  }, []);
  const [usageData, setUsageData] = useState<UsageData | null>(() => usageCache);
  const [isLoadingUsage, setIsLoadingUsage] = useState(false);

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

  // ── Free Trial state ──────────────────────────────────────
  const [trialState, setTrialState] = useState<{
    active: boolean;
    expired: boolean;
    expiresAt: string;
    startedAt: string;
    usage: TrialUsage;
    limits?: TrialLimits;
  } | null>(null);
  const [isCheckingTrial, setIsCheckingTrial] = useState(true);
  const [trialLoading, setTrialLoading] = useState(false);
  const [trialError, setTrialError] = useState<string | null>(null);
  const [showTrialModal, setShowTrialModal] = useState(false);
  const showTrialModalRef = useRef(showTrialModal);
  showTrialModalRef.current = showTrialModal;

  const trialSettling = isLoading || isCheckingTrial;
  const trialClaimed =
    trialState?.expired === true || isTrialClaimedLocally(localStorage);
  const trialOfferSettled =
    !isSaved && (!trialState || (trialState.expired && !trialState.active)) && !trialClaimed;
  const showTrialOffer = trialSettling ? trialOfferLastSettled && !isSaved && !trialClaimed : trialOfferSettled;
  useEffect(() => {
    if (!trialSettling) trialOfferLastSettled = trialOfferSettled;
  }, [trialSettling, trialOfferSettled]);

  const keyInputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    const el = keyInputRef.current;
    if (!error || !el) return;
    el.classList.remove('t-notice-shake');
    void el.offsetWidth;
    el.classList.add('t-notice-shake');
  }, [error]);
  const trialPollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const creds = await window.electronAPI.getStoredCredentials();
        if (creds.hasNativelyKey) {
          setApiKey(MASKED_NATIVELY_KEY);
          setIsSaved(true);
        } else {
          setApiKey('');
          setIsSaved(false);
          setUsageCache(null);
          setUsageData(null);
        }
      } catch (e) {
        console.error('[NativelyApi]', e);
        setApiKey('');
        setIsSaved(false);
      } finally {
        setIsLoading(false);
      }
    })();
  }, []);

  const fetchUsage = useCallback(async (opts: { force?: boolean; silent?: boolean } = {}) => {
    const { force = false, silent = false } = opts;
    if (!silent) setIsLoadingUsage(true);
    try {
      const r = await window.electronAPI.getNativelyUsage(force, 'main');
      const quota = r.ok ? normalizeQuota(r.quota) : null;
      if (quota) {
        const next = { ...r, quota } as UsageData;
        setUsageCache(next);
        setUsageData(next);
      } else {
        const ended = endedPackFromRefusal(r, usageCache);
        if (ended) {
          const base: UsageData = usageCache ?? {
            plan: ended.plan ?? 'pack_light',
            member_since: '',
            quota: { resets_at: '' } as unknown as NativelyQuota,
          };
          const next: UsageData = {
            ...base,
            plan: ended.plan ?? base.plan,
            billing_period: 'pack',
            pack: ended.pack as UsageData['pack'],
          };
          setUsageCache(next);
          setUsageData(next);
        }
      }
    } catch {
      // no-op
    } finally {
      if (!silent) setIsLoadingUsage(false);
    }
  }, []);

  useEffect(() => {
    const refresh = () => { void fetchUsage({ force: true, silent: true }); };
    const off = window.electronAPI?.onPackEnded?.(refresh);
    const offRenewed = window.electronAPI?.onPackRenewed?.(refresh);
    return () => { off?.(); offRenewed?.(); };
  }, [fetchUsage]);

  useEffect(() => {
    if (!isSaved || isLoading) return;
    fetchUsage({ force: true, silent: !!usageCache });
  }, [isSaved, isLoading, fetchUsage]);

  // ── Trial init + polling ──────────────────────────────────
  const refreshTrial = useCallback(async () => {
    const res = await window.electronAPI?.getTrialStatus?.();
    if (!res?.ok) return;

    markTrialClaimedLocally(localStorage);

    setTrialState({
      active: !(res.expired ?? false),
      expired: res.expired ?? false,
      expiresAt: res.expires_at ?? '',
      startedAt: res.started_at ?? '',
      usage: res.usage ?? { ai: 0, ai_tokens: 0, stt_seconds: 0, search: 0 },
      limits: (res as { limits?: TrialLimits }).limits,
    });
    if (res.expired) {
      if (trialPollRef.current) {
        clearInterval(trialPollRef.current);
        trialPollRef.current = null;
      }
    }
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const local = await window.electronAPI?.getLocalTrial?.();
        if (!local?.hasToken) {
          if (local?.trialClaimed) markTrialClaimedLocally(localStorage);
          return;
        }

        markTrialClaimedLocally(localStorage);

        if (local.expired) {
          setTrialState({
            active: false,
            expired: true,
            expiresAt: local.expiresAt ?? '',
            startedAt: local.startedAt ?? '',
            usage: { ai: 0, ai_tokens: 0, stt_seconds: 0, search: 0 },
          });
          refreshTrial();
          return;
        }

        setTrialState({
          active: true,
          expired: false,
          expiresAt: local.expiresAt ?? '',
          startedAt: local.startedAt ?? '',
          usage: { ai: 0, ai_tokens: 0, stt_seconds: 0, search: 0 },
        });

        refreshTrial();
        trialPollRef.current = setInterval(refreshTrial, 15_000);
      } finally {
        setIsCheckingTrial(false);
      }
    })();
    return () => {
      if (trialPollRef.current) clearInterval(trialPollRef.current);
    };
  }, [refreshTrial]);

  useEffect(() => {
    const off = window.electronAPI?.onTrialEnded?.((data) => {
      if (trialPollRef.current) {
        clearInterval(trialPollRef.current);
        trialPollRef.current = null;
      }
      if (data?.choice === 'byok' && showTrialModalRef.current) return;
      setTrialState(null);
      setShowTrialModal(false);
    });
    return () => off?.();
  }, []);

  const handleStartTrial = async () => {
    setTrialLoading(true);
    setTrialError(null);
    try {
      const res = await window.electronAPI?.startTrial?.('api_settings');
      if (res?.ok && res.persisted === false) {
        setTrialError(
          'Trial started, but it could not be saved — your credential store is locked, so it will end when you quit. '
          + 'Reopen the app with your keychain unlocked and press Start again to keep it.',
        );
      }
      if (!res?.ok) {
        setTrialError(trialRefusal(res?.error).message);
        return;
      }

      markTrialClaimedLocally(localStorage);

      if (res.already_used && res.expired) {
        setTrialState({
          active: false,
          expired: true,
          expiresAt: '',
          startedAt: '',
          usage: { ai: 0, ai_tokens: 0, stt_seconds: 0, search: 0 },
        });
        return;
      }
      setTrialState({
        active: !(res.expired ?? false),
        expired: res.expired ?? false,
        expiresAt: res.expires_at ?? '',
        startedAt: res.started_at ?? '',
        usage: res.usage ?? { ai: 0, ai_tokens: 0, stt_seconds: 0, search: 0 },
      });
      if (!res.expired) {
        trialPollRef.current = setInterval(refreshTrial, 30_000);
      }
    } catch (e: any) {
      setTrialError(e.message || 'Network error');
    } finally {
      setTrialLoading(false);
    }
  };

  const handleByok = async (opts?: { force?: boolean }) => {
    const res = await window.electronAPI?.endTrialByok?.(opts);
    if (!res?.success) throw new Error('wipe_failed');
    return { wipeIncomplete: !!res.wipeIncomplete };
  };

  const handleTrialDone = (reason: 'byok' | 'dismissed' = 'byok') => {
    if (reason === 'byok') setTrialState(null);
    setShowTrialModal(false);
    if (reason === 'byok') window.electronAPI?.openSettingsTab?.('ai-providers');
  };

  // Single box, two credential types. A Natively API key (`natively_sk_...`)
  // is saved via CredentialsManager and auto-activates Pro server-side when the
  // plan qualifies. Anything else goes through licenseActivate.
  const [heldPack, setHeldPack] = useState<{ state: NativelyPackKeyState; usage: any } | null>(null);
  const fetchHeldPack = useCallback(async (force = false) => {
    const api = window.electronAPI;
    if (!api?.getNativelyPackKey) return;
    const state = await api.getNativelyPackKey().catch(() => null);
    if (!state?.held) { setHeldPack(null); return; }
    const usage = await api.getNativelyUsage(force, 'pack').catch(() => null);
    setHeldPack({ state, usage });
  }, []);
  useEffect(() => {
    void fetchHeldPack();
    const off = window.electronAPI?.onNativelyPackFallbackChanged?.(() => {
      void fetchHeldPack(true);
      void fetchUsage({ force: true, silent: true });
    });
    return () => { off?.(); };
  }, [fetchHeldPack, fetchUsage]);
  const removeHeldPack = async () => {
    const r = await window.electronAPI?.removeNativelyPackKey?.().catch(() => null);
    if (r?.ok) setHeldPack(null);
  };

  const handleSave = async () => {
    const trimmed = apiKey.trim();
    if (!trimmed || apiKey.includes('•')) return;
    if (!trimmed.startsWith('natively_sk_')) {
      return activateProLicense(trimmed);
    }
    setIsSaving(true);
    setError(null);
    try {
      const r = await window.electronAPI.setNativelyApiKey(trimmed);
      if (r.success) {
        setProNotice(
          r.proPending
            ? 'Key saved. We couldn’t confirm MocoCue AI Pro just now — the app will keep trying and turn it on automatically.'
            : null,
        );
        setApiKey('•'.repeat(24));
        setIsSaved(true);
        setJustSaved(true);
        if (justSavedTimerRef.current) clearTimeout(justSavedTimerRef.current);
        justSavedTimerRef.current = setTimeout(() => setJustSaved(false), 2500);
        void fetchHeldPack(true);
      } else {
        setError(r.error || 'Failed to save API key');
      }
    } catch (e: any) {
      setError(e.message || 'Unexpected error');
    } finally {
      setIsSaving(false);
    }
  };

  const activateProLicense = async (key: string) => {
    setIsSaving(true);
    setError(null);
    try {
      const r = await window.electronAPI?.licenseActivate?.(key);
      if (r?.success) {
        setApiKey('');
        setJustActivatedPro(true);
        if (justActivatedProTimerRef.current) clearTimeout(justActivatedProTimerRef.current);
        justActivatedProTimerRef.current = setTimeout(() => setJustActivatedPro(false), 2500);
      } else {
        setError(r?.error || 'Activation failed. Please try again.');
      }
    } catch (e: any) {
      setError(e.message || 'Activation failed.');
    } finally {
      setIsSaving(false);
    }
  };

  const usageArmedAtRef = useRef<number | null>(null);
  if (isSaved) { if (usageArmedAtRef.current === null) usageArmedAtRef.current = performance.now(); }
  else usageArmedAtRef.current = null;

  const usageDelay = (slot: number) =>
    usageArmedAtRef.current === null
      ? 0
      : Math.max(0, slot - (performance.now() - usageArmedAtRef.current) / 1000);

  const clearingRef = useRef(false);

  const handleClear = async () => {
    if (clearingRef.current) return;
    clearingRef.current = true;
    const prevKey = apiKey;
    const prevUsage = usageCache;
    setApiKey('');
    setIsSaved(false);
    setError(null);
    setUsageCache(null);
    try {
      await window.electronAPI.setNativelyApiKey('');
      if (heldPack?.state.held) {
        setHeldPack(null);
        setApiKey('•'.repeat(24));
        setIsSaved(true);
        void fetchUsage({ force: true });
      }
    } catch (e: any) {
      setApiKey(prevKey);
      setIsSaved(true);
      setUsageCache(prevUsage);
      setUsageData(prevUsage);
      setError(e?.message || 'Could not remove the key — it is still saved.');
    } finally {
      clearingRef.current = false;
    }
  };

  const isDirty = apiKey.length > 0 && !apiKey.includes('•') && !isSaved;
  const planName = apiPlanLabel(usageData?.plan);
  const planLabel = planName && usageData?.billing_period === 'yearly' ? `${planName} · yearly` : planName;
  const keyPack = usageData && (usageData.billing_period === 'pack' || isPackPlan(usageData.plan))
    ? packStatus(usageData.pack)
    : null;
  const keyIsPack = !!usageData && (usageData.billing_period === 'pack' || isPackPlan(usageData.plan));
  const fmtDate = (iso: string) => {
    try {
      return new Date(iso).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    } catch {
      return iso;
    }
  };

  const usageRefreshButton = (
    <button
      onClick={() => fetchUsage({ force: true })}
      disabled={isLoadingUsage}
      title="Refresh"
      aria-label="Refresh usage"
      className="flex items-center justify-center w-5 h-5 rounded-md text-text-tertiary
                    hover:text-text-secondary transition-colors duration-150 motion-reduce:transition-none
                    disabled:opacity-40 cursor-pointer shrink-0"
    >
      <RefreshCw
        size={11}
        className={isLoadingUsage ? 'animate-spin' : ''}
        strokeWidth={2}
      />
    </button>
  );

  const openTerms = () => {
    (window.electronAPI as any)?.openExternal?.(pageUrl('terms', 'mococue-ai-s-paid-service'), { surface: 'api_settings' });
  };

  return (
    <LayoutGroup>
    <div className="space-y-6 animated fadeIn" data-interface-theme={interfaceTheme}>
      {/* ── Free Trial Modal (post-trial) ─────────────── */}
      {showTrialModal && trialState?.active && (
        <FreeTrialModal
          usage={trialState.usage}
          onByok={handleByok}
          onDone={handleTrialDone}
          activeTrialExpiresAt={trialState.active ? trialState.expiresAt : undefined}
        />
      )}

      <AnimatePresence mode="popLayout" initial={false}>
      {trialState?.active && (
        <motion.div
          key="trial-active"
          style={{ width: '100%' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: INK.out, ease: EASE_LEAVE } }}
          transition={{ duration: INK.in, ease: EASE_ENTER, delay: prefersReducedMotion ? 0 : BEAT }}
        >
        <div className="space-y-6">
        <ActiveTrialCard
          expiresAt={trialState.expiresAt}
          onOptions={() => setShowTrialModal(true)}
        />
          {trialState?.active && !trialState.expired && (
            <div>
              <SectionLabel>Usage this trial</SectionLabel>
              <Card>
                <div className="px-4 py-4 space-y-4">
                  <ResourceMeter label="AI Usage" icon={Brain} meter={trialMeter(trialState.usage.ai_tokens ?? 0, trialState.limits?.ai_tokens ?? TRIAL_FALLBACK_LIMITS.ai_tokens, 'tokens')} />
                  <ResourceMeter label="Voice Usage" icon={Mic} meter={trialMeter(Math.round(trialState.usage.stt_seconds / 60), trialState.limits?.stt_minutes ?? TRIAL_FALLBACK_LIMITS.stt_minutes, 'minutes')} />
                  <ResourceMeter label="Research" icon={Search} meter={trialMeter(trialState.usage.search, trialState.limits?.search_requests ?? TRIAL_FALLBACK_LIMITS.search_requests, 'requests')} />
                  {trialState.usage.embedding_tokens !== undefined && trialState.limits?.embedding_tokens ? (
                    <ResourceMeter label="Knowledge Usage" icon={Layers} meter={trialMeter(trialState.usage.embedding_tokens, trialState.limits.embedding_tokens, 'tokens')} />
                  ) : null}
                </div>
              </Card>
            </div>
          )}
        </div>
        </motion.div>
      )}

      {showTrialOffer && (
        <motion.div
          key="trial-offer"
          style={{ width: '100%' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: INK.out, ease: EASE_LEAVE } }}
          transition={{ duration: INK.in, ease: EASE_ENTER, delay: prefersReducedMotion ? 0 : BEAT }}
        >
        {(() => {
          const isClaimed =
            trialState?.expired === true ||
            isTrialClaimedLocally(localStorage);

          if (isClaimed) {
            return null;
          }

          return (
            <div>
              <SectionLabel>Free trial</SectionLabel>
              <Card>
                <div className="px-4 py-4 space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-[15px] font-medium text-text-primary tracking-[-0.01em]">
                        Try the MocoCue AI API free for 30 minutes
                      </p>
                    </div>

                    <button
                      onClick={handleStartTrial}
                      disabled={trialLoading || isClaimed}
                      data-state={trialLoading ? 'saving' : isClaimed ? 'idle' : 'ready'}
                      className={`natively-key-cta shrink-0 h-9 px-5 text-[13px] font-medium select-none flex items-center justify-center gap-2 ${
                        trialLoading ? 'cursor-wait' : isClaimed ? 'cursor-not-allowed' : 'cursor-pointer'
                      }`}
                    >
                    <SwapLabel
                      id={trialLoading ? 'starting' : isClaimed ? 'claimed' : 'start'}
                      sizers={['Start free trial', <span className="flex items-center gap-2"><span className="w-[13px]" /> Starting…</span>]}
                    >
                      {trialLoading ? (
                        <span className="flex items-center gap-2">
                          <Loader2 size={13} className="animate-spin" /> Starting…
                        </span>
                      ) : isClaimed ? (
                        'Already claimed'
                      ) : (
                        'Start free trial'
                      )}
                    </SwapLabel>
                    </button>
                  </div>

                  {trialError && !isClaimed && (
                    <motion.div
                      key={trialError}
                      className="flex items-center gap-2"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: INK.in, ease: EASE_ENTER, delay: prefersReducedMotion ? 0 : BEAT }}
                    >
                      <AlertCircle size={13} className="text-[var(--text-danger)] shrink-0" strokeWidth={2} />
                      <p className="text-[12px] text-[var(--text-danger)]">{trialError}</p>
                    </motion.div>
                  )}
                </div>
              </Card>
            </div>
          );
        })()}
        </motion.div>
      )}
      </AnimatePresence>

      {/* ── Natively key card — one box for either credential type ────── */}
      <div>
        {!isLoading && isSaved && (
          <div className="flex items-center justify-end px-1 mb-2">
              <div className="flex items-center gap-3 shrink-0">
                <span className={`flex items-center gap-1.5 text-[11px] font-medium ${keyPack?.ended ? 'text-amber-500' : 'text-emerald-500'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${keyPack?.ended ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                  {keyPack?.ended ? `${planLabel ?? 'Pack'} ended` : (planLabel ?? 'Connected')}
                </span>
                <button
                  onClick={handleClear}
                  className="flex items-center gap-1 text-[11px] text-text-tertiary hover:text-[var(--text-danger)] transition-colors duration-150 cursor-pointer motion-reduce:transition-none"
                >
                  <Trash2 size={11} strokeWidth={2} />
                  Remove
                </button>
              </div>
          </div>
        )}
        {!isLoading && isSaved && heldPack?.state.held && (() => {
          const usage = heldPack.usage;
          const status = usage?.ok ? packStatus(usage.pack) : null;
          const ended = !usage?.ok || !!status?.ended;
          const name = (usage?.ok && apiPlanLabel(usage.plan)) || 'Pack';
          const label = ended
            ? `${name} ended`
            : status?.secondsLeft != null ? `${name} · ${formatMeetingTime(status.secondsLeft)} left` : name;
          const note = ended ? null : heldPackNote(heldPack.state, { formatDate: fmtDate });
          return (
            <div data-held-pack className="px-1 mb-2 -mt-1">
              <div className="flex items-center justify-end gap-3">
                <span className={`flex items-center gap-1.5 text-[11px] font-medium ${ended ? 'text-amber-500' : heldPack.state.inUse ? 'text-emerald-500' : 'text-text-secondary'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${ended ? 'bg-amber-500' : heldPack.state.inUse ? 'bg-emerald-500' : 'bg-text-tertiary'}`} />
                  {label}
                </span>
                <button
                  onClick={removeHeldPack}
                  className="flex items-center gap-1 text-[11px] text-text-tertiary hover:text-[var(--text-danger)] transition-colors duration-150 cursor-pointer motion-reduce:transition-none"
                >
                  <Trash2 size={11} strokeWidth={2} />
                  Remove
                </button>
              </div>
              {note && <p className="text-[11px] text-text-tertiary leading-snug text-right mt-0.5">{note}</p>}
            </div>
          );
        })()}

        <Card>
          <div className="px-4 py-4 space-y-3">
            <div>
              <div className="flex items-baseline justify-between gap-3">
                <p className="natively-key-sub min-w-0 text-[12px] leading-snug">
                  Activate with a MocoCue AI API key or a MocoCue AI Pro license.
                </p>
                {!isSaved && (
                  <KeyResendLink ref={resendLinkRef} open={resendOpen} onToggle={() => setResendOpen((o) => !o)} />
                )}
              </div>
              {!isSaved && (
                <KeyResendHelp
                  open={resendOpen}
                  onClose={(fromKeyboard) => {
                    setResendOpen(false);
                    if (fromKeyboard) resendLinkRef.current?.focus();
                  }}
                />
              )}
            </div>

            <input
              type="text"
              value={apiKey}
              onChange={(e) => {
                setApiKey(e.target.value);
                setIsSaved(false);
                setError(null);
              }}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
              placeholder="MocoCue AI API key or MocoCue AI Pro license"
              spellCheck={false}
              autoComplete="off"
              data-invalid={error ? 'true' : 'false'}
              ref={keyInputRef}
              className="natively-key-input w-full px-3.5 h-11 text-[13px] font-mono text-text-primary
                            placeholder:text-text-tertiary placeholder:font-sans"
            />

            {error && (
              <motion.div
                key={error}
                className="flex items-center gap-2 text-[12px] text-[var(--text-danger)]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: INK.in, ease: EASE_ENTER, delay: prefersReducedMotion ? 0 : BEAT }}
              >
                <AlertCircle size={13} className="shrink-0" />
                {error}
              </motion.div>
            )}

            {!error && proNotice && (
              <motion.div
                key={proNotice}
                className="flex items-start gap-2 text-[12px] text-[var(--text-secondary)]"
                role="status"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: INK.in, ease: EASE_ENTER, delay: prefersReducedMotion ? 0 : BEAT }}
              >
                <AlertCircle size={13} className="shrink-0 mt-[2px]" />
                {proNotice}
              </motion.div>
            )}
            {!error && proNotice && diagOffer && <DiagnosticReportActions />}

            <button
              onClick={handleSave}
              disabled={isSaving || !isDirty}
              data-state={
                isSaving ? 'saving' : justSaved || justActivatedPro ? 'done' : !isDirty ? 'idle' : 'ready'
              }
              className={`natively-key-cta w-full h-10 text-[13px] font-medium select-none ${
                isSaving
                  ? 'cursor-wait'
                  : justSaved || justActivatedPro
                    ? 'cursor-pointer'
                    : !isDirty
                      ? 'cursor-default'
                      : 'cursor-pointer'
              }`}
            >
              <CtaLabel id={isSaving ? 'saving' : justSaved ? 'saved' : justActivatedPro ? 'pro' : 'activate'}>
              {isSaving ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 size={13} className="animate-spin" />
                  Activating…
                </span>
              ) : justSaved ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle size={13} />
                  Saved
                </span>
              ) : justActivatedPro ? (
                <span className="flex items-center justify-center gap-2">
                  <CheckCircle size={13} />
                  Pro activated
                </span>
              ) : (
                'Activate'
              )}
              </CtaLabel>
            </button>
          </div>
        </Card>

        <p className="text-[11px] text-text-tertiary leading-relaxed mt-2.5 px-1 text-center">
          By activating, you agree to our{' '}
          <span
            onClick={openTerms}
            className="text-text-secondary hover:text-text-primary underline decoration-border-muted underline-offset-[3px] cursor-pointer transition-colors duration-150 motion-reduce:transition-none"
          >
            Terms &amp; Conditions
          </span>
          .
        </p>
      </div>

      {afterKeySection}

      {/* ── Usage card — only for a Natively API key with a confirmed valid plan ── */}
      <AnimatePresence mode="popLayout" initial={false} onExitComplete={() => setUsageData(null)}>
      {isSaved && usageData && (
        <motion.div
          key="api-usage"
          layout="position"
          style={{ width: '100%', contain: 'layout' }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0, transition: { duration: INK.out } } : { opacity: 0, scale: 0.985 }}
          transition={
            prefersReducedMotion
              ? { layout: { duration: 0 }, default: { duration: INK.in, delay: usageDelay(BEAT) } }
              : {
                layout: { duration: SETTLE.activate, ease: EASE_ENTER },
                opacity: { duration: INK.in, ease: EASE_ENTER, delay: usageDelay(BEAT) },
                default: { duration: INK.out, ease: EASE_LEAVE },
              }
          }
        >
          {keyIsPack ? (
            <SectionLabel
              aside={
                <span className="flex items-center gap-2 shrink-0">
                  <span className="text-[11px] text-text-tertiary">
                    {keyPack?.ended && keyPack.endedReason !== 'window_closed'
                      ? 'Ended'
                      : keyPack?.endsAt
                        ? `${keyPack.ended ? 'Ended' : 'Use by'} ${fmtDate(keyPack.endsAt)}`
                        : 'One-time pack'}
                  </span>
                  {usageRefreshButton}
                </span>
              }
            >
              Pack usage
            </SectionLabel>
          ) : (
          <SectionLabel
            aside={
              <span className="flex items-center gap-2 shrink-0">
                <span className="text-[11px] text-text-tertiary">
                  Resets {fmtDate(usageData.quota.resets_at)}
                  {usageData.billing_period === 'yearly' && ' · renews yearly'}
                </span>
                {usageRefreshButton}
              </span>
            }
          >
            Usage this month
          </SectionLabel>
          )}

          <Card>
            <div className="px-4 py-4 space-y-4">
              {keyIsPack && keyPack && <PackMeetingTime status={keyPack} />}
              <ResourceMeter label="AI Usage" icon={Brain} meter={usageData.quota.ai} percentOnly />
              <KnowledgeUsage knowledge={usageData.quota.knowledge} percentOnly />
              <ResourceMeter label="Voice Usage" icon={Mic} meter={usageData.quota.voice} percentOnly />
              <ResourceMeter label="Research" icon={Search} meter={usageData.quota.research} percentOnly />
            </div>
          </Card>
          {(() => {
            const line = carryLine(usageData.carry, { formatNumber: formatCompact, formatDate: fmtDate });
            return line ? <p data-carry-line className="text-[11px] text-text-tertiary px-1 mt-2 leading-snug">{line}</p> : null;
          })()}
        </motion.div>
      )}
      </AnimatePresence>
    </div>
    </LayoutGroup>
  );
};
