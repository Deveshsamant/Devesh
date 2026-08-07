import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { PREMIUM_THEMES, prefetchPremiumTheme } from '../config/themes';
import { usePremiumActions, usePremiumState, useQuality } from '../context/PremiumContext';
import { Segmented, Slider, Toggle } from './controls';
import './ControlCenter.css';

const TIER_OPTIONS = [
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Med' },
  { value: 'high', label: 'High' },
  { value: 'ultra', label: 'Ultra' },
];

const AUTO_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'on', label: 'On' },
  { value: 'off', label: 'Off' },
];

const SHADOW_OPTIONS = [
  { value: 'auto', label: 'Auto' },
  { value: 'off', label: 'Off' },
  { value: 'on', label: 'On' },
  { value: 'high', label: 'High' },
];

/**
 * Premium Theme Control Center.
 *
 * Rendered in a portal on document.body so it sits above whatever z-index
 * choreography the active theme is doing, and so a theme's own stacking context
 * can never trap it. Owns the theme gallery, the mode switch back to Regular,
 * and every graphics setting.
 */
const ControlCenter = ({ open, onClose, onExitPremium }) => {
  const { themeId, settings, detectedTier, webglAvailable } = usePremiumState();
  const { setThemeId, updateSetting, resetSettings } = usePremiumActions();
  const quality = useQuality();
  const [tab, setTab] = useState('themes');
  const panelRef = useRef(null);
  const previouslyFocused = useRef(null);

  // Focus management: remember what had focus, move into the panel, restore on
  // close. Without this a keyboard user is dumped at the top of the document.
  useEffect(() => {
    if (!open) return undefined;
    previouslyFocused.current = document.activeElement;
    const node = panelRef.current;
    const first = node?.querySelector('button, [href], input, select, textarea');
    first?.focus();

    return () => {
      const target = previouslyFocused.current;
      if (target && typeof target.focus === 'function') target.focus();
    };
  }, [open]);

  // Escape to close, and trap Tab inside the panel while it is open.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        onClose();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusables = panelRef.current?.querySelectorAll(
        'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])'
      );
      if (!focusables || focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    document.addEventListener('keydown', onKey, true);
    return () => document.removeEventListener('keydown', onKey, true);
  }, [open, onClose]);

  // Lock body scroll behind the panel without causing a layout shift when the
  // scrollbar disappears.
  useEffect(() => {
    if (!open) return undefined;
    const { body } = document;
    const previousOverflow = body.style.overflow;
    const previousPadding = body.style.paddingRight;
    const scrollbar = window.innerWidth - document.documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      body.style.overflow = previousOverflow;
      body.style.paddingRight = previousPadding;
    };
  }, [open]);

  const handleThemeSelect = useCallback(
    (id) => {
      setThemeId(id);
    },
    [setThemeId]
  );

  if (typeof document === 'undefined') return null;

  const explicitTierDisabled = settings.autoDetect || settings.performanceMode || settings.ultraMode;

  return createPortal(
    <div className={`pv-cc${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <button
        type="button"
        className="pv-cc__scrim"
        aria-label="Close control center"
        tabIndex={open ? 0 : -1}
        onClick={onClose}
      />
      <aside
        ref={panelRef}
        className="pv-cc__panel"
        role="dialog"
        aria-modal="true"
        aria-label="Premium theme control center"
      >
        <header className="pv-cc__header">
          <div>
            <p className="pv-cc__eyebrow">Premium</p>
            <h2 className="pv-cc__title">Control Center</h2>
          </div>
          <button type="button" className="pv-cc__close" onClick={onClose} aria-label="Close">
            <span aria-hidden="true">×</span>
          </button>
        </header>

        <div className="pv-cc__tabs" role="tablist" aria-label="Control center sections">
          {[
            { id: 'themes', label: 'Themes' },
            { id: 'graphics', label: 'Graphics' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              id={`pv-cc-tab-${item.id}`}
              aria-selected={tab === item.id}
              aria-controls={`pv-cc-panel-${item.id}`}
              className={`pv-cc__tab${tab === item.id ? ' is-active' : ''}`}
              onClick={() => setTab(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>

        <div className="pv-cc__body">
          {tab === 'themes' && (
            <section
              id="pv-cc-panel-themes"
              role="tabpanel"
              aria-labelledby="pv-cc-tab-themes"
              className="pv-cc__section"
            >
              <p className="pv-cc__note">
                Ten complete redesigns. Each one changes layout, navigation, motion and 3D —
                not just colour.
              </p>
              <ul className="pv-cc__themes">
                {PREMIUM_THEMES.map((theme) => (
                  <li key={theme.id}>
                    <button
                      type="button"
                      className={`pv-cc__theme${themeId === theme.id ? ' is-active' : ''}`}
                      onClick={() => handleThemeSelect(theme.id)}
                      onMouseEnter={() => prefetchPremiumTheme(theme.id)}
                      onFocus={() => prefetchPremiumTheme(theme.id)}
                      aria-pressed={themeId === theme.id}
                    >
                      <span
                        className="pv-cc__theme-swatch"
                        style={{ background: theme.preview }}
                        aria-hidden="true"
                      />
                      <span className="pv-cc__theme-copy">
                        <span className="pv-cc__theme-name">{theme.name}</span>
                        <span className="pv-cc__theme-tagline">{theme.tagline}</span>
                        <span className="pv-cc__theme-desc">{theme.description}</span>
                      </span>
                      {themeId === theme.id && (
                        <span className="pv-cc__theme-active" aria-hidden="true">
                          Active
                        </span>
                      )}
                    </button>
                  </li>
                ))}
              </ul>

              <button type="button" className="pv-cc__exit" onClick={onExitPremium}>
                Back to Regular Themes
              </button>
              <p className="pv-cc__note pv-cc__note--quiet">
                Your original 30 themes are untouched and exactly where you left them.
              </p>
            </section>
          )}

          {tab === 'graphics' && (
            <section
              id="pv-cc-panel-graphics"
              role="tabpanel"
              aria-labelledby="pv-cc-tab-graphics"
              className="pv-cc__section"
            >
              {!webglAvailable && (
                <p className="pv-cc__warning" role="status">
                  WebGL is unavailable in this browser, so 3D scenes are disabled. Themes fall
                  back to their CSS presentation.
                </p>
              )}

              <Toggle
                label="Auto-detect hardware"
                hint={`Detected: ${detectedTier}. Running: ${quality.tier}.`}
                checked={settings.autoDetect}
                disabled={settings.performanceMode || settings.ultraMode}
                onChange={(value) => updateSetting('autoDetect', value)}
              />

              <Segmented
                label="Graphics quality"
                hint={explicitTierDisabled ? 'Controlled by auto-detect or a mode below.' : undefined}
                value={settings.tier}
                options={TIER_OPTIONS}
                disabled={explicitTierDisabled}
                onChange={(value) => updateSetting('tier', value)}
              />

              <Slider
                label="Animation speed"
                value={settings.animationSpeed}
                min={0}
                max={2}
                step={0.05}
                onChange={(value) => updateSetting('animationSpeed', value)}
                format={(v) => (v === 0 ? 'Paused' : `${v.toFixed(2)}×`)}
                hint="Scales every transition, scene animation and scroll effect."
              />

              <Slider
                label="Particle density"
                value={settings.particleDensity}
                min={0}
                max={2}
                step={0.05}
                onChange={(value) => updateSetting('particleDensity', value)}
              />

              <Segmented
                label="Shadow quality"
                value={settings.shadowQuality}
                options={SHADOW_OPTIONS}
                onChange={(value) => updateSetting('shadowQuality', value)}
              />

              <Segmented
                label="Reflections"
                value={settings.reflectionQuality}
                options={AUTO_OPTIONS}
                onChange={(value) => updateSetting('reflectionQuality', value)}
              />

              <Segmented
                label="Bloom"
                value={settings.bloom}
                options={AUTO_OPTIONS}
                onChange={(value) => updateSetting('bloom', value)}
              />

              <Segmented
                label="Cursor effects"
                value={settings.cursorEffects}
                options={AUTO_OPTIONS}
                onChange={(value) => updateSetting('cursorEffects', value)}
              />

              <Segmented
                label="Ambient effects"
                value={settings.ambientEffects}
                options={AUTO_OPTIONS}
                onChange={(value) => updateSetting('ambientEffects', value)}
              />

              <div className="pv-cc__divider" role="presentation" />

              <Toggle
                label="Performance mode"
                hint="Forces the low tier: no bloom, no shadows, minimal particles."
                checked={settings.performanceMode}
                onChange={(value) => updateSetting('performanceMode', value)}
              />

              <Toggle
                label="Ultra mode"
                hint="Forces maximum quality regardless of detected hardware."
                checked={settings.ultraMode}
                onChange={(value) => updateSetting('ultraMode', value)}
              />

              <Toggle
                label="Reduce motion"
                hint="Overrides your system setting for this site."
                checked={settings.reducedMotion === true}
                onChange={(value) => updateSetting('reducedMotion', value ? true : 'auto')}
              />

              <button type="button" className="pv-cc__reset" onClick={resetSettings}>
                Reset to defaults
              </button>
            </section>
          )}
        </div>
      </aside>
    </div>,
    document.body
  );
};

export default ControlCenter;
