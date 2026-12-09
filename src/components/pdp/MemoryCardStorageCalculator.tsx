import { useEffect, useMemo, useState } from 'react';
import { motion, useReducedMotion } from 'motion/react';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  ChevronDown,
  Clock,
  HardDrive,
} from 'lucide-react';
import { Product } from '../../data/products';
import {
  buildCalculatorCameraOptions,
  calculateContinuousRecordingEstimate,
  CameraStorageProfile,
  DEFAULT_CARD_CAPACITY_GB,
  detectCameraStorageProfile,
  EZVIZ_CALCULATOR_PRESETS,
  MEMORY_CARD_CAPACITIES,
  MemoryCardCapacityGb,
  MOTION_DETECTION_MULTIPLIER,
  RecordingMode,
} from '../../utils/storageCalculatorLogic';
import { SPRING_SNAPPY } from '../MotionPrimitives';

export interface MemoryCardStorageCalculatorProps {
  /**
   * When provided (e.g. on ProductDetailPage), the calculator automatically
   * detects this camera's bitrate, resolution tier, and max microSD capacity.
   */
  product?: Product | null;
  /**
   * Optional list of storefront catalog products so users can also test other
   * EZVIZ models in the dropdown without leaving the page.
   */
  catalogProducts?: readonly Product[];
  /**
   * Optional callback to jump directly to the Memory Cards shop section.
   */
  onBrowseMemoryCards?: () => void;
  /**
   * Optional initial card capacity override. Defaults to 128 GB.
   */
  initialCapacityGb?: MemoryCardCapacityGb;
}

export function MemoryCardStorageCalculator({
  product = null,
  catalogProducts = [],
  onBrowseMemoryCards,
  initialCapacityGb = DEFAULT_CARD_CAPACITY_GB,
}: MemoryCardStorageCalculatorProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());

  const productIdentityKey = product
    ? `${product.id}::${product.shopifyHandle ?? ''}`
    : 'standalone';

  const autoDetectedProfile = useMemo<CameraStorageProfile | null>(
    () => (product ? detectCameraStorageProfile(product) : null),
    [product]
  );

  const cameraOptions = useMemo<CameraStorageProfile[]>(() => {
    const built = buildCalculatorCameraOptions(catalogProducts, product);
    return built.length > 0 ? built : [...EZVIZ_CALCULATOR_PRESETS];
  }, [catalogProducts, product]);

  const [selectedModelId, setSelectedModelId] = useState<string>(
    () => autoDetectedProfile?.id ?? cameraOptions[0]?.id ?? ''
  );
  const [selectedCapacityGb, setSelectedCapacityGb] =
    useState<MemoryCardCapacityGb>(initialCapacityGb);
  const [recordingMode, setRecordingMode] =
    useState<RecordingMode>('continuous');

  // Reset and recalculate whenever the route/product changes (tracked by ID/handle)
  useEffect(() => {
    if (autoDetectedProfile) {
      setSelectedModelId(autoDetectedProfile.id);
      setRecordingMode('continuous');
      setSelectedCapacityGb(
        initialCapacityGb > autoDetectedProfile.maxSupportedCapacityGb
          ? autoDetectedProfile.maxSupportedCapacityGb
          : initialCapacityGb
      );
    } else if (cameraOptions.length > 0) {
      setSelectedModelId(cameraOptions[0].id);
      setRecordingMode('continuous');
      setSelectedCapacityGb(initialCapacityGb);
    }
    // Intentionally keyed on productIdentityKey & initialCapacityGb so manual
    // dropdown overrides stay selected until the user navigates to a new product.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productIdentityKey, initialCapacityGb]);

  const activeProfile = useMemo<CameraStorageProfile>(() => {
    if (autoDetectedProfile && selectedModelId === autoDetectedProfile.id) {
      return autoDetectedProfile;
    }
    const matched = cameraOptions.find((opt) => opt.id === selectedModelId);
    return matched ?? autoDetectedProfile ?? EZVIZ_CALCULATOR_PRESETS[1];
  }, [cameraOptions, selectedModelId, autoDetectedProfile]);

  const activeEstimate = useMemo(
    () =>
      calculateContinuousRecordingEstimate({
        bitrateMbps: activeProfile.bitrateMbps,
        capacityGb: selectedCapacityGb,
        maxSupportedCapacityGb: activeProfile.maxSupportedCapacityGb,
        recordingMode,
      }),
    [activeProfile, selectedCapacityGb, recordingMode]
  );

  const allCapacityEstimates = useMemo(
    () =>
      MEMORY_CARD_CAPACITIES.map((cap) =>
        calculateContinuousRecordingEstimate({
          bitrateMbps: activeProfile.bitrateMbps,
          capacityGb: cap,
          maxSupportedCapacityGb: activeProfile.maxSupportedCapacityGb,
          recordingMode,
        })
      ),
    [activeProfile, recordingMode]
  );

  const maxSupportedDays = useMemo(() => {
    const supported = allCapacityEstimates.filter((e) => !e.exceedsMaxSupported);
    const highest = supported[supported.length - 1] ?? activeEstimate;
    return Math.max(1, highest.totalDays);
  }, [allCapacityEstimates, activeEstimate]);

  const isUsingDetectedCamera = Boolean(
    autoDetectedProfile && activeProfile.id === autoDetectedProfile.id
  );
  const isMotionMode = recordingMode === 'motion';

  return (
    <section
      aria-labelledby="storage-calculator-heading"
      data-testid="memory-card-storage-calculator"
      className="rounded-[28px] border border-white/[0.1] bg-[#0A1120]/76 p-6 shadow-[0_28px_72px_-28px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.08)] backdrop-blur-2xl sm:p-8 lg:p-10"
    >
      {/* Top Header Row */}
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-6 lg:flex-row lg:items-end">
        <div className="max-w-2xl">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-cyan-300/90">
            <HardDrive className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="font-medium">
              EZVIZ MicroSD Recording Estimator
            </span>
            <span aria-hidden="true" className="text-slate-600">
              ·
            </span>
            <span
              data-testid="storage-calc-detected-tier"
              className="font-medium text-cyan-200"
            >
              Calculated for: {activeProfile.detectedTierLabel}
            </span>
          </div>

          <h2
            id="storage-calculator-heading"
            className="mt-2 font-serif-editorial text-2xl font-light leading-[1.12] tracking-[-0.02em] text-white text-balance sm:text-[32px]"
          >
            Memory Card Storage{' '}
            <span className="text-slate-400">Calculator</span>
          </h2>

          <p className="mt-2 text-xs leading-relaxed text-slate-400 sm:text-sm">
            {isUsingDetectedCamera
              ? `Dynamically calibrated for ${activeProfile.modelName} at ${activeProfile.bitrateMbps.toFixed(1)} Mbps (${activeEstimate.continuousGbPerDay.toFixed(0)} GB/day continuous). Choose a card size and recording mode below.`
              : 'Select an EZVIZ camera model, recording mode, and microSD card capacity to estimate storage duration.'}
          </p>
        </div>

        {/* Auto-Detected / Selected Bitrate Metadata Summary */}
        <div
          data-testid="storage-calc-detected-meta"
          className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-300 tabular-nums lg:justify-end"
        >
          <span className="font-medium text-cyan-200">
            {isUsingDetectedCamera ? 'Auto-Detected' : 'Selected Model'}
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span data-testid="storage-calc-bitrate">
            {activeProfile.bitrateMbps.toFixed(1)} Mbps H.265
          </span>
          <span aria-hidden="true" className="text-slate-600">
            ·
          </span>
          <span>Max {activeProfile.maxSupportedCapacityGb} GB Slot</span>
        </div>
      </div>

      {/* Main 2-Column Interactive Layout */}
      <div className="mt-7 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
        {/* LEFT COLUMN: Controls (Camera Model + Recording Mode + MicroSD Capacity Selector) */}
        <div className="space-y-6 lg:col-span-7">
          {/* Camera Model Selector */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <label
                htmlFor="ezviz-storage-camera-select"
                className="text-xs font-medium text-slate-300"
              >
                EZVIZ Camera Model
              </label>
              <span className="text-xs text-slate-400">
                {activeProfile.resolutionLabel}
              </span>
            </div>

            <div className="relative mt-2">
              <select
                id="ezviz-storage-camera-select"
                data-testid="storage-calc-model-select"
                value={activeProfile.id}
                onChange={(e) => setSelectedModelId(e.target.value)}
                className="h-11 w-full appearance-none rounded-2xl border border-white/[0.12] bg-[#05080F]/90 pl-4 pr-10 text-sm font-medium text-white transition-colors hover:border-white/25 focus:border-cyan-300/70 focus:outline-none"
              >
                {cameraOptions.map((option) => (
                  <option
                    key={option.id}
                    value={option.id}
                    className="bg-[#070D19] text-white"
                  >
                    {option.modelName} — {option.bitrateMbps.toFixed(1)} Mbps
                    {autoDetectedProfile && option.id === autoDetectedProfile.id
                      ? ' (Current Camera)'
                      : ''}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                aria-hidden="true"
              />
            </div>

            {autoDetectedProfile && !isUsingDetectedCamera ? (
              <button
                type="button"
                onClick={() => setSelectedModelId(autoDetectedProfile.id)}
                className="mt-2 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-200"
              >
                Reset to {autoDetectedProfile.modelName}
              </button>
            ) : null}
          </div>

          {/* Recording Mode Segmented Toggle: 24/7 Continuous vs Motion Detection (Smart) */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span
                id="storage-mode-group-label"
                className="text-xs font-medium text-slate-300"
              >
                Recording Mode
              </span>
              <span className="text-xs text-slate-400 tabular-nums">
                {isMotionMode
                  ? `${MOTION_DETECTION_MULTIPLIER}× longer retention on smart events`
                  : 'Non-stop 24-hour loop recording'}
              </span>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="storage-mode-group-label"
              className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2"
            >
              <motion.button
                type="button"
                role="radio"
                aria-checked={!isMotionMode}
                data-testid="storage-mode-continuous"
                onClick={() => setRecordingMode('continuous')}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={SPRING_SNAPPY}
                className={`flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                  !isMotionMode
                    ? 'border-cyan-300/75 bg-cyan-400/16 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.55),inset_0_1px_0_rgba(165,243,252,0.28)]'
                    : 'border-white/[0.1] bg-[#05080F]/70 text-slate-300 hover:border-white/25 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Clock
                    className={`h-4 w-4 shrink-0 ${
                      !isMotionMode ? 'text-cyan-300' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="flex flex-col">
                    <span className="text-xs font-semibold sm:text-sm">
                      24/7 Continuous
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      Full-time recording
                    </span>
                  </span>
                </span>
                <span
                  className={`font-mono text-[11px] font-medium tabular-nums ${
                    !isMotionMode ? 'text-cyan-200' : 'text-slate-500'
                  }`}
                >
                  1×
                </span>
              </motion.button>

              <motion.button
                type="button"
                role="radio"
                aria-checked={isMotionMode}
                data-testid="storage-mode-motion"
                onClick={() => setRecordingMode('motion')}
                whileTap={prefersReducedMotion ? undefined : { scale: 0.98 }}
                transition={SPRING_SNAPPY}
                className={`flex min-h-[52px] items-center justify-between gap-3 rounded-2xl border px-4 py-2.5 text-left transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                  isMotionMode
                    ? 'border-cyan-300/75 bg-cyan-400/16 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.55),inset_0_1px_0_rgba(165,243,252,0.28)]'
                    : 'border-white/[0.1] bg-[#05080F]/70 text-slate-300 hover:border-white/25 hover:bg-white/[0.05] hover:text-white'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Activity
                    className={`h-4 w-4 shrink-0 ${
                      isMotionMode ? 'text-cyan-300' : 'text-slate-500'
                    }`}
                    aria-hidden="true"
                  />
                  <span className="flex flex-col">
                    <span className="text-xs font-semibold sm:text-sm">
                      Motion Detection (Smart)
                    </span>
                    <span className="text-[10.5px] text-slate-400">
                      AI person &amp; activity alerts
                    </span>
                  </span>
                </span>
                <span
                  className={`font-mono text-[11px] font-medium tabular-nums ${
                    isMotionMode ? 'text-cyan-200' : 'text-slate-500'
                  }`}
                >
                  {MOTION_DETECTION_MULTIPLIER}×
                </span>
              </motion.button>
            </div>
          </div>

          {/* MicroSD Card Capacity Segmented Selector */}
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span
                id="storage-capacity-group-label"
                className="text-xs font-medium text-slate-300"
              >
                MicroSD Card Capacity
              </span>
              <span className="text-xs text-slate-400 tabular-nums">
                Recommended: {activeEstimate.recommendedCapacityGb} GB for ~7+
                day loop
              </span>
            </div>

            <div
              role="radiogroup"
              aria-labelledby="storage-capacity-group-label"
              className="mt-2.5 grid grid-cols-3 gap-2 sm:grid-cols-5"
            >
              {MEMORY_CARD_CAPACITIES.map((capacityGb) => {
                const isSelected = selectedCapacityGb === capacityGb;
                const isRecommended =
                  activeEstimate.recommendedCapacityGb === capacityGb;
                const exceedsSlot =
                  capacityGb > activeProfile.maxSupportedCapacityGb;

                return (
                  <motion.button
                    key={capacityGb}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    data-testid={`storage-cap-${capacityGb}`}
                    onClick={() => setSelectedCapacityGb(capacityGb)}
                    whileTap={
                      prefersReducedMotion ? undefined : { scale: 0.96 }
                    }
                    transition={SPRING_SNAPPY}
                    className={`relative flex min-h-[54px] flex-col items-center justify-center rounded-2xl border px-2.5 py-2 text-center transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 ${
                      isSelected
                        ? 'border-cyan-300/75 bg-cyan-400/16 text-white shadow-[0_0_24px_-8px_rgba(34,211,238,0.6),inset_0_1px_0_rgba(165,243,252,0.28)]'
                        : 'border-white/[0.1] bg-[#05080F]/70 text-slate-300 hover:border-white/25 hover:bg-white/[0.05] hover:text-white'
                    } ${exceedsSlot ? 'opacity-65' : ''}`}
                  >
                    <span className="text-sm font-semibold tabular-nums whitespace-nowrap">
                      {capacityGb} GB
                    </span>
                    <span
                      className={`mt-0.5 text-[10px] whitespace-nowrap ${
                        exceedsSlot
                          ? 'text-amber-300/90'
                          : isRecommended
                          ? 'text-cyan-300'
                          : 'text-slate-500'
                      }`}
                    >
                      {exceedsSlot
                        ? 'Above max'
                        : isRecommended
                        ? 'Best fit'
                        : 'Class 10'}
                    </span>
                  </motion.button>
                );
              })}
            </div>
          </div>

          {/* Capacity Comparison Scale Bar */}
          <div className="border-t border-white/[0.08] pt-5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
              <span>
                {isMotionMode
                  ? 'Retention Comparison (Motion Detection · 3×)'
                  : 'Retention Comparison (24/7 Continuous)'}
              </span>
              <span className="tabular-nums">{activeProfile.codecLabel}</span>
            </div>

            <div className="mt-3 space-y-2.5">
              {allCapacityEstimates.map((entry) => {
                const isSelected = entry.capacityGb === selectedCapacityGb;
                const widthPct = Math.min(
                  100,
                  Math.max(
                    6,
                    Math.round((entry.totalDays / maxSupportedDays) * 100)
                  )
                );
                return (
                  <button
                    key={entry.capacityGb}
                    type="button"
                    onClick={() => setSelectedCapacityGb(entry.capacityGb)}
                    className={`group flex w-full items-center gap-3 rounded-xl px-2 py-1 text-left transition-colors ${
                      isSelected ? 'bg-white/[0.04]' : 'hover:bg-white/[0.02]'
                    }`}
                  >
                    <span
                      className={`w-12 shrink-0 text-xs font-medium tabular-nums ${
                        isSelected ? 'text-white' : 'text-slate-400'
                      }`}
                    >
                      {entry.capacityGb} GB
                    </span>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-white/[0.07]">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${
                          entry.exceedsMaxSupported
                            ? 'bg-amber-400/55'
                            : isSelected
                            ? 'bg-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.7)]'
                            : 'bg-cyan-400/35 group-hover:bg-cyan-300/55'
                        }`}
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                    <span
                      className={`w-20 shrink-0 text-right text-xs tabular-nums ${
                        entry.exceedsMaxSupported
                          ? 'text-amber-300/90'
                          : isSelected
                          ? 'font-semibold text-cyan-200'
                          : 'text-slate-400'
                      }`}
                    >
                      {entry.formattedDays}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Primary Result Readout */}
        <div className="flex flex-col justify-between rounded-2xl border border-white/[0.09] bg-[#05080F]/82 p-6 lg:col-span-5">
          <div>
            <p className="text-xs font-medium text-slate-400">
              {isMotionMode
                ? 'Estimated Motion Detection (Smart) Recording'
                : 'Estimated 24/7 Continuous Recording'}
            </p>

            <div className="mt-3 flex items-baseline gap-3">
              <motion.span
                key={`${activeProfile.id}-${selectedCapacityGb}-${recordingMode}`}
                data-testid="storage-calc-result-days"
                initial={prefersReducedMotion ? false : { opacity: 0.55, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="font-serif-editorial text-5xl font-light tracking-[-0.03em] text-white tabular-nums sm:text-[54px]"
              >
                {activeEstimate.formattedDays}
              </motion.span>
            </div>

            <p
              data-testid="storage-calc-result-hours"
              className="mt-1.5 text-sm text-cyan-200/90 tabular-nums"
            >
              {isMotionMode
                ? `Approx. ${activeEstimate.totalHours.toLocaleString('en-LK')} hours (${activeEstimate.formattedDurationShort}) with 3× Smart Motion savings`
                : `Approx. ${activeEstimate.totalHours.toLocaleString('en-LK')} hours (${activeEstimate.formattedDurationShort}) of non-stop footage`}
            </p>

            {activeEstimate.exceedsMaxSupported ? (
              <div
                role="alert"
                data-testid="storage-calc-max-warning"
                className="mt-4 flex items-start gap-2.5 rounded-xl border border-amber-400/35 bg-amber-500/10 px-3.5 py-2.5 text-xs leading-relaxed text-amber-200"
              >
                <AlertTriangle
                  className="mt-0.5 h-4 w-4 shrink-0 text-amber-300"
                  aria-hidden="true"
                />
                <span>
                  This model supports microSD cards up to{' '}
                  <strong>{activeProfile.maxSupportedCapacityGb} GB</strong>.
                  Choose {activeProfile.maxSupportedCapacityGb} GB or smaller for
                  guaranteed compatibility.
                </span>
              </div>
            ) : null}

            {/* Crisp Hairline-Separated Metric Rows */}
            <dl className="mt-6 divide-y divide-white/[0.07] border-t border-white/[0.08] text-xs">
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-400">Calculated For</dt>
                <dd className="text-right font-medium text-cyan-200 whitespace-nowrap">
                  {activeProfile.detectedTierLabel}
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-400">Detected Stream Bitrate</dt>
                <dd className="text-right font-mono font-medium text-white tabular-nums whitespace-nowrap">
                  {activeEstimate.bitrateMbps.toFixed(1)} Mbps
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-400">
                  {isMotionMode
                    ? 'Est. Daily Storage (Smart)'
                    : 'Daily Storage Usage'}
                </dt>
                <dd
                  data-testid="storage-calc-gb-per-day"
                  className="text-right font-mono font-medium text-white tabular-nums whitespace-nowrap"
                >
                  {activeEstimate.gbPerDay.toFixed(1)} GB / day
                  <span className="hidden sm:inline text-slate-400">
                    {' '}
                    ({activeEstimate.gbPerHour.toFixed(2)} GB/hr)
                  </span>
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-400">Usable Card Space (~90%)</dt>
                <dd
                  data-testid="storage-calc-usable-gb"
                  className="text-right font-mono font-medium text-white tabular-nums whitespace-nowrap"
                >
                  {activeEstimate.usableCapacityGb.toFixed(1)} GB of{' '}
                  {activeEstimate.capacityGb} GB
                </dd>
              </div>
              <div className="flex items-center justify-between gap-4 py-3">
                <dt className="text-slate-400">Loop Recording</dt>
                <dd className="text-right font-medium text-slate-200">
                  Auto-overwrite when full
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-5 border-t border-white/[0.08] pt-4">
            <p className="text-[11px] leading-relaxed text-slate-400">
              {isMotionMode
                ? 'Motion Detection (Smart) estimates ~3× longer retention assuming typical residential or office activity (~8 hrs/day of recorded events).'
                : 'Based on EZVIZ H.265 compression with 90% usable card space. Switch to Motion Detection (Smart) above to see ~3× extended retention.'}
            </p>

            {onBrowseMemoryCards ? (
              <button
                type="button"
                data-testid="storage-calc-shop-cards-btn"
                onClick={onBrowseMemoryCards}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full border border-cyan-300/50 bg-cyan-400/12 px-5 text-xs font-semibold text-white transition-colors hover:border-cyan-200 hover:bg-cyan-300 hover:text-[#05080F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-300 whitespace-nowrap"
              >
                <span>Shop Kingston &amp; Lexar Memory Cards</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : null}
          </div>
        </div>
      </div>
    </section>
  );
}
