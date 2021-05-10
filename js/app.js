/**
 * app.js - ham-radio-doctor client-side diagnostic controller and plotter (ES / EN)
 * Public Domain (CC0 1.0 Universal)
 */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var engine = window.HamDoctorEngine;
  if (!engine) {
    console.error('HamDoctorEngine not found.');
    return;
  }

  // --- Offline Bilingual Dictionary (ES default / EN secondary) ---
  var I18N = {
    es: {
      page_title: 'ham-radio-doctor — Diagnóstico de Estaciones de Radioaficionado / Station Diagnostics',
      masthead_desc: 'Diagnóstico basado en evidencia para estaciones — RF, audio, RFI, timing digital y diff de configuración',
      lang_group_aria: 'Idioma',
      lang_label: 'Idioma:',
      theme_group_aria: 'Tema de color',
      theme_label: 'Tema:',
      theme_system: 'Sistema',
      theme_dark: 'Oscuro',
      theme_light: 'Claro',
      sidebar_aria: 'Secciones de diagnóstico y resumen de sesión',
      nav_aria: 'Módulos de diagnóstico',
      modules_heading: 'Módulos',
      nav_overview: '1. Evidencia y Resumen',
      nav_rf: '2. RF, SWR y S1P',
      nav_audio: '3. Audio y Clipping',
      nav_rfi: '4. Laboratorio RFI A/B',
      nav_digital: '5. Timing y PPM',
      nav_diff: '6. Diff de Estación',
      nav_report: '7. Exportar Reporte',
      session_case_legend: 'Caso de Sesión',
      session_case_label: 'Cargar caso de referencia',
      case_baseline: 'Baseline (todo nominal)',
      case_ft8_overdrive: 'Saturación de audio TX FT8',
      case_audio_swap: 'Windows cambió el dispositivo de audio TX',
      case_clock_drift: 'Deriva de reloj de PC (+1.8 s)',
      case_antenna_shift: 'Dipolo 40 m desintonizado por lluvia',
      case_rfi_smps: 'RFI de peine periódico (fuente SMPS)',
      case_custom: 'Entradas personalizadas / modificadas',
      session_case_hint: 'Carga entradas coherentes en todos los módulos o permite ingresar mediciones propias debajo.',
      subsystem_heading: 'Estado por Subsistema',
      subsystem_table_aria: 'Resumen de diagnóstico por subsistema',
      sub_audio: 'Audio',
      sub_rf: 'RF',
      sub_antenna: 'Antena',
      sub_rfi: 'RFI A/B',
      sub_timing: 'Timing',
      sub_config: 'Config',
      chain_aria: 'Cadena de señal de la estación',
      chain_label: 'Cadena de Señal de la Estación',
      chain_note: 'Seleccioná un bloque para inspeccionar sus mediciones',
      chain_pc: 'PC / Reloj',
      chain_audio: 'Audio E/S',
      chain_rig: 'Transceptor',
      chain_tuner: 'Sintonizador / Puente',
      chain_feedline: 'Línea de bajada',
      chain_ant: 'Antena',
      chain_not_measured: 'Sin medir',
      h2_overview: '1. Escalera de Evidencia y Resumen de Sesión',
      h3_hypotheses: 'Hipótesis Evaluadas',
      h3_evidence_pool: 'Evidencia Activa',
      th_level: 'Nivel',
      th_domain: 'Dominio',
      th_observation: 'Observación / Derivación',
      h2_rf: '2. Potencia RF, SWR y Touchstone (.s1p)',
      lead_rf: 'Los cálculos del acoplador direccional asumen una impedancia de referencia de 50 &Omega; y lecturas válidas de potencia (P<sub>f</sub> &gt; 0 y P<sub>r</sub> &le; P<sub>f</sub>).',
      legend_coupler: 'Acoplador Direccional y Calculadora SWR',
      label_pf: 'Potencia Directa P<sub>f</sub> (W)',
      label_pr: 'Potencia Reflejada P<sub>r</sub> (W)',
      aria_pf_slider: 'Control deslizante de potencia directa',
      aria_pr_slider: 'Control deslizante de potencia reflejada',
      rf_test_points: 'Puntos de prueba:',
      rf_preset_1: '1.0:1 Adaptada',
      rf_preset_3: '3.0:1 (Foldback)',
      rf_preset_open: 'Abierto / Corto',
      rf_preset_invalid: 'Inválido (P<sub>r</sub> &gt; P<sub>f</sub>)',
      th_quantity: 'Magnitud',
      th_value: 'Valor',
      th_units: 'Unidades',
      th_note: 'Nota',
      metric_swr: 'Relación de Onda Estacionaria (SWR)',
      metric_gamma: 'Coeficiente de Reflexión |&Gamma;|',
      metric_rl: 'Pérdida de Retorno (RL)',
      metric_ml: 'Pérdida por Desadaptación (L<sub>m</sub>)',
      metric_pnet: 'Potencia Directa Neta (P<sub>f</sub> &minus; P<sub>r</sub>)',
      metric_pnet_note: 'Entregada a la línea (salvedad de calibración del medidor)',
      legend_s1p: 'Barrido Touchstone de Antena (.s1p)',
      label_ant_preset: 'Escenario de barrido de referencia',
      ant_dipole_40m: 'Dipolo 40 m (Baseline @ 7.100 MHz)',
      ant_rain_40m: 'Dipolo 40 m (Desintonizado por lluvia / humedad: &minus;85 kHz)',
      ant_broken_radial: 'Vertical 40 m (Pérdida de tierra elevada / radiales faltantes)',
      ant_yagi_20m: 'Yagi 20 m de 3 elementos (@ 14.175 MHz)',
      ant_open: 'Coaxil abierto / pin central desconectado',
      label_file_s1p: 'O cargá un archivo Touchstone local (.s1p)',
      btn_use_preset: 'Usar preset',
      aria_canvas_swr: 'Gráfico de SWR vs frecuencia',
      th_parameter: 'Parámetro',
      metric_fres: 'Frecuencia de Resonancia (SWR mín.)',
      metric_swrmin: 'SWR Mínimo',
      metric_zres: 'Impedancia Compleja Z en Resonancia',
      metric_bw: 'Ancho de Banda SWR 2:1',
      h2_audio: '3. Niveles de Audio, Clipping y Hum de 50/60 Hz',
      lead_audio: 'Evalúa pico/RMS en el dominio del tiempo, recorte plano (&ge; 0.985 FS), offset DC y espectro DFT con ventana Hann hasta 3000 Hz.',
      legend_audio_source: 'Fuente de Audio',
      label_audio_preset: 'Señal de prueba de referencia',
      aud_clean: 'Doble tono limpio (700 Hz + 1900 Hz, &minus;3 dBFS)',
      aud_overdrive: 'Saturación de audio TX (recorte plano / clipping)',
      aud_hum_50: 'Hum de red 50 Hz y armónicos (100 / 150 Hz)',
      aud_hum_60: 'Hum de red 60 Hz y armónicos (120 / 180 Hz)',
      aud_dc: 'Offset DC (sesgo +0.22 FS)',
      label_file_wav: 'O analizá un archivo WAV local',
      h3_waveform: 'Forma de Onda en el Tiempo (Escala Completa Normalizada)',
      aria_canvas_wave: 'Gráfico de osciloscopio de forma de onda de audio',
      h3_audio_spec: 'Espectro DFT de Audio (0 – 3000 Hz, Ventana Hann)',
      aria_canvas_spec: 'Gráfico de espectro de frecuencia de audio',
      h3_audio_params: 'Parámetros de Audio Medidos',
      th_metric: 'Métrica',
      metric_fs: 'Frecuencia de Muestreo',
      metric_peak: 'Amplitud Pico',
      metric_rms: 'Nivel RMS',
      metric_crest: 'Factor de Cresta (Pico / RMS)',
      unit_ratio: 'relación',
      metric_clip: 'Muestras Saturadas (&ge; 0.985 FS)',
      metric_dc: 'Offset DC',
      metric_hum: 'Detección de Hum de Red (50 / 60 Hz)',
      h2_rfi: '4. Espectro Diferencial RFI (Prueba A/B)',
      lead_rfi: 'Compara la captura baseline (dispositivo sospechoso APAGADO) contra la captura activa (ENCENDIDO) en la misma escala para aislar fuentes locales de ruido.',
      legend_rfi: 'Comparación Encendido / Apagado del Dispositivo Sospechoso',
      label_rfi_preset: 'Escenario de captura A/B',
      rfi_clean: 'Sin interferencia (Dispositivo OFF coincide con ON)',
      rfi_smps: 'Fuente conmutada / driver LED (peine armónico periódico)',
      rfi_plasma: 'Elevación de ruido de banda ancha (+14 dB en piso)',
      aria_canvas_rfi: 'Gráfico de espectro diferencial RFI',
      metric_rfi_rise: 'Delta Medio del Piso de Ruido (ON &minus; OFF)',
      metric_rfi_comb: 'Peine Espectral Periódico Detectado',
      h2_digital: '5. Timing Digital (WSJT-X DT) y Calibración de Frecuencia (PPM)',
      lead_digital: 'Un único DT puede reflejar el error del reloj remoto; un desvío medio sistemático con baja dispersión en múltiples decodificaciones apunta a deriva del reloj local.',
      legend_dt: 'Distribución de Timing Decodificado en WSJT-X (DT)',
      label_dt_preset: 'Distribución DT de referencia',
      dt_normal: 'Reloj NTP sincronizado (|&mu;| &lt; 0.1 s)',
      dt_drift: 'Deriva sistemática de reloj de PC (desvío +1.8 s)',
      dt_jitter: 'Alto jitter de buffer / audio (&sigma; elevado)',
      label_dt_custom: 'O ingresá muestras DT propias (segundos, separadas por coma/espacio)',
      ph_dt_custom: 'ej. 0.1, 0.2, 0.0, -0.1, 0.1',
      btn_apply: 'Aplicar',
      aria_canvas_dt: 'Histograma de DT de WSJT-X',
      th_statistic: 'Estadístico',
      metric_dt_mean: 'DT Medio (&mu;)',
      metric_dt_std: 'Desviación Estándar (&sigma;)',
      metric_dt_count: 'Cantidad de Decodificaciones (N)',
      unit_samples: 'muestras',
      metric_dt_status: 'Evaluación de Timing',
      legend_ppm: 'Error de Oscilador de Referencia (PPM)',
      label_ppm_meas: 'Frecuencia Medida f<sub>m</sub> (Hz)',
      label_ppm_ref: 'Frecuencia de Referencia f<sub>r</sub> (Hz — WWV / CHU / GPSDO)',
      metric_ppm_delta: 'Desvío de Frecuencia (&Delta;f = f<sub>m</sub> &minus; f<sub>r</sub>)',
      metric_ppm_err: 'Error Relativo (&Delta;f<sub>ppm</sub>)',
      formula_ppm: 'Fórmula: <span class="mono">&Delta;f<sub>ppm</sub> = 10<sup>6</sup> &times; (f<sub>m</sub> &minus; f<sub>r</sub>) / f<sub>r</sub></span>. Errores proporcionales a la frecuencia portadora entre bandas sugieren deriva del oscilador maestro más que un offset fijo de BFO.',
      h2_diff: '6. Diff de Snapshot de Estación ("¿Qué cambió desde el Last Known Good?")',
      lead_diff: 'Compara la configuración actual de la estación contra el último snapshot verificado funcionando. Un cambio de parámetro es evidencia observada, no prueba automática de causalidad.',
      legend_diff: 'Comparación de Snapshots',
      label_diff_scenario: 'Escenario de comparación',
      diff_none: 'Sin cambios (idéntico al Last Known Good)',
      diff_audio_swap: 'El SO cambió el audio TX a Realtek Microphone Array',
      diff_samplerate: 'Cambió la frecuencia de muestreo (48000 Hz -> 44100 Hz)',
      diff_antenna: 'Puerto de antena conmutado a Carga Fantasma',
      diff_clock: 'Sincronización NTP del sistema deshabilitada',
      chk_show_unchanged: 'Mostrar parámetros sin cambios en la tabla',
      th_lkg: 'Last Known Good',
      th_current: 'Estación Actual',
      th_status_note: 'Estado y Nota',
      h2_report: '7. Exportación de Reporte Diagnóstico',
      lead_report: 'Reporte determinístico de sesión generado localmente a partir de las mediciones activas. Ningún dato sale de tu navegador.',
      btn_copy_md: 'Copiar Markdown',
      btn_download_md: 'Descargar .md',
      btn_download_json: 'Descargar .json',
      aria_report_area: 'Reporte diagnóstico Markdown generado',
      footer_license: '<strong>ham-radio-doctor</strong> — Los archivos originales del proyecto se dedican al dominio público bajo <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0 Universal</a> (<a href="LICENSE">LICENSE</a>). Los paquetes externos de Python/sistema instalados por separado conservan sus propias licencias.',
      footer_safety: 'Herramienta de diagnóstico de sólo lectura — nunca activa PTT automáticamente. Los transmisores RF, amplificadores y fuentes de alimentación manejan tensiones y corrientes RF peligrosas; no abrir equipos energizados.'
    },
    en: {
      page_title: 'ham-radio-doctor — Station Diagnostics & Troubleshooting',
      masthead_desc: 'Evidence-based station troubleshooting — RF, audio, RFI, digital timing & configuration diff',
      lang_group_aria: 'Language',
      lang_label: 'Language:',
      theme_group_aria: 'Color theme',
      theme_label: 'Theme:',
      theme_system: 'System',
      theme_dark: 'Dark',
      theme_light: 'Light',
      sidebar_aria: 'Diagnostic sections and session summary',
      nav_aria: 'Diagnostic modules',
      modules_heading: 'Modules',
      nav_overview: '1. Evidence & Summary',
      nav_rf: '2. RF, SWR & S1P',
      nav_audio: '3. Audio & Clipping',
      nav_rfi: '4. RFI A/B Lab',
      nav_digital: '5. Timing & PPM',
      nav_diff: '6. Station Diff',
      nav_report: '7. Report Export',
      session_case_legend: 'Session Case',
      session_case_label: 'Load reference case',
      case_baseline: 'Baseline (all nominal)',
      case_ft8_overdrive: 'FT8 TX audio overdrive',
      case_audio_swap: 'Windows changed TX audio device',
      case_clock_drift: 'PC clock drift (+1.8 s)',
      case_antenna_shift: 'Rain-detuned 40m dipole',
      case_rfi_smps: 'SMPS periodic comb RFI',
      case_custom: 'Custom / modified inputs',
      session_case_hint: 'Sets matching inputs across modules or lets you enter your own measurements below.',
      subsystem_heading: 'Subsystem Status',
      subsystem_table_aria: 'Subsystem diagnostic summary',
      sub_audio: 'Audio',
      sub_rf: 'RF',
      sub_antenna: 'Antenna',
      sub_rfi: 'RFI A/B',
      sub_timing: 'Timing',
      sub_config: 'Config',
      chain_aria: 'Station signal chain',
      chain_label: 'Station Signal Chain',
      chain_note: 'Select a block to inspect its measurements',
      chain_pc: 'PC / Clock',
      chain_audio: 'Audio I/O',
      chain_rig: 'Transceiver',
      chain_tuner: 'Tuner / Bridge',
      chain_feedline: 'Feedline',
      chain_ant: 'Antenna',
      chain_not_measured: 'Not measured',
      h2_overview: '1. Evidence Ladder & Session Summary',
      h3_hypotheses: 'Evaluated Hypotheses',
      h3_evidence_pool: 'Active Evidence Pool',
      th_level: 'Level',
      th_domain: 'Domain',
      th_observation: 'Observation / Derivation',
      h2_rf: '2. RF Power, SWR & Touchstone (.s1p)',
      lead_rf: 'Directional coupler calculations assume a 50 &Omega; reference impedance and valid power readings (P<sub>f</sub> &gt; 0 and P<sub>r</sub> &le; P<sub>f</sub>).',
      legend_coupler: 'Directional Coupler & SWR Calculator',
      label_pf: 'Forward Power P<sub>f</sub> (W)',
      label_pr: 'Reflected Power P<sub>r</sub> (W)',
      aria_pf_slider: 'Forward power slider',
      aria_pr_slider: 'Reflected power slider',
      rf_test_points: 'Test points:',
      rf_preset_1: '1.0:1 Match',
      rf_preset_3: '3.0:1 (Foldback)',
      rf_preset_open: 'Open / Short',
      rf_preset_invalid: 'Invalid (P<sub>r</sub> &gt; P<sub>f</sub>)',
      th_quantity: 'Quantity',
      th_value: 'Value',
      th_units: 'Units',
      th_note: 'Note',
      metric_swr: 'Standing Wave Ratio (SWR)',
      metric_gamma: 'Reflection Coefficient |&Gamma;|',
      metric_rl: 'Return Loss (RL)',
      metric_ml: 'Mismatch Loss (L<sub>m</sub>)',
      metric_pnet: 'Net Forward Power (P<sub>f</sub> &minus; P<sub>r</sub>)',
      metric_pnet_note: 'Delivered into feedline (uncalibrated meter caveat)',
      legend_s1p: 'Antenna Touchstone Sweep (.s1p)',
      label_ant_preset: 'Reference sweep scenario',
      ant_dipole_40m: '40m Dipole (Baseline @ 7.100 MHz)',
      ant_rain_40m: '40m Dipole (Rain / moisture detuned: &minus;85 kHz)',
      ant_broken_radial: '40m Vertical (Elevated ground loss / missing radials)',
      ant_yagi_20m: '20m 3-Element Yagi (@ 14.175 MHz)',
      ant_open: 'Coaxial Open / Detached Center Pin',
      label_file_s1p: 'Or load local Touchstone file (.s1p)',
      btn_use_preset: 'Use preset',
      aria_canvas_swr: 'SWR vs frequency sweep plot',
      th_parameter: 'Parameter',
      metric_fres: 'Resonance Frequency (min SWR)',
      metric_swrmin: 'Minimum SWR',
      metric_zres: 'Complex Impedance Z at Resonance',
      metric_bw: '2:1 SWR Bandwidth',
      h2_audio: '3. Audio Levels, Clipping & 50/60 Hz Hum',
      lead_audio: 'Evaluates time-domain peak/RMS, flat-top clipping (&ge; 0.985 FS), DC offset, and Hann-windowed DFT spectrum up to 3000 Hz.',
      legend_audio_source: 'Audio Source',
      label_audio_preset: 'Reference test signal',
      aud_clean: 'Clean two-tone (700 Hz + 1900 Hz, &minus;3 dBFS)',
      aud_overdrive: 'TX audio overdrive (flat-topped clipping)',
      aud_hum_50: '50 Hz mains hum & harmonics (100 / 150 Hz)',
      aud_hum_60: '60 Hz mains hum & harmonics (120 / 180 Hz)',
      aud_dc: 'DC offset (+0.22 FS bias)',
      label_file_wav: 'Or analyze a local WAV file',
      h3_waveform: 'Time-Domain Waveform (Normalized Full Scale)',
      aria_canvas_wave: 'Audio waveform oscilloscope plot',
      h3_audio_spec: 'Audio DFT Spectrum (0 – 3000 Hz, Hann Window)',
      aria_canvas_spec: 'Audio frequency spectrum plot',
      h3_audio_params: 'Measured Audio Parameters',
      th_metric: 'Metric',
      metric_fs: 'Sample Rate',
      metric_peak: 'Peak Amplitude',
      metric_rms: 'RMS Level',
      metric_crest: 'Crest Factor (Peak / RMS)',
      unit_ratio: 'ratio',
      metric_clip: 'Clipped Samples (&ge; 0.985 FS)',
      metric_dc: 'DC Offset',
      metric_hum: 'Mains Hum Detection (50 / 60 Hz)',
      h2_rfi: '4. RFI Differential Spectrum (A/B Test)',
      lead_rfi: 'Compares baseline capture (suspect device OFF) against active capture (suspect device ON) on the same scale to isolate local noise sources.',
      legend_rfi: 'Suspect Device Toggle Comparison',
      label_rfi_preset: 'A/B capture scenario',
      rfi_clean: 'No interference (Device OFF matches Device ON)',
      rfi_smps: 'Switch-mode power supply / LED driver (periodic harmonic comb)',
      rfi_plasma: 'Broadband hash elevation (+14 dB floor rise)',
      aria_canvas_rfi: 'RFI differential spectrum plot',
      metric_rfi_rise: 'Mean Noise Floor Delta (ON &minus; OFF)',
      metric_rfi_comb: 'Periodic Spectral Comb Detected',
      h2_digital: '5. Digital Timing (WSJT-X DT) & Frequency Calibration (PPM)',
      lead_digital: 'A single decode DT can reflect a remote station\'s clock error; systematic mean offset with low spread across many decodes points to local clock drift.',
      legend_dt: 'WSJT-X Decoded Timing Distribution (DT)',
      label_dt_preset: 'Reference DT distribution',
      dt_normal: 'Synchronized NTP clock (|&mu;| &lt; 0.1 s)',
      dt_drift: 'Systematic PC clock drift (+1.8 s shift)',
      dt_jitter: 'High buffer / audio jitter (high &sigma;)',
      label_dt_custom: 'Or enter custom DT samples (seconds, comma/space separated)',
      ph_dt_custom: 'e.g. 0.1, 0.2, 0.0, -0.1, 0.1',
      btn_apply: 'Apply',
      aria_canvas_dt: 'WSJT-X DT histogram plot',
      th_statistic: 'Statistic',
      metric_dt_mean: 'Mean DT (&mu;)',
      metric_dt_std: 'Standard Deviation (&sigma;)',
      metric_dt_count: 'Decodes Count (N)',
      unit_samples: 'samples',
      metric_dt_status: 'Timing Assessment',
      legend_ppm: 'Reference Oscillator Error (PPM)',
      label_ppm_meas: 'Measured Frequency f<sub>m</sub> (Hz)',
      label_ppm_ref: 'Reference Frequency f<sub>r</sub> (Hz — WWV / CHU / GPSDO)',
      metric_ppm_delta: 'Frequency Offset (&Delta;f = f<sub>m</sub> &minus; f<sub>r</sub>)',
      metric_ppm_err: 'Relative Error (&Delta;f<sub>ppm</sub>)',
      formula_ppm: 'Formula: <span class="mono">&Delta;f<sub>ppm</sub> = 10<sup>6</sup> &times; (f<sub>m</sub> &minus; f<sub>r</sub>) / f<sub>r</sub></span>. Scale errors proportional to carrier frequency across bands suggest master-oscillator calibration drift rather than a fixed BFO offset.',
      h2_diff: '6. Station Snapshot Diff ("What changed since Last Known Good?")',
      lead_diff: 'Compares the current station configuration against the last verified working snapshot. A parameter change is observed evidence, not automatic proof of causality.',
      legend_diff: 'Snapshot Comparison',
      label_diff_scenario: 'Comparison scenario',
      diff_none: 'No changes (identical to Last Known Good)',
      diff_audio_swap: 'OS changed TX audio device to Realtek Microphone Array',
      diff_samplerate: 'Audio sample rate changed (48000 Hz -> 44100 Hz)',
      diff_antenna: 'Antenna port switched to Dummy Load',
      diff_clock: 'System NTP clock sync disabled',
      chk_show_unchanged: 'Show unchanged parameters in table',
      th_lkg: 'Last Known Good',
      th_current: 'Current Station',
      th_status_note: 'Status & Note',
      h2_report: '7. Diagnostic Report Export',
      lead_report: 'Deterministic session report generated locally from the active measurements. No data leaves your browser.',
      btn_copy_md: 'Copy Markdown',
      btn_download_md: 'Download .md',
      btn_download_json: 'Download .json',
      aria_report_area: 'Generated Markdown diagnostic report',
      footer_license: '<strong>ham-radio-doctor</strong> — Original project files dedicated to the public domain under <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0 1.0 Universal</a> (<a href="LICENSE">LICENSE</a>). External Python/system packages installed separately retain their own licenses.',
      footer_safety: 'Read-only diagnostic tool — never keys PTT automatically. RF transmitters, amplifiers, and power supplies carry hazardous voltages and RF currents; do not open energized equipment.'
    }
  };

  var currentLang = document.documentElement.getAttribute('lang') === 'en' ? 'en' : 'es';

  function isEs() {
    return currentLang === 'es';
  }

  function t(esText, enText) {
    return isEs() ? esText : enText;
  }

  // --- Dynamic Translation Helpers (keeps HamDoctorEngine API/tests untouched) ---
  function translateRfStatus(status) {
    if (!isEs()) return status;
    var map = {
      EXCELLENT: 'EXCELENTE',
      ACCEPTABLE: 'ACEPTABLE',
      WARNING: 'ADVERTENCIA',
      DANGER: 'PELIGRO',
      INVALID: 'INVÁLIDO'
    };
    return map[status] || status;
  }

  function translateRfMessage(calc) {
    if (!isEs()) return calc.valid ? calc.message : calc.error;
    if (!calc.valid) {
      if (calc.error && calc.error.indexOf('exceed') !== -1) {
        return 'La potencia reflejada (Pr) no puede superar la potencia directa (Pf). Revisá la orientación del acoplador direccional.';
      }
      return 'La potencia directa (Pf) debe ser mayor a 0 W.';
    }
    if (calc.status === 'DANGER') {
      return 'SWR excesivo (> 3.0:1). Riesgo inmediato de foldback o daño en etapa final (PA). Revisá antena, sintonizador o línea.';
    }
    if (calc.status === 'WARNING') {
      return 'SWR elevado (> 2.0:1). El circuito de protección del transceptor reducirá la potencia de salida (foldback).';
    }
    if (calc.status === 'ACCEPTABLE') {
      return 'SWR aceptable (1.5–2.0:1). Pérdida por desadaptación de hasta 0.51 dB.';
    }
    return 'Operación normal. Potencia reflejada despreciable.';
  }

  function translateAntennaFindings(comp) {
    if (!isEs()) return comp.findings;
    var out = [];
    if (Math.abs(comp.shiftHz) > 50e3) {
      if (comp.shiftHz < 0) {
        out.push('La resonancia bajó ' + (Math.abs(comp.shiftHz) / 1e3).toFixed(1) + ' kHz. Compatible con carga por humedad/lluvia, cambios dieléctricos cercanos o alargamiento físico.');
      } else {
        out.push('La resonancia subió ' + (comp.shiftHz / 1e3).toFixed(1) + ' kHz. Compatible con acortamiento físico, desplazamiento mecánico o elementos de carga desconectados.');
      }
    }
    if (comp.swrChange > 0.4) {
      out.push('El SWR mínimo se degradó en +' + comp.swrChange.toFixed(2) + '. Indica desadaptación de impedancia, radiales de tierra degradados o conector oxidado.');
    } else if (comp.swrChange < -0.3) {
      out.push('El SWR mínimo mejoró en ' + comp.swrChange.toFixed(2) + '.');
    }
    return out;
  }

  function translateAudioFindings(an) {
    if (!isEs()) return an.findings;
    var out = [];
    if (an.clippingPercent > 1.0) {
      out.push('Se detectó clipping de audio significativo (' + an.clippingPercent.toFixed(1) + '% de muestras recortadas). Saturación de audio TX o entrada de placa de sonido.');
    }
    if (an.humDetected) {
      out.push('Se detectó componente de hum de red en ' + an.dominantHumHz + ' Hz (' + an.humProminenceDb.toFixed(1) + ' dB sobre el piso). Compatible con acoplamiento de red, ingreso por malla o lazo de masa.');
    }
    if (Math.abs(an.dcOffset) > 0.08) {
      out.push('Se detectó offset DC apreciable (' + (an.dcOffset > 0 ? '+' : '') + an.dcOffset.toFixed(3) + ' FS). Revisá los capacitores de acoplamiento de la placa de sonido.');
    }
    return out;
  }

  function translateRfiFindings(an) {
    if (!isEs()) return an.findings;
    if (an.presetKey === 'smps_charger') {
      return ['Se detectó patrón de peine armónico periódico (espaciado ~' + Math.round(an.combSpacingHz) + ' Hz). Característico de fuente conmutada (SMPS) sin blindaje o driver LED.'];
    }
    if (an.presetKey === 'plasma_tv') {
      return ['Elevación severa del piso de ruido de banda ancha (+' + an.meanIncreaseDb.toFixed(1) + ' dB en promedio). Enmascara señales débiles en la banda pasante.'];
    }
    return ['Sin diferencia significativa de RFI entre Dispositivo OFF y Dispositivo ON.'];
  }

  function translateTimingStatus(status) {
    if (!isEs()) return status;
    var map = {
      NORMAL: 'NORMAL',
      CLOCK_DRIFT: 'DERIVA DE RELOJ',
      SEVERE_OFFSET: 'DESVÍO SEVERO',
      HIGH_JITTER: 'ALTO JITTER'
    };
    return map[status] || status;
  }

  function translateTimingFindings(an) {
    if (!isEs()) return an.findings;
    if (an.status === 'CLOCK_DRIFT') {
      return ['Desvío sistemático de DT de ' + (an.meanDt > 0 ? '+' : '') + an.meanDt.toFixed(2) + ' s con baja dispersión (std=' + an.stdDt.toFixed(2) + ' s). El reloj del sistema está desincronizado. Sincronizá vía NTP/Dimension4.'];
    }
    if (an.status === 'SEVERE_OFFSET') {
      return ['DT medio elevado (' + an.meanDt.toFixed(2) + ' s). Las señales quedarán truncadas o fallará la decodificación en los bordes de bloque.'];
    }
    if (an.status === 'HIGH_JITTER') {
      return ['Alta varianza de DT (std=' + an.stdDt.toFixed(2) + ' s). Indica jitter de latencia de audio en red o demoras pesadas de CPU.'];
    }
    return ['Distribución DT dentro de límites normales para FT8/FT4 (|media| < 0.5 s, std < 0.4 s).'];
  }

  function getSnapshotFieldLabel(key) {
    var mapEs = {
      rigModel: 'Modelo de Transceptor',
      audioTxDevice: 'Dispositivo de Audio TX',
      audioRxDevice: 'Dispositivo de Audio RX',
      sampleRate: 'Frecuencia de Muestreo',
      antenna: 'Antena Seleccionada',
      feedline: 'Línea de Bajada',
      tunerActive: 'Sintonizador Interno/Externo',
      catBaud: 'Velocidad Interfaz CAT',
      clockSynced: 'Sincronización NTP del Sistema'
    };
    var mapEn = {
      rigModel: 'Transceiver Model',
      audioTxDevice: 'TX Audio Device',
      audioRxDevice: 'RX Audio Device',
      sampleRate: 'Audio Sample Rate',
      antenna: 'Selected Antenna',
      feedline: 'Feedline',
      tunerActive: 'Internal/External Tuner',
      catBaud: 'CAT Interface Baud',
      clockSynced: 'System NTP Clock Sync'
    };
    return isEs() ? (mapEs[key] || key) : (mapEn[key] || key);
  }

  function translateDiffSignificance(d) {
    if (!isEs()) return d.significance;
    if (d.key === 'audioTxDevice') {
      return 'CRÍTICO: Cambió el destino de salida de audio. Si pasó a parlantes del sistema o micrófono integrado, el transmisor recibirá ruido acústico o silencio.';
    }
    if (d.key === 'antenna') {
      return 'ALTO: Cambió el puerto de antena. Verificá resonancia de banda y estado de bypass del sintonizador.';
    }
    if (d.key === 'sampleRate') {
      return 'MEDIO: Una diferencia de frecuencia de muestreo puede causar cortes de buffer, clics o corrimientos de tono en modos digitales.';
    }
    if (d.key === 'clockSynced' && d.newValue === 'false') {
      return 'ALTO: Se perdió la sincronización de reloj. La decodificación FT8/FT4 se degradará en pocas horas.';
    }
    return 'INFORMATIVO: Parámetro modificado.';
  }

  function translateLevel(level) {
    if (!isEs()) return level;
    return level === 'OBSERVED' ? 'OBSERVADO' : (level === 'DERIVED' ? 'DERIVADO' : level);
  }

  function translateCategory(cat) {
    if (!isEs()) return cat;
    var map = { ANTENNA: 'ANTENA', RF: 'RF', AUDIO: 'AUDIO', TIMING: 'TIMING', RFI: 'RFI', CONFIG: 'CONFIG' };
    return map[cat] || cat;
  }

  function translateEvidenceText(ev) {
    if (!isEs()) return ev.text;
    var d = ev.data || {};
    if (ev.category === 'RF') {
      if (d.pf !== undefined && d.pr !== undefined) {
        return 'Potencia directa medida: ' + d.pf + ' W, Potencia reflejada: ' + d.pr + ' W';
      }
      if (d.swr !== undefined) {
        return 'SWR calculado: ' + (d.swr === Infinity ? '∞' : d.swr.toFixed(2)) + ':1 (Pérdida de retorno: ' + (d.rl === Infinity ? '>40' : d.rl.toFixed(1)) + ' dB)';
      }
      return 'Lectura de potencia inconsistente: ' + translateRfMessage(state.rf.calc || { valid: false, error: ev.text });
    }
    if (ev.category === 'AUDIO') {
      if (d.peak !== undefined) {
        return 'Nivel pico de audio: ' + d.peak.toFixed(3) + ' (RMS: ' + d.rms.toFixed(3) + ')';
      }
      if (d.clipping !== undefined) {
        return 'Muestras saturadas (clipping): ' + d.clipping.toFixed(1) + '% de la duración';
      }
      if (d.humHz !== undefined) {
        return 'Pico de hum de red detectado en ' + d.humHz + ' Hz (' + d.promDb.toFixed(1) + ' dB de prominencia)';
      }
    }
    if (ev.category === 'ANTENNA' && d.shiftKhz !== undefined) {
      return 'Frecuencia de resonancia de antena desplazada ' + d.shiftKhz.toFixed(1) + ' kHz (cambio SWR: ' + (d.swrChange >= 0 ? '+' : '') + d.swrChange.toFixed(2) + ')';
    }
    if (ev.category === 'TIMING' && d.meanDt !== undefined) {
      return 'Distribución DT WSJT-X: Media = ' + d.meanDt.toFixed(2) + ' s, Std = ' + d.stdDt.toFixed(2) + ' s (N=' + (state.timing.analysis ? state.timing.analysis.count : '?') + ')';
    }
    if (ev.category === 'RFI') {
      if (d.combSpacingHz !== undefined) {
        return 'El espectro diferencial A/B muestra peine periódico (~' + Math.round(d.combSpacingHz) + ' Hz) y elevación de piso de +' + d.meanIncreaseDb.toFixed(1) + ' dB con dispositivo ON';
      }
      if (d.meanIncreaseDb !== undefined) {
        return 'El espectro diferencial A/B muestra elevación de piso de banda ancha de ' + (d.meanIncreaseDb >= 0 ? '+' : '') + d.meanIncreaseDb.toFixed(1) + ' dB con dispositivo ON';
      }
    }
    if (ev.category === 'CONFIG' && d.key) {
      return 'Diff de configuración: ' + getSnapshotFieldLabel(d.key) + ' cambió de "' + d.oldValue + '" a "' + d.newValue + '"';
    }
    return ev.text;
  }

  function translateHypothesis(hyp) {
    if (!isEs()) return hyp;
    var title = hyp.title;
    var unknowns = hyp.unknowns.slice();
    var remedy = hyp.remedy;
    var supportedBy = hyp.supportedBy.slice();
    var contradictedBy = hyp.contradictedBy.slice();

    if (hyp.title.indexOf('TX Audio Overdrive') !== -1) {
      title = 'Saturación de Audio TX / Recorte ALC';
      unknowns = ['Ancho de banda RF realmente ocupado (requiere WebSDR o analizador de espectro)'];
      remedy = 'Reducí el deslizador de audio TX en WSJT-X o en el mezclador del SO hasta que el medidor ALC apenas se active.';
      if (state.audio.analysis && state.audio.analysis.clippingPercent > 1.0) {
        supportedBy = ['Se detectó clipping de audio digital (' + state.audio.analysis.clippingPercent.toFixed(1) + '% de muestras)'];
      } else {
        contradictedBy = ['No se encontró clipping de audio significativo en la prueba'];
      }
    } else if (hyp.title.indexOf('Antenna Detuning') !== -1) {
      title = 'Desintonización de Antena por Humedad Ambiental / Cambio Mecánico';
      unknowns = ['Inspección visual del alambre de antena', 'Estado de ingreso de humedad en la línea de bajada'];
      remedy = 'Volvé a barrer la antena con analizador en toda la banda para verificar si la resonancia se corrió o si hubo corte.';
      if (state.antenna.comparison && Math.abs(state.antenna.comparison.shiftHz) > 40e3) {
        supportedBy = ['La resonancia se desplazó ' + state.antenna.comparison.shiftKhz.toFixed(1) + ' kHz respecto al baseline'];
      } else if (state.rf.calc && state.rf.calc.valid && state.rf.calc.swr > 2.0) {
        supportedBy = ['SWR de operación elevado (' + state.rf.calc.swr.toFixed(2) + ':1)'];
      } else if (state.rf.calc && state.rf.calc.valid && state.rf.calc.swr < 1.4) {
        contradictedBy = ['El SWR de operación de la antena es normal (' + state.rf.calc.swr.toFixed(2) + ':1)'];
      }
    } else if (hyp.title.indexOf('PC Clock Timing') !== -1) {
      title = 'Desincronización del Reloj de la PC';
      unknowns = ['Latencia del servidor NTP y nivel de stratum'];
      remedy = 'Forzá la sincronización NTP con w32tm /resync o una utilidad dedicada como Dimension 4 / Meinberg NTP.';
      if (state.timing.analysis && Math.abs(state.timing.analysis.meanDt) > 1.2 && state.timing.analysis.stdDt < 0.45) {
        supportedBy = ['Sesgo consistente de DT de ' + state.timing.analysis.meanDt.toFixed(2) + ' s con baja desviación estándar'];
      } else if (state.timing.analysis && Math.abs(state.timing.analysis.meanDt) < 0.5) {
        contradictedBy = ['Las señales decodificadas tienen DT medio normal (' + state.timing.analysis.meanDt.toFixed(2) + ' s)'];
      }
    } else if (hyp.title.indexOf('Mains-Frequency Hum') !== -1) {
      title = 'Componente de Hum de Red (50/60 Hz) en la Ruta de Audio';
      unknowns = ['Puesta a tierra física y blindaje de cables entre PC y transceptor'];
      remedy = 'Probá la ruta de audio con aislación galvánica 1:1 o fuente a batería para confirmar si el hum sigue la red eléctrica.';
      if (state.audio.analysis && state.audio.analysis.humDetected) {
        supportedBy = ['Se detectó pico armónico de red en ' + state.audio.analysis.dominantHumHz + ' Hz (' + state.audio.analysis.humProminenceDb.toFixed(1) + ' dB de prominencia)'];
      } else {
        contradictedBy = ['No se detectaron picos espectrales de 50/60 Hz por encima del piso'];
      }
    } else if (hyp.title.indexOf('Station Configuration Regression') !== -1) {
      title = 'Regresión de Configuración de Estación (vs. Last Known Good)';
      unknowns = ['Si actualizaciones del SO o reinicios modificaron ajustes no capturados en el snapshot'];
      remedy = 'Restaurá el parámetro modificado a su valor Last Known Good y volvé a probar un cambio por vez.';
      if (state.stationDiff.diff && state.stationDiff.diff.changesCount > 0) {
        supportedBy = state.stationDiff.diff.diffs.map(function (item) {
          return getSnapshotFieldLabel(item.key) + ' cambió: "' + item.oldValue + '" -> "' + item.newValue + '"';
        });
      } else {
        contradictedBy = ['Todos los parámetros registrados coinciden con el baseline Last Known Good'];
      }
    } else if (hyp.title.indexOf('Local RFI Source') !== -1) {
      title = 'Fuente Local de RFI Acoplada a la Banda Pasante del Receptor';
      unknowns = ['Ruta de acoplamiento (conducida por alimentación AC/DC vs. radiada hacia antena/línea)'];
      remedy = 'Repetí la prueba A/B con choke de modo común o carga fantasma en la entrada del receptor para separar ingreso radiado de conducido.';
      if (state.rfi.analysis && state.rfi.analysis.combDetected) {
        supportedBy = [
          'Aparece peine periódico (~' + Math.round(state.rfi.analysis.combSpacingHz) + ' Hz de espaciado) cuando el dispositivo sospechoso está ON',
          'El piso de ruido medio subió +' + state.rfi.analysis.meanIncreaseDb.toFixed(1) + ' dB en estado ON'
        ];
      } else if (state.rfi.analysis && state.rfi.analysis.meanIncreaseDb > 3.0) {
        supportedBy = ['El piso de ruido de banda ancha subió +' + state.rfi.analysis.meanIncreaseDb.toFixed(1) + ' dB en estado ON'];
      } else {
        contradictedBy = ['El diferencial OFF vs. ON no muestra elevación significativa del piso ni líneas de peine'];
      }
    }

    return {
      title: title,
      probability: hyp.probability,
      supportedBy: supportedBy,
      contradictedBy: contradictedBy,
      unknowns: unknowns,
      remedy: remedy
    };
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

  // --- Language Switcher (ES default / EN secondary) ---
  var langButtons = document.querySelectorAll('[data-lang-choice]');

  function applyLanguage(lang, persist) {
    currentLang = lang === 'en' ? 'en' : 'es';
    document.documentElement.setAttribute('lang', currentLang);
    var dict = I18N[currentLang];
    document.title = dict.page_title;

    if (persist) {
      try {
        localStorage.setItem('hrd-lang', currentLang);
      } catch (e) {
        // Storage unavailable; keep in-memory language state.
      }
    }

    langButtons.forEach(function (btn) {
      var active = btn.getAttribute('data-lang-choice') === currentLang;
      btn.setAttribute('aria-checked', active ? 'true' : 'false');
      btn.classList.toggle('is-active', active);
    });

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      var key = el.getAttribute('data-i18n');
      if (dict[key] !== undefined) el.textContent = dict[key];
    });
    document.querySelectorAll('[data-i18n-html]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-html');
      if (dict[key] !== undefined) el.innerHTML = dict[key];
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-placeholder');
      if (dict[key] !== undefined) el.setAttribute('placeholder', dict[key]);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(function (el) {
      var key = el.getAttribute('data-i18n-aria');
      if (dict[key] !== undefined) el.setAttribute('aria-label', dict[key]);
    });

    if (state && state.rf.calc !== null) {
      updateRfState();
      updateAntennaSweep();
      updateAudioDoctor();
      updateRfiLab();
      updateDigitalTiming();
      updateStationDiff();
      updateReportDisplay();
      redrawCurrentCharts();
    }
  }

  langButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyLanguage(btn.getAttribute('data-lang-choice'), true);
    });
  });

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
  var SNAPSHOT_KEYS = [
    'rigModel',
    'audioTxDevice',
    'audioRxDevice',
    'sampleRate',
    'antenna',
    'feedline',
    'tunerActive',
    'catBaud',
    'clockSynced'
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
    document.getElementById('val-swr').textContent = calc.valid ? (calc.swr === Infinity ? '∞' : calc.swr.toFixed(2)) : t('INVÁLIDO', 'INVALID');
    document.getElementById('val-rl').textContent = calc.valid ? (calc.returnLossDb === Infinity ? '> 40.0' : calc.returnLossDb.toFixed(1)) : '--';
    document.getElementById('val-ml').textContent = calc.valid ? (calc.mismatchLossDb === Infinity ? '∞' : calc.mismatchLossDb.toFixed(2)) : '--';
    document.getElementById('val-pnet').textContent = calc.valid ? calc.netPowerW.toFixed(1) : '--';
    document.getElementById('val-gamma').textContent = calc.valid ? calc.gamma.toFixed(3) : '--';

    var statusEl = document.getElementById('rf-status-badge');
    if (statusEl) {
      statusEl.textContent = translateRfStatus(calc.status);
      statusEl.className = 'mono ' + (calc.status === 'EXCELLENT' || calc.status === 'ACCEPTABLE' ? 'status-pass' : (calc.status === 'WARNING' ? 'status-review' : 'status-fail'));
    }

    var msgEl = document.getElementById('rf-status-msg');
    if (msgEl) {
      msgEl.textContent = translateRfMessage(calc);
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
        s1pSourceNote.textContent = t(
          'Fuente: archivo local "' + state.antenna.customFileName + '"',
          'Source: local file "' + state.antenna.customFileName + '"'
        );
      }
      if (btnClearS1p) btnClearS1p.hidden = false;
    } else {
      state.antenna.sweep = engine.parseTouchstone(engine.generateAntennaSweep(key));
      if (s1pSourceNote) {
        s1pSourceNote.textContent = t(
          'Fuente: barrido de referencia integrado (' + key + ')',
          'Source: built-in reference sweep (' + key + ')'
        );
      }
      if (btnClearS1p) btnClearS1p.hidden = true;
    }

    var sw = state.antenna.sweep;
    var compEl = document.getElementById('ant-comparison-msg');

    if (sw && sw.valid) {
      document.getElementById('val-ant-fres').textContent = sw.resonanceMhz.toFixed(3);
      document.getElementById('val-ant-swrmin').textContent = sw.resonanceSwr.toFixed(2);
      document.getElementById('val-ant-zres').textContent = Math.round(sw.resonanceZReal) + (sw.resonanceZImag >= 0 ? '+' : '') + Math.round(sw.resonanceZImag) + 'j';
      document.getElementById('val-ant-bw').textContent = sw.bandwidth2SwrKhz > 0 ? sw.bandwidth2SwrKhz.toFixed(0) : t('0 (ninguno <= 2:1)', '0 (none <= 2:1)');

      var sameBand = !state.antenna.customText ||
        (sw.fStartHz <= state.antenna.baselineSweep.fStopHz && sw.fStopHz >= state.antenna.baselineSweep.fStartHz);

      if (sameBand) {
        state.antenna.comparison = engine.compareAntennaBaselines(state.antenna.baselineSweep, sw);
      } else {
        state.antenna.comparison = { valid: true, shiftHz: 0, shiftKhz: 0, swrChange: 0, findings: [] };
      }

      if (compEl) {
        if (!sameBand) {
          compEl.textContent = t(
            'Archivo .s1p local fuera del rango de frecuencia del baseline (' + (sw.fStartHz / 1e6).toFixed(3) + '–' + (sw.fStopHz / 1e6).toFixed(3) + ' MHz). No hay baseline coincidente para comparar.',
            'Loaded local .s1p file outside baseline frequency span (' + (sw.fStartHz / 1e6).toFixed(3) + '–' + (sw.fStopHz / 1e6).toFixed(3) + ' MHz). No matching baseline stored for comparison.'
          );
          compEl.classList.remove('is-fault');
        } else if (state.antenna.comparison.findings.length > 0) {
          compEl.textContent = translateAntennaFindings(state.antenna.comparison).join(' ');
          compEl.classList.add('is-fault');
        } else {
          compEl.textContent = t(
            'El barrido coincide con el baseline de referencia. No se detectó corrimiento significativo de resonancia ni SWR mínimo.',
            'Sweep matches reference baseline. No significant resonance or minimum-SWR shift detected.'
          );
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
        compEl.textContent = t('Error al leer Touchstone: ', 'Touchstone parse error: ') + (sw && sw.error ? sw.error : t('Archivo .s1p inválido.', 'Invalid .s1p file.'));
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
      if (wavSourceNote) {
        wavSourceNote.textContent = t(
          'Fuente: WAV local "' + state.audio.customFileName + '"',
          'Source: local WAV "' + state.audio.customFileName + '"'
        );
      }
      if (btnClearWav) btnClearWav.hidden = false;
    } else {
      var gen = engine.generateAudioSamples(key, 12000, 0.4);
      samples = gen.samples;
      sampleRate = gen.sampleRate;
      if (wavSourceNote) {
        wavSourceNote.textContent = t(
          'Fuente: señal de prueba sintética 12 kHz (' + key + ')',
          'Source: synthetic 12 kHz test signal (' + key + ')'
        );
      }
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
        humEl.textContent = an.dominantHumHz + ' Hz (' + formatSigned(an.humProminenceDb, 1) + t(' dB sobre la mediana)', ' dB above median)');
        humEl.className = 'mono status-fail';
      } else {
        humEl.textContent = t('Ninguno detectado', 'None detected');
        humEl.className = 'mono status-pass';
      }

      var findingsEl = document.getElementById('audio-findings-msg');
      if (findingsEl) {
        if (an.findings.length > 0) {
          findingsEl.textContent = translateAudioFindings(an).join(' ');
          findingsEl.classList.add('is-fault');
        } else {
          findingsEl.textContent = t(
            'Niveles de audio normales. No se detectó clipping, offset DC ni hum de 50/60 Hz.',
            'Audio levels normal. No clipping, DC offset or 50/60 Hz hum detected.'
          );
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
        if (wavSourceNote) {
          wavSourceNote.textContent = t(
            'Error: Web Audio API no está soportada en este navegador.',
            'Error: Web Audio API is not supported in this browser.'
          );
        }
        return;
      }
      var reader = new FileReader();
      reader.onload = function () {
        var ctx = new AudioCtx();
        ctx.decodeAudioData(reader.result.slice(0), function (buffer) {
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
          if (wavSourceNote) {
            wavSourceNote.textContent = t(
              'Error: no se pudo decodificar "' + file.name + '" como audio WAV.',
              'Error: could not decode "' + file.name + '" as WAV audio.'
            );
          }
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
      combEl.textContent = an.combDetected
        ? t('SÍ (~' + Math.round(an.combSpacingHz) + ' Hz de espaciado)', 'YES (~' + Math.round(an.combSpacingHz) + ' Hz spacing)')
        : 'NO';
      combEl.className = 'mono ' + (an.combDetected ? 'status-fail' : 'status-pass');

      var rfiMsg = document.getElementById('rfi-findings-msg');
      if (rfiMsg) {
        rfiMsg.textContent = translateRfiFindings(an).join(' ');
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
        dtStatusEl.textContent = translateTimingStatus(an.status);
        dtStatusEl.className = 'mono ' + (an.status === 'NORMAL' ? 'status-pass' : 'status-fail');
      }

      var dtFindings = document.getElementById('dt-findings-msg');
      if (dtFindings) {
        dtFindings.textContent = translateTimingFindings(an).join(' ');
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
    SNAPSHOT_KEYS.forEach(function (key) {
      var changed = diffMap[key];
      if (!changed && !showAll) return;

      var label = getSnapshotFieldLabel(key);
      var oldVal = state.stationDiff.baseline[key];
      var newVal = state.stationDiff.current[key];

      if (changed) {
        rows.push(
          '<tr class="diff-changed-row">' +
            '<td><strong>' + escapeHtml(label) + '</strong></td>' +
            '<td class="mono">' + escapeHtml(oldVal) + '</td>' +
            '<td class="mono"><strong>' + escapeHtml(newVal) + '</strong></td>' +
            '<td><span class="tag-changed">' + t('[CAMBIADO]', '[CHANGED]') + '</span> ' + escapeHtml(translateDiffSignificance(changed)) + '</td>' +
          '</tr>'
        );
      } else {
        rows.push(
          '<tr>' +
            '<td>' + escapeHtml(label) + '</td>' +
            '<td class="mono">' + escapeHtml(oldVal) + '</td>' +
            '<td class="mono">' + escapeHtml(newVal) + '</td>' +
            '<td><span class="tag-same">' + t('sin cambios', 'unchanged') + '</span></td>' +
          '</tr>'
        );
      }
    });

    if (rows.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4" class="mono">' + t(
        'No se detectaron diferencias respecto al baseline Last Known Good.',
        'No differences detected against Last Known Good baseline.'
      ) + '</td></tr>';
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
    var label = status === 'PASS' ? t('OK', 'PASS') : (status === 'REVIEW' ? t('REVISAR', 'REVIEW') : t('FALLA', 'FAIL'));
    el.textContent = label;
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
        nodeAudio.querySelector('.node-state').textContent = isSwap
          ? t('Disp. cambiado', 'Device changed')
          : 'Clipping ' + state.audio.analysis.clippingPercent.toFixed(1) + '%';
      } else if (isHum || isDc) {
        audioStatus = 'REVIEW';
        nodeAudio.className = 'chain-node state-review';
        nodeAudio.querySelector('.node-state').textContent = isHum
          ? t('Hum ' + state.audio.analysis.dominantHumHz + ' Hz', state.audio.analysis.dominantHumHz + ' Hz hum')
          : t('Offset DC', 'DC offset');
      } else {
        nodeAudio.className = 'chain-node';
        nodeAudio.querySelector('.node-state').textContent = t('Lineal', 'Linear');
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
        nodeRig.querySelector('.node-state').textContent = t('Pr>Pf inválido', 'Invalid P_r>P_f');
      } else if (rf && rf.swr > 2.0) {
        nodeRig.className = 'chain-node state-review';
        nodeRig.querySelector('.node-state').textContent = t('Riesgo foldback', 'Foldback risk');
      } else {
        nodeRig.className = 'chain-node';
        nodeRig.querySelector('.node-state').textContent = 'Normal';
      }
    }

    if (nodeTuner && rf) {
      nodeTuner.className = 'chain-node' + (!rf.valid || rf.swr > 3.0 ? ' state-fail' : (rf.swr > 2.0 ? ' state-review' : ''));
      nodeTuner.querySelector('.node-state').textContent = rf.valid
        ? ('SWR ' + (rf.swr === Infinity ? '∞' : rf.swr.toFixed(2)) + ':1')
        : t('Revisar puente', 'Check coupler');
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
          ? (t('SWR mín. ', 'Min SWR ') + state.antenna.sweep.resonanceSwr.toFixed(2))
          : ('SWR ' + (antSwr === Infinity ? '∞' : antSwr.toFixed(1)) + ':1');
      } else if (isDetuned) {
        antStatus = 'REVIEW';
        nodeAnt.className = 'chain-node state-review';
        nodeAnt.querySelector('.node-state').textContent = t('Desvío ', 'Shift ') + formatSigned(shiftKhz, 0) + ' kHz';
      } else {
        nodeAnt.className = 'chain-node';
        nodeAnt.querySelector('.node-state').textContent = t('Adaptada', 'Matched');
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
    var dispHyps = ladder.hypotheses.map(translateHypothesis);

    var summaryLine = document.getElementById('overview-summary-line');
    if (summaryLine) {
      var activeHigh = dispHyps.filter(function (h) { return h.probability === 'HIGH'; });
      var activeMed = dispHyps.filter(function (h) { return h.probability === 'MEDIUM'; });
      if (activeHigh.length > 0) {
        if (isEs()) {
          summaryLine.textContent = activeHigh.length + ' hipótesis ' + (activeHigh.length === 1 ? 'respaldada' : 'respaldadas') + ': ' +
            activeHigh.map(function (h) { return h.title; }).join('; ') +
            '. Inspeccioná la evidencia a favor, contradicciones e incógnitas sin resolver debajo.';
        } else {
          summaryLine.textContent = activeHigh.length + ' supported ' + (activeHigh.length === 1 ? 'hypothesis' : 'hypotheses') + ': ' +
            activeHigh.map(function (h) { return h.title; }).join('; ') +
            '. Inspect supporting evidence, contradictions, and unresolved unknowns below.';
        }
      } else if (activeMed.length > 0) {
        if (isEs()) {
          summaryLine.textContent = activeMed.length + ' hipótesis parcial / a revisar: ' +
            activeMed.map(function (h) { return h.title; }).join('; ') + '.';
        } else {
          summaryLine.textContent = activeMed.length + ' partial / review ' + (activeMed.length === 1 ? 'hypothesis' : 'hypotheses') + ': ' +
            activeMed.map(function (h) { return h.title; }).join('; ') + '.';
        }
      } else {
        summaryLine.textContent = t(
          'Ninguna hipótesis de falla está respaldada actualmente por las mediciones activas. Todos los subsistemas evaluados están dentro de límites nominales.',
          'No fault hypothesis is currently supported by the active measurements. All evaluated subsystems are within nominal bounds.'
        );
      }
    }

    var evCountEl = document.getElementById('evidence-count');
    if (evCountEl) evCountEl.textContent = String(ladder.evidencePool.length);

    var evBody = document.getElementById('evidence-pool-body');
    if (evBody) {
      evBody.innerHTML = ladder.evidencePool.map(function (ev) {
        return '<tr>' +
          '<td class="mono">' + escapeHtml(translateLevel(ev.level)) + '</td>' +
          '<td class="mono">' + escapeHtml(translateCategory(ev.category)) + '</td>' +
          '<td>' + escapeHtml(translateEvidenceText(ev)) + '</td>' +
        '</tr>';
      }).join('');
    }

    var hypContainer = document.getElementById('hypotheses-container');
    if (hypContainer) {
      hypContainer.innerHTML = dispHyps.map(function (hyp) {
        var verdictText = hyp.probability === 'HIGH'
          ? t('RESPALDADA', 'SUPPORTED')
          : (hyp.probability === 'MEDIUM' ? t('PARCIAL / REVISAR', 'PARTIAL / REVIEW') : t('NO RESPALDADA', 'NOT SUPPORTED'));
        var itemCls = hyp.probability === 'HIGH' ? ' is-supported' : (hyp.probability === 'MEDIUM' ? ' is-partial' : '');
        var verdictCls = hyp.probability === 'HIGH' ? 'verdict-high' : (hyp.probability === 'MEDIUM' ? 'verdict-medium' : 'verdict-low');
        var noneHtml = '<span class="mono">' + t('ninguna', 'none') + '</span>';

        var supHtml = hyp.supportedBy.length > 0
          ? '<ul>' + hyp.supportedBy.map(function (s) { return '<li>' + escapeHtml(s) + '</li>'; }).join('') + '</ul>'
          : noneHtml;

        var conHtml = hyp.contradictedBy.length > 0
          ? '<ul>' + hyp.contradictedBy.map(function (c) { return '<li>' + escapeHtml(c) + '</li>'; }).join('') + '</ul>'
          : noneHtml;

        var unkHtml = hyp.unknowns.length > 0
          ? '<ul>' + hyp.unknowns.map(function (u) { return '<li>' + escapeHtml(u) + '</li>'; }).join('') + '</ul>'
          : noneHtml;

        var nextCheckHtml = hyp.probability !== 'LOW'
          ? '<p class="next-check"><strong>' + t('Próxima verificación discriminante:', 'Next discriminating check:') + '</strong> ' + escapeHtml(hyp.remedy) + '</p>'
          : '';

        return '<article class="hypothesis-item' + itemCls + '">' +
          '<div class="hypothesis-head">' +
            '<span class="hypothesis-title">' + escapeHtml(hyp.title) + '</span>' +
            '<span class="hypothesis-verdict ' + verdictCls + '">[' + verdictText + ']</span>' +
          '</div>' +
          '<dl class="ladder-dl">' +
            '<dt class="dt-supports">' + t('Respalda', 'Supports') + '</dt><dd>' + supHtml + '</dd>' +
            '<dt class="dt-contradicts">' + t('Contradice', 'Contradicts') + '</dt><dd>' + conHtml + '</dd>' +
            '<dt>' + t('Desconocido', 'Unknown') + '</dt><dd>' + unkHtml + '</dd>' +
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
      ctx.fillText(t('Sin datos Touchstone válidos.', 'No valid Touchstone sweep data.'), 16, 30);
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

    ctx.strokeStyle = pal.axis;
    ctx.beginPath();
    ctx.moveTo(padL, padT);
    ctx.lineTo(padL, padT + plotH);
    ctx.stroke();

    var y2 = padT + plotH - ((2.0 - swrMin) / (swrMax - swrMin)) * plotH;
    ctx.save();
    ctx.strokeStyle = pal.fault;
    ctx.setLineDash([5, 4]);
    ctx.beginPath();
    ctx.moveTo(padL, y2);
    ctx.lineTo(w - padR, y2);
    ctx.stroke();
    ctx.restore();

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

    var resX = padL + ((sweep.resonanceHz - fMin) / (fMax - fMin)) * plotW;
    var resY = padT + plotH - ((Math.min(sweep.resonanceSwr, swrMax) - swrMin) / (swrMax - swrMin)) * plotH;
    ctx.fillStyle = pal.ink;
    ctx.beginPath();
    ctx.arc(resX, resY, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = pal.primary;
    ctx.fillText(t('— Activo', '— Active'), padL + 8, 14);
    if (baseline && baseline.valid) {
      ctx.fillStyle = pal.secondary;
      ctx.fillText(t('-- Baseline', '-- Baseline'), padL + 80, 14);
    }
    ctx.fillStyle = pal.fault;
    ctx.fillText(t('-- Ref. 2:1', '-- 2:1 ref'), padL + 170, 14);

    ctx.fillStyle = pal.muted;
    ctx.fillText((fMin / 1e6).toFixed(3) + ' MHz', padL, h - 10);
    var midText = sweep.resonanceMhz.toFixed(3) + t(' MHz (mín)', ' MHz (min)');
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
    ctx.fillText(t('-- Baseline (Disp. OFF)', '-- Baseline (Device OFF)'), padL + 8, 14);
    ctx.fillStyle = pal.fault;
    ctx.fillText(t('— Activo (Disp. ON)', '— Active (Device ON)'), padL + 195, 14);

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

    ctx.strokeStyle = pal.axis;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(padL, padT + plotH);
    ctx.lineTo(w - padR, padT + plotH);
    ctx.stroke();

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

    var clampedMean = Math.max(dtMin, Math.min(dtMax, mean));
    var meanX = padL + ((clampedMean - dtMin) / (dtMax - dtMin)) * plotW;
    ctx.strokeStyle = pal.fault;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(meanX, padT);
    ctx.lineTo(meanX, padT + plotH);
    ctx.stroke();

    var meanLabel = t('Media: ', 'Mean: ') + formatSigned(mean, 2) + ' s';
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
    md.push(t('# ham-radio-doctor — Reporte de Sesión Diagnóstica', '# ham-radio-doctor — Diagnostic Session Report'));
    md.push(t('Generado: ' + dateStr + ' UTC (evaluación local offline)', 'Generated: ' + dateStr + ' UTC (offline client-side evaluation)'));
    md.push('');
    md.push(t('## 1. Resumen de Escalera de Evidencia', '## 1. Evidence Ladder Summary'));

    if (state.ladder && state.ladder.hypotheses.length > 0) {
      var dispHyps = state.ladder.hypotheses.map(translateHypothesis);
      var supported = dispHyps.filter(function (h) {
        return h.probability === 'HIGH' || h.probability === 'MEDIUM';
      });
      if (supported.length > 0) {
        supported.forEach(function (h) {
          var label = h.probability === 'HIGH' ? t('RESPALDADA', 'SUPPORTED') : t('PARCIAL / REVISAR', 'PARTIAL / REVIEW');
          md.push('- **[' + label + '] ' + h.title + '**');
          md.push(t('  - Próxima verificación: ', '  - Next check: ') + h.remedy);
        });
      } else {
        md.push(t(
          'Ninguna hipótesis de falla está respaldada por la evidencia evaluada. Todos los parámetros verificados se encuentran en rango nominal.',
          'No fault hypothesis is currently supported by the evaluated evidence. All checked parameters are within nominal bounds.'
        ));
      }
      md.push('');
      md.push(t('### Evidencia Activa', '### Evidence Pool'));
      state.ladder.evidencePool.forEach(function (e) {
        md.push('- [' + translateLevel(e.level) + '] (' + translateCategory(e.category) + ') ' + translateEvidenceText(e));
      });
    }

    md.push('');
    md.push(t('## 2. RF y Antena', '## 2. RF & Antenna'));
    if (state.rf.calc) {
      if (state.rf.calc.valid) {
        md.push(t('- Potencia Directa: ', '- Forward Power: ') + state.rf.pf + ' W');
        md.push(t('- Potencia Reflejada: ', '- Reflected Power: ') + state.rf.pr + ' W');
        md.push('- SWR: ' + (state.rf.calc.swr === Infinity ? '∞' : state.rf.calc.swr.toFixed(2)) + ':1');
        md.push(t('- Pérdida de Retorno: ', '- Return Loss: ') + (state.rf.calc.returnLossDb === Infinity ? '>40' : state.rf.calc.returnLossDb.toFixed(1)) + ' dB');
        md.push(t('- Pérdida por Desadaptación: ', '- Mismatch Loss: ') + (state.rf.calc.mismatchLossDb === Infinity ? '∞' : state.rf.calc.mismatchLossDb.toFixed(2)) + ' dB');
      } else {
        md.push(t('- Lectura de Potencia: INVÁLIDA (', '- Power Reading: INVALID (') + translateRfMessage(state.rf.calc) + ')');
      }
    }
    if (state.antenna.sweep && state.antenna.sweep.valid) {
      md.push(t('- Fuente de Antena: ', '- Antenna Source: ') + (state.antenna.customFileName || state.antenna.preset));
      md.push(t('- Frecuencia de Resonancia: ', '- Resonance Frequency: ') + state.antenna.sweep.resonanceMhz.toFixed(3) + ' MHz');
      md.push(t('- SWR Mínimo: ', '- Minimum SWR: ') + state.antenna.sweep.resonanceSwr.toFixed(2) + ':1');
      if (state.antenna.comparison && state.antenna.comparison.valid) {
        md.push(t('- Corrimiento vs. Baseline: ', '- Shift vs Baseline: ') + formatSigned(state.antenna.comparison.shiftKhz, 1) + ' kHz');
      }
    }

    md.push('');
    md.push('## 3. Audio');
    if (state.audio.analysis && state.audio.analysis.valid) {
      md.push(t('- Fuente: ', '- Source: ') + (state.audio.customFileName || state.audio.preset));
      md.push(t('- Frecuencia de Muestreo: ', '- Sample Rate: ') + Math.round(state.audio.analysis.sampleRate) + ' Hz');
      md.push(t('- Pico: ', '- Peak: ') + state.audio.analysis.peakLevel.toFixed(3) + ' FS | RMS: ' + state.audio.analysis.rmsLevel.toFixed(3) + ' FS');
      md.push(t('- Muestras Saturadas: ', '- Clipped Samples: ') + state.audio.analysis.clippingPercent.toFixed(1) + '%');
      md.push('- Offset DC: ' + formatSigned(state.audio.analysis.dcOffset, 3) + ' FS');
      md.push(t('- Hum de Red: ', '- Mains Hum: ') + (state.audio.analysis.humDetected ? state.audio.analysis.dominantHumHz + ' Hz (' + formatSigned(state.audio.analysis.humProminenceDb, 1) + ' dB)' : t('Ninguno detectado', 'None detected')));
    }

    md.push('');
    md.push(t('## 4. Diferencial RFI A/B', '## 4. RFI A/B Differential'));
    if (state.rfi.analysis && state.rfi.analysis.valid) {
      md.push(t('- Escenario: ', '- Scenario: ') + state.rfi.preset);
      md.push(t('- Delta Medio de Piso (ON - OFF): ', '- Mean Floor Delta (ON - OFF): ') + formatSigned(state.rfi.analysis.meanIncreaseDb, 1) + ' dB');
      md.push(t('- Peine Periódico: ', '- Periodic Comb: ') + (state.rfi.analysis.combDetected ? t('SÍ (~', 'YES (~') + Math.round(state.rfi.analysis.combSpacingHz) + ' Hz)' : 'NO'));
    }

    md.push('');
    md.push(t('## 5. Timing Digital y PPM', '## 5. Digital Timing & PPM'));
    if (state.timing.analysis && state.timing.analysis.valid) {
      md.push(t('- DT Medio WSJT-X: ', '- WSJT-X Mean DT: ') + formatSigned(state.timing.analysis.meanDt, 2) + ' s (std: ' + state.timing.analysis.stdDt.toFixed(2) + ' s, N=' + state.timing.analysis.count + ')');
      md.push(t('- Estado de Timing: ', '- Timing Status: ') + translateTimingStatus(state.timing.analysis.status));
    }
    if (state.ppm.calc && state.ppm.calc.valid) {
      md.push(t('- Desvío de Frecuencia: ', '- Frequency Offset: ') + formatSigned(state.ppm.calc.deltaHz, 1) + ' Hz (' + formatSigned(state.ppm.calc.ppm, 2) + ' ppm)');
    }

    md.push('');
    md.push(t('## 6. Cambios de Configuración de Estación (vs. Last Known Good)', '## 6. Station Configuration Changes (vs Last Known Good)'));
    if (state.stationDiff.diff) {
      if (state.stationDiff.diff.changesCount === 0) {
        md.push(t('No se detectaron diferencias de configuración.', 'No configuration differences detected.'));
      } else {
        state.stationDiff.diff.diffs.forEach(function (d) {
          md.push('- **' + getSnapshotFieldLabel(d.key) + '**: `' + d.oldValue + '` -> `' + d.newValue + '` (' + translateDiffSignificance(d) + ')');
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
          var orig = I18N[currentLang].btn_copy_md;
          btnCopyReport.textContent = t('Copiado', 'Copied');
          setTimeout(function () { btnCopyReport.textContent = I18N[currentLang].btn_copy_md || orig; }, 1600);
        });
      }
    });
  }

  // --- Initial Activation ---
  var initThemeMode = document.documentElement.getAttribute('data-theme-mode') || 'system';
  applyThemeMode(initThemeMode, false);
  applyLanguage(currentLang, false);
  updateRfState();
  updateAntennaSweep();
  updateAudioDoctor();
  updateRfiLab();
  updateDigitalTiming();
  updateStationDiff();
  updateReportDisplay();
});
