/**
 * app.js - ham-radio-doctor client-side diagnostic controller and plotter
 * Public Domain (CC0 1.0 Universal) — Loren (@lorenhey)
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var engine = window.HamDoctorEngine;
  if (!engine) {
    console.error('HamDoctorEngine not found.');
    return;
  }

  // --- Helpers ---
  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatSigned(val, decimals) {
    var threshold = Math.pow(10, -(decimals + 1));
    var clean = Math.abs(val) < threshold ? 0 : val;
    return (clean >= 0 ? '+' : '') + clean.toFixed(decimals);
  }

  function getResolvedTheme() {
    var forced = document.documentElement.getAttribute('data-theme');
    if (forced === 'dark' || forced === 'light') return forced;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  }

  function getPlotPalette() {
    if (getResolvedTheme() === 'dark') {
      return {
        bg: '#000000',
        ink: '#ffffff',
        muted: '#b0b0b0',
        grid: '#2b2b2b',
        axis: '#666666',
        primary: '#6da8ff',
        secondary: '#b0b0b0',
        fault: '#ff6666',
        bar: '#cccccc'
      };
    }
    return {
      bg: '#ffffff',
      ink: '#000000',
      muted: '#4a4a4a',
      grid: '#dfdfdf',
      axis: '#767676',
      primary: '#003d99',
      secondary: '#666666',
      fault: '#b00000',
      bar: '#222222'
    };
  }

  // --- Theme Switcher (System / Dark / Light, default System) ---
  var themeButtons = document.querySelectorAll('[data-theme-choice]');

  function applyThemeMode(mode, persist) {
    var valid = mode === 'dark' || mode === 'light' ? mode : 'system';
    document.documentElement.setAttribute('data-theme-mode', valid);
    if (valid === 'system') {
      document.documentElement.removeAttribute('data-theme');
    } else {
      document.documentElement.setAttribute('data-theme', valid);
    }

    if (persist) {
      try {
        if (valid === 'system') localStorage.removeItem('hrd-theme');
        else localStorage.setItem('hrd-theme', valid);
      } catch (e) {
        // Storage unavailable; continue with in-memory theme state.
      }
    }

    themeButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-theme-choice') === valid;
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    });

    redrawCurrentCharts();
  }

  themeButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyThemeMode(btn.getAttribute('data-theme-choice'), true);
    });
  });

  if (window.matchMedia) {
    var mq = window.matchMedia('(prefers-color-scheme: dark)');
    var onSchemeChange = function () {
      if (document.documentElement.getAttribute('data-theme-mode') === 'system') {
        redrawCurrentCharts();
      }
    };
    if (mq.addEventListener) mq.addEventListener('change', onSchemeChange);
    else if (mq.addListener) mq.addListener(onSchemeChange);
  }

  // --- Global Session State ---
  var SNAPSHOT_FIELDS = [
    { key: 'rigModel', label: 'Transceiver Model' },
    { key: 'audioTxDevice', label: 'TX Audio Device' },
    { key: 'audioRxDevice', label: 'RX Audio Device' },
    { key: 'sampleRate', label: 'Audio Sample Rate' },
    { key: 'antenna', label: 'Selected Antenna' },
    { key: 'feedline', label: 'Feedline' },
    { key: 'tunerActive', label: 'Internal/External Tuner' },
    { key: 'catBaud', label: 'CAT Interface Baud' },
    { key: 'clockSynced', label: 'System NTP Clock Sync' }
  ];

  var state = {
    activeTab: 'overview',
    rf: {
      pf: 100,
      pr: 1.8,
      calc: null
    },
    antenna: {
      preset: 'dipole_40m',
      customFileName: null,
      customText: null,
      sweep: null,
      baselineSweep: null,
      comparison: null
    },
    audio: {
      preset: 'clean',
      customFileName: null,
      customSamples: null,
      customSampleRate: null,
      samples: null,
      analysis: null
    },
    rfi: {
      preset: 'clean_no_rfi',
      analysis: null
    },
    timing: {
      preset: 'normal',
      customDt: null,
      dtList: [0.04, -0.02, 0.08, 0.01, -0.05, 0.03, 0.02],
      analysis: null
    },
    ppm: {
      measuredHz: 10000030,
      refHz: 10000000,
      calc: null
    },
    stationDiff: {
      scenario: 'no_change',
      baseline: null,
      current: null,
      diff: null
    },
    ladder: null
  };

  // --- Navigation & Chain Block Jumps ---
  var tabButtons = document.querySelectorAll('.nav-tab');
  var tabPanes = document.querySelectorAll('.tab-pane');

  function activateTab(target) {
    tabButtons.forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-tab') === target);
    });
    tabPanes.forEach(function (p) {
      p.classList.toggle('active', p.id === 'pane-' + target);
    });
    state.activeTab = target;
    if (target === 'report') updateReportDisplay();
    redrawCurrentCharts();
  }

  tabButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      activateTab(btn.getAttribute('data-tab'));
    });
  });

  document.querySelectorAll('[data-jump]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      activateTab(btn.getAttribute('data-jump'));
    });
  });

  // --- 1. RF & SWR Controls ---
  var inputPf = document.getElementById('input-pf');
  var inputPr = document.getElementById('input-pr');
  var rangePf = document.getElementById('range-pf');
  var rangePr = document.getElementById('range-pr');

  function updateRfState() {
    var pf = parseFloat(inputPf.value);
    var pr = parseFloat(inputPr.value);
    if (isNaN(pf)) pf = 0;
    if (isNaN(pr)) pr = 0;

    state.rf.pf = pf;
    state.rf.pr = pr;
    state.rf.calc = engine.calculateSWR(pf, pr);

    var calc = state.rf.calc;
    document.getElementById('val-swr').textContent = calc.valid ? (calc.swr === Infinity ? '∞' : calc.swr.toFixed(2)) : 'INVALID';
    document.getElementById('val-rl').textContent = calc.valid ? (calc.returnLossDb === Infinity ? '> 40.0' : calc.returnLossDb.toFixed(1)) : '--';
    document.getElementById('val-ml').textContent = calc.valid ? (calc.mismatchLossDb === Infinity ? '∞' : calc.mismatchLossDb.toFixed(2)) : '--';
    document.getElementById('val-pnet').textContent = calc.valid ? calc.netPowerW.toFixed(1) : '--';
    document.getElementById('val-gamma').textContent = calc.valid ? calc.gamma.toFixed(3) : '--';

    var statusEl = document.getElementById('rf-status-badge');
    if (statusEl) {
      statusEl.textContent = calc.status;
      statusEl.className = 'mono ' + (calc.status === 'EXCELLENT' || calc.status === 'ACCEPTABLE' ? 'status-pass' : (calc.status === 'WARNING' ? 'status-review' : 'status-fail'));
    }

    var msgEl = document.getElementById('rf-status-msg');
    if (msgEl) {
      msgEl.textContent = calc.valid ? calc.message : calc.error;
      msgEl.classList.toggle('is-fault', !calc.valid || calc.status === 'DANGER');
    }

    updateAllSummaries();
  }

  if (inputPf && inputPr) {
    inputPf.addEventListener('input', function () {
      if (rangePf) rangePf.value = Math.min(1500, Math.max(1, parseFloat(inputPf.value) || 1));
      markCustomCase();
      updateRfState();
    });
    inputPr.addEventListener('input', function () {
      if (rangePr) rangePr.value = Math.min(300, Math.max(0, parseFloat(inputPr.value) || 0));
      markCustomCase();
      updateRfState();
    });
    if (rangePf) {
      rangePf.addEventListener('input', function () {
        inputPf.value = rangePf.value;
        markCustomCase();
        updateRfState();
      });
    }
    if (rangePr) {
      rangePr.addEventListener('input', function () {
        inputPr.value = rangePr.value;
        markCustomCase();
        updateRfState();
      });
    }
  }

  document.querySelectorAll('.btn-rf-preset').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pf = parseFloat(btn.getAttribute('data-pf'));
      var pr = parseFloat(btn.getAttribute('data-pr'));
      inputPf.value = pf;
      inputPr.value = pr;
      if (rangePf) rangePf.value = Math.min(1500, Math.max(1, pf));
      if (rangePr) rangePr.value = Math.min(300, Math.max(0, pr));
      markCustomCase();
      updateRfState();
    });
  });

  // --- 2. Antenna Touchstone (.s1p) Sweeps ---
  var selectAntennaPreset = document.getElementById('select-antenna-preset');
  var fileS1p = document.getElementById('file-s1p');
  var btnClearS1p = document.getElementById('btn-clear-s1p');
  var s1pSourceNote = document.getElementById('s1p-source-note');
  var canvasSwr = document.getElementById('canvas-swr');

  function updateAntennaSweep() {
    var key = selectAntennaPreset ? selectAntennaPreset.value : 'dipole_40m';
    state.antenna.preset = key;

    var baseKey = key.indexOf('20m') !== -1 ? 'yagi_20m' : 'dipole_40m';
    state.antenna.baselineSweep = engine.parseTouchstone(engine.generateAntennaSweep(baseKey));

    if (state.antenna.customText) {
      state.antenna.sweep = engine.parseTouchstone(state.antenna.customText);
      if (s1pSourceNote) {
        s1pSourceNote.textContent = 'Source: local file "' + state.antenna.customFileName + '"';
      }
      if (btnClearS1p) btnClearS1p.hidden = false;
    } else {
      state.antenna.sweep = engine.parseTouchstone(engine.generateAntennaSweep(key));
      if (s1pSourceNote) s1pSourceNote.textContent = 'Source: built-in reference sweep (' + key + ')';
      if (btnClearS1p) btnClearS1p.hidden = true;
    }

    var sw = state.antenna.sweep;
    var compEl = document.getElementById('ant-comparison-msg');

    if (sw && sw.valid) {
      document.getElementById('val-ant-fres').textContent = sw.resonanceMhz.toFixed(3);
      document.getElementById('val-ant-swrmin').textContent = sw.resonanceSwr.toFixed(2);
      document.getElementById('val-ant-zres').textContent = Math.round(sw.resonanceZReal) + (sw.resonanceZImag >= 0 ? '+' : '') + Math.round(sw.resonanceZImag) + 'j';
      document.getElementById('val-ant-bw').textContent = sw.bandwidth2SwrKhz > 0 ? sw.bandwidth2SwrKhz.toFixed(0) : '0 (none <= 2:1)';

      // Compare against baseline only if using a built-in sweep or if custom sweep overlaps baseline band
      var sameBand = !state.antenna.customText ||
        (sw.fStartHz <= state.antenna.baselineSweep.fStopHz && sw.fStopHz >= state.antenna.baselineSweep.fStartHz);

      if (sameBand) {
        state.antenna.comparison = engine.compareAntennaBaselines(state.antenna.baselineSweep, sw);
      } else {
        state.antenna.comparison = { valid: true, shiftHz: 0, shiftKhz: 0, swrChange: 0, findings: [] };
      }

      if (compEl) {
        if (!sameBand) {
          compEl.textContent = 'Loaded local .s1p file outside baseline frequency span (' +
            (sw.fStartHz / 1e6).toFixed(3) + '–' + (sw.fStopHz / 1e6).toFixed(3) + ' MHz). No matching baseline stored for comparison.';
          compEl.classList.remove('is-fault');
        } else if (state.antenna.comparison.findings.length > 0) {
          compEl.textContent = state.antenna.comparison.findings.join(' ');
          compEl.classList.add('is-fault');
        } else {
          compEl.textContent = 'Sweep matches reference baseline. No significant resonance or minimum-SWR shift detected.';
          compEl.classList.remove('is-fault');
        }
      }
    } else {
      state.antenna.comparison = { valid: false, shiftHz: 0, shiftKhz: 0, swrChange: 0, findings: [] };
      document.getElementById('val-ant-fres').textContent = '--';
      document.getElementById('val-ant-swrmin').textContent = '--';
      document.getElementById('val-ant-zres').textContent = '--';
      document.getElementById('val-ant-bw').textContent = '--';
      if (compEl) {
        compEl.textContent = 'Touchstone parse error: ' + (sw && sw.error ? sw.error : 'Invalid .s1p file.');
        compEl.classList.add('is-fault');
      }
    }

    drawSwrPlot(canvasSwr, state.antenna.sweep, state.antenna.customText ? null : state.antenna.baselineSweep);
    updateAllSummaries();
  }

  if (selectAntennaPreset) {
    selectAntennaPreset.addEventListener('change', function () {
      state.antenna.customText = null;
      state.antenna.customFileName = null;
      if (fileS1p) fileS1p.value = '';
      markCustomCase();
      updateAntennaSweep();
    });
  }

  if (fileS1p) {
    fileS1p.addEventListener('change', function () {
      var file = fileS1p.files && fileS1p.files[0];
      if (!file) return;
      var reader = new FileReader();
      reader.onload = function () {
        state.antenna.customFileName = file.name;
        state.antenna.customText = String(reader.result || '');
        updateAntennaSweep();
      };
      reader.readAsText(file);
    });
  }

  if (btnClearS1p) {
    btnClearS1p.addEventListener('click', function () {
      state.antenna.customText = null;
      state.antenna.customFileName = null;
      if (fileS1p) fileS1p.value = '';
      updateAntennaSweep();
    });
  }

  // --- 3. Audio & Clipping Doctor ---
  var selectAudioPreset = document.getElementById('select-audio-preset');
  var fileWav = document.getElementById('file-wav');
  var btnClearWav = document.getElementById('btn-clear-wav');
  var wavSourceNote = document.getElementById('wav-source-note');
  var canvasWaveform = document.getElementById('canvas-audio-wave');
  var canvasAudioSpectrum = document.getElementById('canvas-audio-spec');

  function updateAudioDoctor() {
    var key = selectAudioPreset ? selectAudioPreset.value : 'clean';
    state.audio.preset = key;

    var samples;
    var sampleRate;

    if (state.audio.customSamples) {
      samples = state.audio.customSamples;
      sampleRate = state.audio.customSampleRate;
      if (wavSourceNote) wavSourceNote.textContent = 'Source: local WAV "' + state.audio.customFileName + '"';
      if (btnClearWav) btnClearWav.hidden = false;
    } else {
      var gen = engine.generateAudioSamples(key, 12000, 0.4);
      samples = gen.samples;
      sampleRate = gen.sampleRate;
      if (wavSourceNote) wavSourceNote.textContent = 'Source: synthetic 12 kHz test signal (' + key + ')';
      if (btnClearWav) btnClearWav.hidden = true;
    }

    state.audio.samples = samples;
    state.audio.analysis = engine.analyzeAudioSamples(samples, sampleRate);

    var an = state.audio.analysis;
    if (an && an.valid) {
      document.getElementById('val-aud-fs').textContent = String(Math.round(an.sampleRate));
      document.getElementById('val-aud-peak').textContent = an.peakLevel.toFixed(3);
      document.getElementById('val-aud-rms').textContent = an.rmsLevel.toFixed(3);
      document.getElementById('val-aud-clip').textContent = an.clippingPercent.toFixed(1);
      document.getElementById('val-aud-dc').textContent = formatSigned(an.dcOffset, 3);
      document.getElementById('val-aud-crest').textContent = an.crestFactor.toFixed(2);

      var humEl = document.getElementById('val-aud-hum');
      if (an.humDetected) {
        humEl.textContent = an.dominantHumHz + ' Hz (' + formatSigned(an.humProminenceDb, 1) + ' dB above median)';
        humEl.className = 'mono status-fail';
      } else {
        humEl.textContent = 'None detected';
        humEl.className = 'mono status-pass';
      }

      var findingsEl = document.getElementById('audio-findings-msg');
      if (findingsEl) {
        if (an.findings.length > 0) {
          findingsEl.textContent = an.findings.join(' ');
          findingsEl.classList.add('is-fault');
        } else {
          findingsEl.textContent = 'Audio levels normal. No clipping, DC offset or 50/60 Hz hum detected.';
          findingsEl.classList.remove('is-fault');
        }
      }

      drawWaveform(canvasWaveform, samples);
      drawAudioSpectrum(canvasAudioSpectrum, an.binFreqs, an.spectrumDb, an.dominantHumHz);
    }

    updateAllSummaries();
  }

  if (selectAudioPreset) {
    selectAudioPreset.addEventListener('change', function () {
      state.audio.customSamples = null;
      state.audio.customSampleRate = null;
      state.audio.customFileName = null;
      if (fileWav) fileWav.value = '';
      markCustomCase();
      updateAudioDoctor();
    });
  }

  if (fileWav) {
    fileWav.addEventListener('change', function () {
      var file = fileWav.files && fileWav.files[0];
      if (!file) return;
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) {
        if (wavSourceNote) wavSourceNote.textContent = 'Error: Web Audio API is not supported in this browser.';
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var ctx = new AudioCtx();
        ctx.decodeAudioData(reader.result.slice(0), function (buffer) {
          // Downmix to mono and cap analysis slice to first 2 seconds for instant client-side DFT
          var maxSamples = Math.min(buffer.length, Math.floor(buffer.sampleRate * 2));
          var mono = new Float32Array(maxSamples);
          var chCount = buffer.numberOfChannels;
          for (var c = 0; c < chCount; c++) {
            var chData = buffer.getChannelData(c);
            for (var i = 0; i < maxSamples; i++) {
              mono[i] += chData[i] / chCount;
            }
          }
          state.audio.customFileName = file.name;
          state.audio.customSamples = mono;
          state.audio.customSampleRate = buffer.sampleRate;
          if (ctx.close) ctx.close();
          updateAudioDoctor();
        }, function () {
          if (wavSourceNote) wavSourceNote.textContent = 'Error: could not decode "' + file.name + '" as WAV audio.';
          if (ctx.close) ctx.close();
        });
      };
      reader.readAsArrayBuffer(file);
    });
  }

  if (btnClearWav) {
    btnClearWav.addEventListener('click', function () {
      state.audio.customSamples = null;
      state.audio.customSampleRate = null;
      state.audio.customFileName = null;
      if (fileWav) fileWav.value = '';
      updateAudioDoctor();
    });
  }

  // --- 4. RFI A/B Lab ---
  var selectRfiPreset = document.getElementById('select-rfi-preset');
  var canvasRfi = document.getElementById('canvas-rfi');

  function updateRfiLab() {
    var key = selectRfiPreset ? selectRfiPreset.value : 'clean_no_rfi';
    state.rfi.preset = key;
    state.rfi.analysis = engine.analyzeDifferentialRFI(key);

    var an = state.rfi.analysis;
    if (an && an.valid) {
      document.getElementById('val-rfi-rise').textContent = formatSigned(an.meanIncreaseDb, 1);
      var combEl = document.getElementById('val-rfi-comb');
      combEl.textContent = an.combDetected ? 'YES (~' + Math.round(an.combSpacingHz) + ' Hz spacing)' : 'NO';
      combEl.className = 'mono ' + (an.combDetected ? 'status-fail' : 'status-pass');

      var rfiMsg = document.getElementById('rfi-findings-msg');
      if (rfiMsg) {
        rfiMsg.textContent = an.findings.join(' ');
        rfiMsg.classList.toggle('is-fault', an.combDetected || an.meanIncreaseDb > 3.0);
      }
      drawRfiPlot(canvasRfi, an.freqs, an.baseDb, an.currDb);
    }

    updateAllSummaries();
  }

  if (selectRfiPreset) {
    selectRfiPreset.addEventListener('change', function () {
      markCustomCase();
      updateRfiLab();
    });
  }

  // --- 5. Digital Timing (WSJT-X DT) & PPM ---
  var selectTimingPreset = document.getElementById('select-timing-preset');
  var inputDtCustom = document.getElementById('input-dt-custom');
  var btnApplyDt = document.getElementById('btn-apply-dt');
  var canvasDt = document.getElementById('canvas-dt');
  var inputPpmMeas = document.getElementById('input-ppm-meas');
  var inputPpmRef = document.getElementById('input-ppm-ref');

  function updateDigitalTiming() {
    var dt;
    if (state.timing.customDt && state.timing.customDt.length > 0) {
      dt = state.timing.customDt;
    } else {
      var key = selectTimingPreset ? selectTimingPreset.value : 'normal';
      state.timing.preset = key;
      dt = [0.04, -0.02, 0.08, 0.01, -0.05, 0.03, 0.02];
      if (key === 'drift') {
        dt = [1.81, 1.79, 1.84, 1.80, 1.82, 1.81, 1.78, 1.83];
      } else if (key === 'jitter') {
        dt = [-1.2, 0.8, -0.4, 1.4, -0.9, 0.5, 1.1, -1.5];
      }
    }

    state.timing.dtList = dt;
    state.timing.analysis = engine.analyzeWSJTXTiming(dt);

    var an = state.timing.analysis;
    if (an && an.valid) {
      document.getElementById('val-dt-mean').textContent = formatSigned(an.meanDt, 2);
      document.getElementById('val-dt-std').textContent = an.stdDt.toFixed(2);
      document.getElementById('val-dt-count').textContent = String(an.count);

      var dtStatusEl = document.getElementById('val-dt-status');
      if (dtStatusEl) {
        dtStatusEl.textContent = an.status;
        dtStatusEl.className = 'mono ' + (an.status === 'NORMAL' ? 'status-pass' : 'status-fail');
      }

      var dtFindings = document.getElementById('dt-findings-msg');
      if (dtFindings) {
        dtFindings.textContent = an.findings.join(' ');
        dtFindings.classList.toggle('is-fault', an.status !== 'NORMAL');
      }

      drawDtHistogram(canvasDt, dt, an.meanDt);
    }

    updatePpmCalc();
    updateAllSummaries();
  }

  function updatePpmCalc() {
    var fm = parseFloat(inputPpmMeas ? inputPpmMeas.value : 10000030);
    var fr = parseFloat(inputPpmRef ? inputPpmRef.value : 10000000);
    state.ppm.measuredHz = fm;
    state.ppm.refHz = fr;
    state.ppm.calc = engine.calculatePPM(fm, fr);

    var p = state.ppm.calc;
    if (p && p.valid) {
      document.getElementById('val-ppm-err').textContent = formatSigned(p.ppm, 2);
      document.getElementById('val-ppm-delta').textContent = formatSigned(p.deltaHz, 1);
    } else {
      document.getElementById('val-ppm-err').textContent = '--';
      document.getElementById('val-ppm-delta').textContent = '--';
    }
  }

  if (selectTimingPreset) {
    selectTimingPreset.addEventListener('change', function () {
      state.timing.customDt = null;
      if (inputDtCustom) inputDtCustom.value = '';
      markCustomCase();
      updateDigitalTiming();
    });
  }

  if (btnApplyDt && inputDtCustom) {
    btnApplyDt.addEventListener('click', function () {
      var raw = inputDtCustom.value.trim();
      if (!raw) {
        state.timing.customDt = null;
        markCustomCase();
        updateDigitalTiming();
        return;
      }
      var nums = raw.split(/[\s,;]+/).map(Number).filter(function (v) { return !isNaN(v); });
      if (nums.length > 0) {
        state.timing.customDt = nums;
        markCustomCase();
        updateDigitalTiming();
      }
    });
  }

  if (inputPpmMeas && inputPpmRef) {
    inputPpmMeas.addEventListener('input', updatePpmCalc);
    inputPpmRef.addEventListener('input', updatePpmCalc);
  }

  // --- 6. Station Snapshot Diff ---
  var selectDiffScenario = document.getElementById('select-diff-scenario');
  var chkShowUnchanged = document.getElementById('chk-show-unchanged');

  function updateStationDiff() {
    var sc = selectDiffScenario ? selectDiffScenario.value : 'no_change';
    state.stationDiff.scenario = sc;

    var good = {
      rigModel: 'Icom IC-7300',
      audioTxDevice: 'USB Audio CODEC',
      audioRxDevice: 'USB Audio CODEC',
      sampleRate: '48000 Hz',
      antenna: '40m Inverted V',
      feedline: 'RG-213 (22 m)',
      tunerActive: 'Bypassed',
      catBaud: '19200',
      clockSynced: 'true'
    };

    var curr = JSON.parse(JSON.stringify(good));
    if (sc === 'audio_routing_swap') {
      curr.audioTxDevice = 'Microphone Array (Realtek HD Audio)';
    } else if (sc === 'samplerate_mismatch') {
      curr.sampleRate = '44100 Hz';
    } else if (sc === 'antenna_switch_wrong') {
      curr.antenna = 'Dummy Load (Port 2)';
    } else if (sc === 'clock_lost') {
      curr.clockSynced = 'false';
    }

    state.stationDiff.baseline = good;
    state.stationDiff.current = curr;
    state.stationDiff.diff = engine.diffStationSnapshots(good, curr);

    renderDiffTable();
    updateAllSummaries();
  }

  function renderDiffTable() {
    var tbody = document.getElementById('diff-table-body');
    if (!tbody || !state.stationDiff.diff) return;

    var showAll = chkShowUnchanged ? chkShowUnchanged.checked : true;
    var diffMap = {};
    state.stationDiff.diff.diffs.forEach(function (d) {
      diffMap[d.key] = d;
    });

    var rows = [];
    SNAPSHOT_FIELDS.forEach(function (field) {
      var changed = diffMap[field.key];
      if (!changed && !showAll) return;

      var oldVal = state.stationDiff.baseline[field.key];
      var newVal = state.stationDiff.current[field.key];

      if (changed) {
        rows.push(
          '<tr class="diff-changed-row">' +
            '<td><strong>' + escapeHtml(field.label) + '</strong></td>' +
            '<td class="mono">' + escapeHtml(oldVal) + '</td>' +
            '<td class="mono"><strong>' + escapeHtml(newVal) + '</strong></td>' +
            '<td><span class="tag-changed">[CHANGED]</span> ' + escapeHtml(changed.significance) + '</td>' +
          '</tr>'
        );
      } else {
        rows.push(
          '<tr>' +
            '<td>' + escapeHtml(field.label) + '</td>' +
            '<td class="mono">' + escapeHtml(oldVal) + '</td>' +
            '<td class="mono">' + escapeHtml(newVal) + '</td>' +
            '<td><span class="tag-same">unchanged</span></td>' +
          '</tr>'
        );
      }
    });

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="mono">No differences detected against Last Known Good baseline.</td></tr>';
    } else {
      tbody.innerHTML = rows.join('');
    }
  }

  if (selectDiffScenario) {
    selectDiffScenario.addEventListener('change', function () {
      markCustomCase();
      updateStationDiff();
    });
  }
  if (chkShowUnchanged) chkShowUnchanged.addEventListener('change', renderDiffTable);

  // --- Quick Reference Case Loader ---
  var selectSessionCase = document.getElementById('select-session-case');

  var isBulkLoadingCase = false;

  function markCustomCase() {
    if (!isBulkLoadingCase && selectSessionCase) {
      selectSessionCase.value = 'custom';
    }
  }

  function loadSessionCase(caseKey) {
    if (caseKey === 'custom') return;
    isBulkLoadingCase = true;
    // Reset all inputs to clean nominal baseline first
    state.antenna.customText = null;
    state.antenna.customFileName = null;
    state.audio.customSamples = null;
    state.audio.customSampleRate = null;
    state.audio.customFileName = null;
    state.timing.customDt = null;
    if (fileS1p) fileS1p.value = '';
    if (fileWav) fileWav.value = '';
    if (inputDtCustom) inputDtCustom.value = '';

    inputPf.value = 100;
    inputPr.value = 1.8;
    if (rangePf) rangePf.value = 100;
    if (rangePr) rangePr.value = 1.8;
    if (selectAntennaPreset) selectAntennaPreset.value = 'dipole_40m';
    if (selectAudioPreset) selectAudioPreset.value = 'clean';
    if (selectRfiPreset) selectRfiPreset.value = 'clean_no_rfi';
    if (selectTimingPreset) selectTimingPreset.value = 'normal';
    if (selectDiffScenario) selectDiffScenario.value = 'no_change';

    if (caseKey === 'ft8_overdrive') {
      if (selectAudioPreset) selectAudioPreset.value = 'overdrive';
    } else if (caseKey === 'audio_swap') {
      if (selectDiffScenario) selectDiffScenario.value = 'audio_routing_swap';
    } else if (caseKey === 'clock_drift') {
      if (selectTimingPreset) selectTimingPreset.value = 'drift';
    } else if (caseKey === 'antenna_shift') {
      if (selectAntennaPreset) selectAntennaPreset.value = 'rain_detuned_40m';
      inputPf.value = 100;
      inputPr.value = 11.1;
      if (rangePr) rangePr.value = 11.1;
    } else if (caseKey === 'rfi_smps') {
      if (selectRfiPreset) selectRfiPreset.value = 'smps_charger';
    }

    updateRfState();
    updateAntennaSweep();
    updateAudioDoctor();
    updateRfiLab();
    updateDigitalTiming();
    updateStationDiff();
    updateReportDisplay();
    isBulkLoadingCase = false;
  }

  if (selectSessionCase) {
    selectSessionCase.addEventListener('change', function () {
      loadSessionCase(selectSessionCase.value);
    });
  }

  // --- 7. Station Signal Chain, Subsystem Summary & Evidence Ladder ---
  function setSummaryCell(id, status) {
    var el = document.getElementById(id);
    if (!el) return;
    el.textContent = status;
    el.className = 'mono status-cell ' + (status === 'PASS' ? 'status-pass' : (status === 'REVIEW' ? 'status-review' : 'status-fail'));
  }

  function updateAllSummaries() {
    updateStationChain();
    updateEvidenceLadder();
    if (state.activeTab === 'report') updateReportDisplay();
  }

  function updateStationChain() {
    var nodePc = document.getElementById('chain-pc');
    var nodeAudio = document.getElementById('chain-audio');
    var nodeRig = document.getElementById('chain-rig');
    var nodeTuner = document.getElementById('chain-tuner');
    var nodeAnt = document.getElementById('chain-ant');

    var timingStatus = 'PASS';
    if (nodePc) {
      var clockOk = !state.timing.analysis || state.timing.analysis.status === 'NORMAL';
      var clockConfigOff = state.stationDiff.diff && state.stationDiff.diff.diffs.some(function (d) {
        return d.key === 'clockSynced' && d.newValue === 'false';
      });
      if (!clockOk || clockConfigOff) {
        timingStatus = 'FAIL';
        nodePc.className = 'chain-node state-fail';
        nodePc.querySelector('.node-state').textContent = !clockOk ? 'DT ' + formatSigned(state.timing.analysis.meanDt, 2) + ' s' : 'NTP OFF';
      } else {
        nodePc.className = 'chain-node';
        nodePc.querySelector('.node-state').textContent = 'NTP OK';
      }
    }

    var audioStatus = 'PASS';
    if (nodeAudio) {
      var isClip = state.audio.analysis && state.audio.analysis.clippingPercent > 1.0;
      var isHum = state.audio.analysis && state.audio.analysis.humDetected;
      var isDc = state.audio.analysis && Math.abs(state.audio.analysis.dcOffset) > 0.08;
      var isSwap = state.stationDiff.diff && state.stationDiff.diff.diffs.some(function (d) { return d.key === 'audioTxDevice'; });

      if (isClip || isSwap) {
        audioStatus = 'FAIL';
        nodeAudio.className = 'chain-node state-fail';
        nodeAudio.querySelector('.node-state').textContent = isSwap ? 'Device changed' : 'Clipping ' + state.audio.analysis.clippingPercent.toFixed(1) + '%';
      } else if (isHum || isDc) {
        audioStatus = 'REVIEW';
        nodeAudio.className = 'chain-node state-review';
        nodeAudio.querySelector('.node-state').textContent = isHum ? state.audio.analysis.dominantHumHz + ' Hz hum' : 'DC offset';
      } else {
        nodeAudio.className = 'chain-node';
        nodeAudio.querySelector('.node-state').textContent = 'Linear';
      }
    }

    var rfStatus = 'PASS';
    var rf = state.rf.calc;
    if (rf) {
      if (!rf.valid || rf.status === 'DANGER') rfStatus = 'FAIL';
      else if (rf.status === 'WARNING') rfStatus = 'REVIEW';
    }

    if (nodeRig) {
      if (rf && !rf.valid) {
        nodeRig.className = 'chain-node state-fail';
        nodeRig.querySelector('.node-state').textContent = 'Invalid P_r>P_f';
      } else if (rf && rf.swr > 2.0) {
        nodeRig.className = 'chain-node state-review';
        nodeRig.querySelector('.node-state').textContent = 'Foldback risk';
      } else {
        nodeRig.className = 'chain-node';
        nodeRig.querySelector('.node-state').textContent = 'Normal';
      }
    }

    if (nodeTuner && rf) {
      nodeTuner.className = 'chain-node' + (!rf.valid || rf.swr > 3.0 ? ' state-fail' : (rf.swr > 2.0 ? ' state-review' : ''));
      nodeTuner.querySelector('.node-state').textContent = rf.valid ? ('SWR ' + (rf.swr === Infinity ? '∞' : rf.swr.toFixed(2)) + ':1') : 'Check coupler';
    }

    var antStatus = 'PASS';
    if (nodeAnt) {
      var antSwr = rf && rf.valid ? rf.swr : 1.2;
      var shiftKhz = state.antenna.comparison && state.antenna.comparison.valid ? state.antenna.comparison.shiftKhz : 0;
      var isDetuned = Math.abs(shiftKhz) > 40;
      var isHighSweepSwr = state.antenna.sweep && state.antenna.sweep.valid && state.antenna.sweep.resonanceSwr > 2.0;

      if (antSwr > 3.0 || isHighSweepSwr) {
        antStatus = 'FAIL';
        nodeAnt.className = 'chain-node state-fail';
        nodeAnt.querySelector('.node-state').textContent = isHighSweepSwr
          ? ('Min SWR ' + state.antenna.sweep.resonanceSwr.toFixed(2))
          : ('SWR ' + (antSwr === Infinity ? '∞' : antSwr.toFixed(1)) + ':1');
      } else if (isDetuned) {
        antStatus = 'REVIEW';
        nodeAnt.className = 'chain-node state-review';
        nodeAnt.querySelector('.node-state').textContent = 'Shift ' + formatSigned(shiftKhz, 0) + ' kHz';
      } else {
        nodeAnt.className = 'chain-node';
        nodeAnt.querySelector('.node-state').textContent = 'Matched';
      }
    }

    var rfiStatus = 'PASS';
    if (state.rfi.analysis && state.rfi.analysis.valid) {
      if (state.rfi.analysis.combDetected || state.rfi.analysis.meanIncreaseDb > 3.0) {
        rfiStatus = 'FAIL';
      }
    }

    var configStatus = 'PASS';
    if (state.stationDiff.diff && state.stationDiff.diff.changesCount > 0) {
      var criticalCfg = state.stationDiff.diff.diffs.some(function (d) {
        return d.significance.indexOf('CRITICAL') !== -1 || d.significance.indexOf('HIGH') !== -1;
      });
      configStatus = criticalCfg ? 'FAIL' : 'REVIEW';
    }

    setSummaryCell('sum-audio', audioStatus);
    setSummaryCell('sum-rf', rfStatus);
    setSummaryCell('sum-antenna', antStatus);
    setSummaryCell('sum-rfi', rfiStatus);
    setSummaryCell('sum-timing', timingStatus);
    setSummaryCell('sum-config', configStatus);
  }

  function updateEvidenceLadder() {
    var sessionData = {
      rf: state.rf.calc,
      audio: state.audio.analysis,
      antennaComp: state.antenna.comparison,
      rfi: state.rfi.analysis,
      timing: state.timing.analysis,
      diff: state.stationDiff.diff
    };

    state.ladder = engine.runEvidenceLadder(sessionData);
    var ladder = state.ladder;

    var summaryLine = document.getElementById('overview-summary-line');
    if (summaryLine) {
      var activeHigh = ladder.hypotheses.filter(function (h) { return h.probability === 'HIGH'; });
      var activeMed = ladder.hypotheses.filter(function (h) { return h.probability === 'MEDIUM'; });
      if (activeHigh.length > 0) {
        summaryLine.textContent = activeHigh.length + ' supported ' + (activeHigh.length === 1 ? 'hypothesis' : 'hypotheses') + ': ' +
          activeHigh.map(function (h) { return h.title; }).join('; ') +
          '. Inspect supporting evidence, contradictions, and unresolved unknowns below.';
      } else if (activeMed.length > 0) {
        summaryLine.textContent = activeMed.length + ' partial / review ' + (activeMed.length === 1 ? 'hypothesis' : 'hypotheses') + ': ' +
          activeMed.map(function (h) { return h.title; }).join('; ') + '.';
      } else {
        summaryLine.textContent = 'No fault hypothesis is currently supported by the active measurements. All evaluated subsystems are within nominal bounds.';
      }
    }

    var evCountEl = document.getElementById('evidence-count');
    if (evCountEl) evCountEl.textContent = String(ladder.evidencePool.length);

    var evBody = document.getElementById('evidence-pool-body');
    if (evBody) {
      evBody.innerHTML = ladder.evidencePool.map(function (ev) {
        return '<tr>' +
          '<td class="mono">' + escapeHtml(ev.level) + '</td>' +
          '<td class="mono">' + escapeHtml(ev.category) + '</td>' +
          '<td>' + escapeHtml(ev.text) + '</td>' +
        '</tr>';
      }).join('');
    }

    var hypContainer = document.getElementById('hypotheses-container');
    if (hypContainer) {
      hypContainer.innerHTML = ladder.hypotheses.map(function (hyp) {
        var verdictText = hyp.probability === 'HIGH' ? 'SUPPORTED' : (hyp.probability === 'MEDIUM' ? 'PARTIAL / REVIEW' : 'NOT SUPPORTED');
        var itemCls = hyp.probability === 'HIGH' ? ' is-supported' : (hyp.probability === 'MEDIUM' ? ' is-partial' : '');
        var verdictCls = hyp.probability === 'HIGH' ? 'verdict-high' : (hyp.probability === 'MEDIUM' ? 'verdict-medium' : 'verdict-low');

        var supHtml = hyp.supportedBy.length > 0
          ? '<ul>' + hyp.supportedBy.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') + '</ul>'
          : '<span class="mono">none</span>';

        var conHtml = hyp.contradictedBy.length > 0
          ? '<ul>' + hyp.contradictedBy.map(function (c) { return '<li>' + escapeHtml(c) + '</li>'; }).join('') + '</ul>'
          : '<span class="mono">none</span>';

        var unkHtml = hyp.unknowns.length > 0
          ? '<ul>' + hyp.unknowns.map(function (u) { return '<li>' + escapeHtml(u) + '</li>'; }).join('') + '</ul>'
          : '<span class="mono">none</span>';

        var nextCheckHtml = hyp.probability !== 'LOW'
          ? '<p class="next-check"><strong>Next discriminating check:</strong> ' + escapeHtml(hyp.remedy) + '</p>'
          : '';

        return '<article class="hypothesis-item' + itemCls + '">' +
          '<div class="hypothesis-head">' +
            '<span class="hypothesis-title">' + escapeHtml(hyp.title) + '</span>' +
            '<span class="hypothesis-verdict ' + verdictCls + '">[' + verdictText + ']</span>' +
          '</div>' +
          '<dl class="ladder-dl">' +
            '<dt class="dt-supports">Supports</dt><dd>' + supHtml + '</dd>' +
            '<dt class="dt-contradicts">Contradicts</dt><dd>' + conHtml + '</dd>' +
            '<dt>Unknown</dt><dd>' + unkHtml + '</dd>' +
          '</dl>' +
          nextCheckHtml +
        '</article>';
      }).join('');
    }
  }

  // --- 8. Crisp HiDPI Monochrome/Technical Canvas Plots ---
  function prepareCanvas(canvas, cssHeight) {
    if (!canvas || !canvas.parentElement) return null;
    var cssW = canvas.parentElement.clientWidth - 10;
    if (cssW < 120) return null;
    var dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssHeight * dpr);
    canvas.style.width = cssW + 'px';
    canvas.style.height = cssHeight + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx: ctx, w: cssW, h: cssHeight, pal: getPlotPalette() };
  }

  function drawSwrPlot(canvas, sweep, baseline) {
    var env = prepareCanvas(canvas, 230);
    if (!env) return;
    var ctx = env.ctx, w = env.w, h = env.h, pal = env.pal;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (!sweep || !sweep.valid || !sweep.points) {
      ctx.fillStyle = pal.muted;
      ctx.font = '12px Liberation Mono, Courier New, monospace';
      ctx.fillText('No valid Touchstone sweep data.', 16, 30);
      return;
    }

    var padL = 48, padR = 20, padT = 24, padB = 32;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var fMin = sweep.fStartHz;
    var fMax = sweep.fStopHz === fMin ? fMin + 1 : sweep.fStopHz;
    var swrMin = 1.0, swrMax = 5.0;

    ctx.font = '11px Liberation Mono, Courier New, monospace';
    ctx.lineWidth = 1;

    for (var s = 1; s <= 5; s++) {
      var y = padT + plotH - ((s - swrMin) / (swrMax - swrMin)) * plotH;
      ctx.strokeStyle = s === 1 ? pal.axis : pal.grid;
      ctx.beginPath();
      ctx.moveTo(padL, y);
      ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillStyle = pal.muted;
      ctx.fillText(s + ':1', 10, y + 4);
    }

    // Left vertical axis
    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.stroke();

    // 2.0:1 reference dashed line
    var y2 = padT + plotH - ((2.0 - swrMin) / (swrMax - swrMin)) * plotH;
    ctx.save();
    ctx.strokeStyle = pal.fault;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, y2);
    ctx.lineTo(w - padR, y2);
    ctx.stroke();
    ctx.restore();

    // Baseline curve (dashed secondary)
    if (baseline && baseline.valid && baseline.points) {
      ctx.save();
      ctx.strokeStyle = pal.secondary;
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      for (var b = 0; b < baseline.points.length; b++) {
        var ptB = baseline.points[b];
        var xB = padL + ((ptB.fHz - fMin) / (fMax - fMin)) * plotW;
        var yB = padT + plotH - ((Math.min(ptB.swr, swrMax) - swrMin) / (swrMax - swrMin)) * plotH;
        if (b === 0) ctx.moveTo(xB, yB); else ctx.lineTo(xB, yB);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Active sweep curve
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var i = 0; i < sweep.points.length; i++) {
      var pt = sweep.points[i];
      var x = padL + ((pt.fHz - fMin) / (fMax - fMin)) * plotW;
      var yC = padT + plotH - ((Math.min(pt.swr, swrMax) - swrMin) / (swrMax - swrMin)) * plotH;
      if (i === 0) ctx.moveTo(x, yC); else ctx.lineTo(x, yC);
    }
    ctx.stroke();

    // Resonance marker
    var resX = padL + ((sweep.resonanceHz - fMin) / (fMax - fMin)) * plotW;
    var resY = padT + plotH - ((Math.min(sweep.resonanceSwr, swrMax) - swrMin) / (swrMax - swrMin)) * plotH;
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.arc(resX, resY, 4, 0, Math.PI * 2);
    ctx.fill();

    // Legend top-left
    ctx.fillStyle = pal.primary;
    ctx.fillText('— Active', padL + 8, 14);
    if (baseline && baseline.valid) {
      ctx.fillStyle = pal.secondary;
      ctx.fillText('-- Baseline', padL + 80, 14);
    }
    ctx.fillStyle = pal.fault;
    ctx.fillText('-- 2:1 ref', padL + 170, 14);

    // X-axis frequency labels
    ctx.fillStyle = pal.muted;
    ctx.fillText((fMin / 1e6).toFixed(3) + ' MHz', padL, h - 10);
    var midText = sweep.resonanceMhz.toFixed(3) + ' MHz (min)';
    var midW = ctx.measureText(midText).width;
    var midX = Math.max(padL + 75, Math.min(w - padR - midW - 75, resX - midW / 2));
    ctx.fillStyle = pal.ink;
    ctx.fillText(midText, midX, h - 10);
    var maxText = (fMax / 1e6).toFixed(3) + ' MHz';
    ctx.fillStyle = pal.muted;
    ctx.fillText(maxText, w - padR - ctx.measureText(maxText).width, h - 10);
  }

  function drawWaveform(canvas, samples) {
    var env = prepareCanvas(canvas, 200);
    if (!env) return;
    var ctx = env.ctx, w = env.w, h = env.h, pal = env.pal;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    var padL = 44, padR = 12, padT = 14, padB = 18;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var cy = padT + plotH / 2;
    var amp = plotH * 0.44;

    ctx.font = '11px Liberation Mono, Courier New, monospace';
    ctx.strokeStyle = pal.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, cy);
    ctx.lineTo(w - padR, cy);
    ctx.stroke();

    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.stroke();

    // Clipping limit lines (+/- 0.985 FS)
    var clipTop = cy - 0.985 * amp;
    var clipBot = cy + 0.985 * amp;
    ctx.save();
    ctx.strokeStyle = pal.fault;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, clipTop); ctx.lineTo(w - padR, clipTop);
    ctx.moveTo(padL, clipBot); ctx.lineTo(w - padR, clipBot);
    ctx.stroke();
    ctx.restore();

    ctx.fillStyle = pal.muted;
    ctx.fillText('+1.0', 6, clipTop + 4);
    ctx.fillText(' 0.0', 6, cy + 4);
    ctx.fillText('-1.0', 6, clipBot + 4);

    if (!samples || samples.length === 0) return;

    // Render first ~600 samples or decimated window so wave shape is clearly visible
    var visibleCount = Math.min(samples.length, 600);
    ctx.strokeStyle = pal.primary;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (var i = 0; i < visibleCount; i++) {
      var x = padL + (i / (visibleCount - 1)) * plotW;
      var y = cy - Math.max(-1.05, Math.min(1.05, samples[i])) * amp;
      if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  function drawAudioSpectrum(canvas, binFreqs, spectrumDb, humHz) {
    var env = prepareCanvas(canvas, 210);
    if (!env) return;
    var ctx = env.ctx, w = env.w, h = env.h, pal = env.pal;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);

    if (!binFreqs || !spectrumDb) return;

    var padL = 48, padR = 16, padT = 18, padB = 28;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var fMax = 3000;
    var dbMin = -70, dbMax = 0;

    ctx.font = '11px Liberation Mono, Courier New, monospace';
    ctx.lineWidth = 1;

    for (var db = 0; db >= dbMin; db -= 20) {
      var y = padT + ((dbMax - db) / (dbMax - dbMin)) * plotH;
      ctx.strokeStyle = pal.grid;
      ctx.beginPath();
      ctx.moveTo(padL, y); ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillStyle = pal.muted;
      ctx.fillText(db + ' dB', 4, y + 4);
    }

    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(w - padR, padT + plotH);
    ctx.stroke();

    ctx.strokeStyle = pal.ink;
    ctx.lineWidth = 1.75;
    ctx.beginPath();
    var started = false;
    for (var i = 0; i < binFreqs.length; i++) {
      var f = binFreqs[i];
      if (f > fMax) break;
      var x = padL + (f / fMax) * plotW;
      var clamped = Math.max(dbMin, Math.min(dbMax, spectrumDb[i]));
      var y2 = padT + ((dbMax - clamped) / (dbMax - dbMin)) * plotH;
      if (!started) { ctx.moveTo(x, y2); started = true; }
      else ctx.lineTo(x, y2);
    }
    ctx.stroke();

    if (humHz) {
      var humX = padL + (humHz / fMax) * plotW;
      ctx.save();
      ctx.strokeStyle = pal.fault;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      ctx.moveTo(humX, padT); ctx.lineTo(humX, padT + plotH);
      ctx.stroke();
      ctx.fillStyle = pal.fault;
      ctx.fillText(humHz + ' Hz hum', humX + 5, padT + 12);
      ctx.restore();
    }

    ctx.fillStyle = pal.muted;
    [0, 1000, 2000, 3000].forEach(function (hz) {
      var lx = padL + (hz / fMax) * plotW;
      var txt = hz + ' Hz';
      var tw = ctx.measureText(txt).width;
      var drawX = hz === 0 ? padL : (hz === 3000 ? w - padR - tw : lx - tw / 2);
      ctx.fillText(txt, drawX, h - 8);
    });
  }

  function drawRfiPlot(canvas, freqs, baseDb, currDb) {
    var env = prepareCanvas(canvas, 230);
    if (!env) return;
    var ctx = env.ctx, w = env.w, h = env.h, pal = env.pal;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);
    if (!freqs) return;

    var padL = 54, padR = 16, padT = 24, padB = 30;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var fMax = freqs[freqs.length - 1] || 3000;
    var dbMin = -95, dbMax = -50;

    ctx.font = '11px Liberation Mono, Courier New, monospace';
    ctx.lineWidth = 1;

    for (var db = -50; db >= -95; db -= 15) {
      var y = padT + ((dbMax - db) / (dbMax - dbMin)) * plotH;
      ctx.strokeStyle = pal.grid;
      ctx.beginPath();
      ctx.moveTo(padL, y); ctx.lineTo(w - padR, y);
      ctx.stroke();
      ctx.fillStyle = pal.muted;
      ctx.fillText(db + ' dBm', 4, y + 4);
    }

    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(padL, padT); ctx.lineTo(padL, padT + plotH);
    ctx.lineTo(w - padR, padT + plotH);
    ctx.stroke();

    // Baseline Device OFF (dashed secondary)
    ctx.save();
    ctx.strokeStyle = pal.secondary;
    ctx.setLineDash([4, 4]);
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (var i = 0; i < freqs.length; i++) {
      var x = padL + (freqs[i] / fMax) * plotW;
      var yB = padT + ((dbMax - Math.max(dbMin, Math.min(dbMax, baseDb[i]))) / (dbMax - dbMin)) * plotH;
      if (i === 0) ctx.moveTo(x, yB); else ctx.lineTo(x, yB);
    }
    ctx.stroke();
    ctx.restore();

    // Active Device ON (solid primary or fault if rising)
    ctx.strokeStyle = pal.fault;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (var j = 0; j < freqs.length; j++) {
      var x2 = padL + (freqs[j] / fMax) * plotW;
      var yC = padT + ((dbMax - Math.max(dbMin, Math.min(dbMax, currDb[j]))) / (dbMax - dbMin)) * plotH;
      if (j === 0) ctx.moveTo(x2, yC); else ctx.lineTo(x2, yC);
    }
    ctx.stroke();

    ctx.fillStyle = pal.secondary;
    ctx.fillText('-- Baseline (Device OFF)', padL + 8, 14);
    ctx.fillStyle = pal.fault;
    ctx.fillText('— Active (Device ON)', padL + 195, 14);

    ctx.fillStyle = pal.muted;
    [0, 1000, 2000, 3000].forEach(function (hz) {
      var lx = padL + (hz / 3000) * plotW;
      var txt = hz + ' Hz';
      var tw = ctx.measureText(txt).width;
      var drawX = hz === 0 ? padL : (hz === 3000 ? w - padR - tw : lx - tw / 2);
      ctx.fillText(txt, drawX, h - 8);
    });
  }

  function drawDtHistogram(canvas, dtValues, mean) {
    var env = prepareCanvas(canvas, 200);
    if (!env) return;
    var ctx = env.ctx, w = env.w, h = env.h, pal = env.pal;

    ctx.fillStyle = pal.bg;
    ctx.fillRect(0, 0, w, h);
    if (!dtValues || dtValues.length === 0) return;

    var padL = 34, padR = 16, padT = 24, padB = 28;
    var plotW = w - padL - padR;
    var plotH = h - padT - padB;
    var dtMin = -2.5, dtMax = 2.5;

    ctx.font = '11px Liberation Mono, Courier New, monospace';

    // Baseline axis
    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(w - padR, padT + plotH);
    ctx.stroke();

    // 0.0 s reference line
    var zeroX = padL + ((0 - dtMin) / (dtMax - dtMin)) * plotW;
    ctx.save();
    ctx.strokeStyle = pal.secondary;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(zeroX, padT);
    ctx.lineTo(zeroX, padT + plotH);
    ctx.stroke();
    ctx.restore();

    var numBins = 25;
    var binCounts = new Array(numBins).fill(0);
    var binStep = (dtMax - dtMin) / numBins;
    for (var i = 0; i < dtValues.length; i++) {
      var bIdx = Math.floor((dtValues[i] - dtMin) / binStep);
      if (bIdx >= 0 && bIdx < numBins) binCounts[bIdx]++;
    }

    var maxCount = Math.max.apply(null, binCounts) || 1;
    var barW = plotW / numBins;
    ctx.fillStyle = pal.bar;
    for (var b = 0; b < numBins; b++) {
      if (binCounts[b] === 0) continue;
      var barH = (binCounts[b] / maxCount) * (plotH - 8);
      ctx.fillRect(padL + b * barW + 1, padT + plotH - barH, Math.max(2, barW - 2), barH);
    }

    // Mean line
    var clampedMean = Math.max(dtMin, Math.min(dtMax, mean));
    var meanX = padL + ((clampedMean - dtMin) / (dtMax - dtMin)) * plotW;
    ctx.strokeStyle = pal.fault;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(meanX, padT);
    ctx.lineTo(meanX, padT + plotH);
    ctx.stroke();

    var meanLabel = 'Mean: ' + formatSigned(mean, 2) + ' s';
    var mlW = ctx.measureText(meanLabel).width;
    var labelX = meanX + 6 + mlW > w - padR ? meanX - mlW - 6 : meanX + 6;
    ctx.fillStyle = pal.fault;
    ctx.fillText(meanLabel, labelX, padT + 10);

    ctx.fillStyle = pal.muted;
    [-2.0, -1.0, 0.0, 1.0, 2.0].forEach(function (sec) {
      var sx = padL + ((sec - dtMin) / (dtMax - dtMin)) * plotW;
      var txt = (sec > 0 ? '+' : '') + sec.toFixed(1) + ' s';
      ctx.fillText(txt, sx - ctx.measureText(txt).width / 2, h - 8);
    });
  }

  function redrawCurrentCharts() {
    if (state.activeTab === 'rf') {
      drawSwrPlot(canvasSwr, state.antenna.sweep, state.antenna.customText ? null : state.antenna.baselineSweep);
    } else if (state.activeTab === 'audio' && state.audio.analysis) {
      drawWaveform(canvasWaveform, state.audio.samples);
      drawAudioSpectrum(canvasAudioSpectrum, state.audio.analysis.binFreqs, state.audio.analysis.spectrumDb, state.audio.analysis.dominantHumHz);
    } else if (state.activeTab === 'rfi' && state.rfi.analysis) {
      drawRfiPlot(canvasRfi, state.rfi.analysis.freqs, state.rfi.analysis.baseDb, state.rfi.analysis.currDb);
    } else if (state.activeTab === 'digital' && state.timing.analysis) {
      drawDtHistogram(canvasDt, state.timing.dtList, state.timing.analysis.meanDt);
    }
  }

  window.addEventListener('resize', redrawCurrentCharts);

  // --- 9. Report Exporter (Markdown & JSON) ---
  var btnExportMd = document.getElementById('btn-export-md');
  var btnExportJson = document.getElementById('btn-export-json');
  var btnCopyReport = document.getElementById('btn-copy-report');
  var reportOutput = document.getElementById('report-text-area');

  function generateMarkdownReport() {
    var dateStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    var md = [];
    md.push('# ham-radio-doctor — Diagnostic Session Report');
    md.push('Generated: ' + dateStr + ' UTC (offline client-side evaluation)');
    md.push('');
    md.push('## 1. Evidence Ladder Summary');

    if (state.ladder && state.ladder.hypotheses.length > 0) {
      var supported = state.ladder.hypotheses.filter(function (h) {
        return h.probability === 'HIGH' || h.probability === 'MEDIUM';
      });
      if (supported.length > 0) {
        supported.forEach(function (h) {
          var label = h.probability === 'HIGH' ? 'SUPPORTED' : 'PARTIAL / REVIEW';
          md.push('- **[' + label + '] ' + h.title + '**');
          md.push('  - Next check: ' + h.remedy);
        });
      } else {
        md.push('No fault hypothesis is currently supported by the evaluated evidence. All checked parameters are within nominal bounds.');
      }
      md.push('');
      md.push('### Evidence Pool');
      state.ladder.evidencePool.forEach(function (e) {
        md.push('- [' + e.level + '] (' + e.category + ') ' + e.text);
      });
    }

    md.push('');
    md.push('## 2. RF & Antenna');
    if (state.rf.calc) {
      if (state.rf.calc.valid) {
        md.push('- Forward Power: ' + state.rf.pf + ' W');
        md.push('- Reflected Power: ' + state.rf.pr + ' W');
        md.push('- SWR: ' + (state.rf.calc.swr === Infinity ? '∞' : state.rf.calc.swr.toFixed(2)) + ':1');
        md.push('- Return Loss: ' + (state.rf.calc.returnLossDb === Infinity ? '>40' : state.rf.calc.returnLossDb.toFixed(1)) + ' dB');
        md.push('- Mismatch Loss: ' + (state.rf.calc.mismatchLossDb === Infinity ? '∞' : state.rf.calc.mismatchLossDb.toFixed(2)) + ' dB');
      } else {
        md.push('- Power Reading: INVALID (' + state.rf.calc.error + ')');
      }
    }
    if (state.antenna.sweep && state.antenna.sweep.valid) {
      md.push('- Antenna Source: ' + (state.antenna.customFileName || state.antenna.preset));
      md.push('- Resonance Frequency: ' + state.antenna.sweep.resonanceMhz.toFixed(3) + ' MHz');
      md.push('- Minimum SWR: ' + state.antenna.sweep.resonanceSwr.toFixed(2) + ':1');
      if (state.antenna.comparison && state.antenna.comparison.valid) {
        md.push('- Shift vs Baseline: ' + formatSigned(state.antenna.comparison.shiftKhz, 1) + ' kHz');
      }
    }

    md.push('');
    md.push('## 3. Audio');
    if (state.audio.analysis && state.audio.analysis.valid) {
      md.push('- Source: ' + (state.audio.customFileName || state.audio.preset));
      md.push('- Sample Rate: ' + Math.round(state.audio.analysis.sampleRate) + ' Hz');
      md.push('- Peak: ' + state.audio.analysis.peakLevel.toFixed(3) + ' FS | RMS: ' + state.audio.analysis.rmsLevel.toFixed(3) + ' FS');
      md.push('- Clipped Samples: ' + state.audio.analysis.clippingPercent.toFixed(1) + '%');
      md.push('- DC Offset: ' + formatSigned(state.audio.analysis.dcOffset, 3) + ' FS');
      md.push('- Mains Hum: ' + (state.audio.analysis.humDetected ? state.audio.analysis.dominantHumHz + ' Hz (' + formatSigned(state.audio.analysis.humProminenceDb, 1) + ' dB)' : 'None detected'));
    }

    md.push('');
    md.push('## 4. RFI A/B Differential');
    if (state.rfi.analysis && state.rfi.analysis.valid) {
      md.push('- Scenario: ' + state.rfi.preset);
      md.push('- Mean Floor Delta (ON - OFF): ' + formatSigned(state.rfi.analysis.meanIncreaseDb, 1) + ' dB');
      md.push('- Periodic Comb: ' + (state.rfi.analysis.combDetected ? 'YES (~' + Math.round(state.rfi.analysis.combSpacingHz) + ' Hz)' : 'NO'));
    }

    md.push('');
    md.push('## 5. Digital Timing & PPM');
    if (state.timing.analysis && state.timing.analysis.valid) {
      md.push('- WSJT-X Mean DT: ' + formatSigned(state.timing.analysis.meanDt, 2) + ' s (std: ' + state.timing.analysis.stdDt.toFixed(2) + ' s, N=' + state.timing.analysis.count + ')');
      md.push('- Timing Status: ' + state.timing.analysis.status);
    }
    if (state.ppm.calc && state.ppm.calc.valid) {
      md.push('- Frequency Offset: ' + formatSigned(state.ppm.calc.deltaHz, 1) + ' Hz (' + formatSigned(state.ppm.calc.ppm, 2) + ' ppm)');
    }

    md.push('');
    md.push('## 6. Station Configuration Changes (vs Last Known Good)');
    if (state.stationDiff.diff) {
      if (state.stationDiff.diff.changesCount === 0) {
        md.push('No configuration differences detected.');
      } else {
        state.stationDiff.diff.diffs.forEach(function (d) {
          md.push('- **' + d.label + '**: `' + d.oldValue + '` -> `' + d.newValue + '` (' + d.significance + ')');
        });
      }
    }

    return md.join('\n');
  }

  function updateReportDisplay() {
    if (reportOutput) reportOutput.value = generateMarkdownReport();
  }

  if (btnExportMd) {
    btnExportMd.addEventListener('click', function () {
      updateReportDisplay();
      var blob = new Blob([reportOutput.value], { type: 'text/markdown;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'ham-radio-doctor-report.md';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  if (btnExportJson) {
    btnExportJson.addEventListener('click', function () {
      var exportPayload = {
        generatedUtc: new Date().toISOString(),
        rf: state.rf,
        antenna: {
          source: state.antenna.customFileName || state.antenna.preset,
          resonanceMhz: state.antenna.sweep && state.antenna.sweep.valid ? state.antenna.sweep.resonanceMhz : null,
          resonanceSwr: state.antenna.sweep && state.antenna.sweep.valid ? state.antenna.sweep.resonanceSwr : null,
          comparison: state.antenna.comparison
        },
        audio: state.audio.analysis ? {
          source: state.audio.customFileName || state.audio.preset,
          sampleRate: state.audio.analysis.sampleRate,
          peakLevel: state.audio.analysis.peakLevel,
          rmsLevel: state.audio.analysis.rmsLevel,
          clippingPercent: state.audio.analysis.clippingPercent,
          dcOffset: state.audio.analysis.dcOffset,
          humDetected: state.audio.analysis.humDetected,
          dominantHumHz: state.audio.analysis.dominantHumHz
        } : null,
        rfi: state.rfi.analysis ? {
          preset: state.rfi.preset,
          meanIncreaseDb: state.rfi.analysis.meanIncreaseDb,
          combDetected: state.rfi.analysis.combDetected,
          combSpacingHz: state.rfi.analysis.combSpacingHz
        } : null,
        timing: state.timing.analysis,
        ppm: state.ppm.calc,
        stationDiff: state.stationDiff.diff,
        ladder: state.ladder
      };
      var blob = new Blob([JSON.stringify(exportPayload, null, 2)], { type: 'application/json;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = 'ham-radio-doctor-session.json';
      a.click();
      URL.revokeObjectURL(url);
    });
  }

  if (btnCopyReport) {
    btnCopyReport.addEventListener('click', function () {
      updateReportDisplay();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(reportOutput.value).then(function () {
          var orig = btnCopyReport.textContent;
          btnCopyReport.textContent = 'Copied';
          setTimeout(function () { btnCopyReport.textContent = orig; }, 1600);
        });
      }
    });
  }

  // --- Initial Activation ---
  var initThemeMode = document.documentElement.getAttribute('data-theme-mode') || 'system';
  applyThemeMode(initThemeMode, false);
  updateRfState();
  updateAntennaSweep();
  updateAudioDoctor();
  updateRfiLab();
  updateDigitalTiming();
  updateStationDiff();
  updateReportDisplay();
});
