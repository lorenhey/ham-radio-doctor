# ham-radio-doctor

[Español](#español) · [English](#english)

---

## Español

Herramienta en Python y aplicación web local para diagnóstico de estaciones de radioaficionado. Analiza archivos de audio WAV, lecturas de potencia/SWR, barridos Touchstone (`.s1p`), espectros RFI A/B, offsets de tiempo en WSJT-X, logs ADIF y diferencias de configuración entre snapshots.

Operación en modo sólo lectura: no activa PTT ni modifica ajustes del transceptor.

### Módulos

- `core`: modelos de estación (`StationSnapshot`, `diff`) y sesión de diagnóstico (`DiagnosticSession`).
- `diagnostics.audio`: nivel pico, RMS, factor de cresta, offset DC, clipping y detección de hum de 50/60 Hz en WAV.
- `diagnostics.rf`: cálculo de SWR, return loss, mismatch loss y control de lecturas de potencia (`Pr > Pf`, discrepancias entre medidores).
- `diagnostics.antenna`: lectura de archivos Touchstone `.s1p` con `scikit-rf`, frecuencia de resonancia, impedancia, ancho de banda SWR <= 2 y comparación contra baseline.
- `diagnostics.interference`: comparación diferencial de espectros (dispositivo apagado vs. encendido) y detección de peines armónicos.
- `diagnostics.digital`: estadísticas de `DT` de WSJT-X y cálculo de error de frecuencia en ppm.
- `adapters`: cliente de sólo lectura para `rigctld` (Hamlib), parser ADIF y adaptador WSJT-X.
- `cli` / `gui`: interfaz de consola (`hrd`, `ham-radio-doctor`) e interfaz de escritorio en PySide6 (`hrd-gui`).

### Instalación

Requiere Python 3.12+ y `uv`:

```bash
git clone https://github.com/lorenhey/ham-radio-doctor.git
cd ham-radio-doctor
uv sync
```

### Uso

```bash
uv run hrd audio archivo.wav
uv run hrd swr antena.s1p
uv run hrd diff
uv run hrd demo
uv run hrd-gui
```

### Tests

```bash
uv run pytest -v
node tests/test_engine.js
```

### Licencia

El contenido original del repositorio se dedica al dominio público bajo [CC0 1.0 Universal](LICENSE) (`CC0-1.0`). Las dependencias externas instaladas por separado conservan sus licencias originales.

---

## English

Python toolkit and offline web application for amateur radio station diagnostics. Analyzes WAV audio recordings, forward/reflected power and SWR readings, Touchstone (`.s1p`) antenna sweeps, A/B differential RFI spectra, WSJT-X timing offsets, ADIF logs, and configuration diffs between station snapshots.

Read-only operation: never keys PTT or alters transceiver settings.

### Modules

- `core`: station models (`StationSnapshot`, `diff`) and diagnostic session tracking (`DiagnosticSession`).
- `diagnostics.audio`: peak level, RMS, crest factor, DC offset, clipping, and 50/60 Hz mains hum detection on WAV files.
- `diagnostics.rf`: SWR, return loss, mismatch loss, and power reading sanity checks (`Pr > Pf`, meter discrepancies).
- `diagnostics.antenna`: Touchstone `.s1p` parsing via `scikit-rf`, resonance frequency, impedance, SWR <= 2 bandwidth, and baseline comparison.
- `diagnostics.interference`: differential spectrum comparison (suspect device OFF vs. ON) and periodic harmonic comb detection.
- `diagnostics.digital`: WSJT-X `DT` distribution statistics and frequency error calculation in ppm.
- `adapters`: read-only `rigctld` (Hamlib) client, ADIF parser, and WSJT-X adapter.
- `cli` / `gui`: command-line interface (`hrd`, `ham-radio-doctor`) and PySide6 desktop interface (`hrd-gui`).

### Installation

Requires Python 3.12+ and `uv`:

```bash
git clone https://github.com/lorenhey/ham-radio-doctor.git
cd ham-radio-doctor
uv sync
```

### Usage

```bash
uv run hrd audio file.wav
uv run hrd swr antenna.s1p
uv run hrd diff
uv run hrd demo
uv run hrd-gui
```

### Tests

```bash
uv run pytest -v
node tests/test_engine.js
```

### License

Original repository content is dedicated to the public domain under [CC0 1.0 Universal](LICENSE) (`CC0-1.0`). External dependencies installed separately retain their original licenses.
