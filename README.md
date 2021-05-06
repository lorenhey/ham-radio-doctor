# ham-radio-doctor

Aplicación web local/estática: [https://lorenhey.github.io/ham-radio-doctor/](https://lorenhey.github.io/ham-radio-doctor/)

**ham-radio-doctor** es una herramienta de diagnóstico, troubleshooting y control de salud basada en evidencia para estaciones de radioaficionado.

Correlaciona mediciones de RF, barridos Touchstone (`.s1p`), niveles de audio y grabaciones `.wav`, comparaciones diferenciales de RFI, distribución temporal de modos digitales (WSJT-X `DT`), error de frecuencia en `ppm` y diferencias de configuración histórica (`Last Known Good`) para investigar qué cambió y qué subsistemas son compatibles con un síntoma, sin respuestas automáticas infundadas.

## Características principales

* **Evidencia antes que opinión (Evidence Ladder):** separa observaciones (`OBSERVED`), valores derivados (`DERIVED`), evidencia que apoya o contradice cada hipótesis e incógnitas pendientes antes de sugerir la próxima comprobación discriminante.
* **Station Snapshots y Diff (`Last Known Good`):** compara la configuración actual contra el último estado verificado para responder qué cambió desde que la estación funcionaba.
* **Audio Doctor (RX / TX):** calcula nivel pico, RMS, factor de cresta, porcentaje de clipping, offset DC y espectro DFT para detectar componentes de hum de 50/60 Hz; la web admite archivos `.wav` locales además de señales de referencia.
* **RF y Antena:** calcula SWR, $|\Gamma|$, Return Loss, Mismatch Loss y potencia neta validando lecturas inconsistentes ($P_r > P_f$ o $P_f \le 0$). Analiza archivos Touchstone `.s1p` (resonancia, impedancia $Z$, ancho de banda $\text{SWR} \le 2:1$ y corrimiento frente a baseline).
* **RFI A/B Lab:** compara capturas con dispositivo sospechoso apagado vs. encendido para cuantificar elevación de piso de ruido y detectar peines armónicos periódicos.
* **Digital Timing & PPM:** analiza distribuciones `DT` de WSJT-X (casos de referencia o muestras propias) y calcula error de oscilador en `ppm` frente a una frecuencia patrón.
* **Sólo lectura por defecto:** nunca dispara PTT ni transmite automáticamente.
* **Interfaz web sin dependencias externas:** HTML, CSS y JavaScript puros 100 % del lado del cliente, sin telemetría, con selector de tema `System / Dark / Light` (por defecto sigue al sistema) y exportación de reportes en Markdown y JSON.

## Instalación (paquete Python, CLI y GUI)

Requiere Python 3.12+. Se recomienda `uv`:

```bash
git clone https://github.com/lorenhey/ham-radio-doctor.git
cd ham-radio-doctor
uv sync
```

## Uso rápido (CLI)

```bash
# Analizar un archivo de audio WAV (clipping, offset DC, hum 50/60 Hz)
uv run hrd audio ruta/al/audio.wav

# Analizar un barrido Touchstone (.s1p) de antena
uv run hrd swr mi_antena_7mhz.s1p

# Comparar snapshots de configuración (demo)
uv run hrd diff

# Ejecutar caso sintético de diagnóstico (FT8 audio overdrive)
uv run hrd demo
```

## Interfaz gráfica de escritorio (GUI)

```bash
uv run hrd-gui
```

## Tests

```bash
# Suite Python
uv run pytest -v

# Suite del motor JavaScript (web)
node tests/test_engine.js
```

## Arquitectura

El núcleo Python procesa la evidencia en `ham_radio_doctor.core.session.DiagnosticSession`, desacoplado de las interfaces CLI (`typer`) y GUI (`PySide6`). La interfaz web ejecuta su motor determinista en `js/ham-doctor-engine.js` completamente en el navegador.

## Seguridad RF

Esta herramienta opera en modo sólo lectura y no acciona transmisores ni sintonizadores. Los transmisores, amplificadores lineales, fuentes de alimentación y líneas de transmisión RF pueden presentar tensiones y corrientes peligrosas; nunca abras equipos energizados.

## Licencia y dominio público

Todo el contenido original de este repositorio (código fuente propio en Python y JavaScript, tests, documentación y aplicación web estática) está dedicado al dominio público bajo **Public Domain — CC0 1.0 Universal (`CC0-1.0`)**. Consultá [LICENSE](LICENSE) y el resumen en [https://creativecommons.org/publicdomain/zero/1.0/](https://creativecommons.org/publicdomain/zero/1.0/).

El repositorio no incluye librerías, fuentes ni íconos de terceros embebidos. Las dependencias externas que se instalan por separado mediante `uv` / `pip` (`numpy`, `scipy`, `scikit-rf`, `pydantic`, `soundfile`, `PySide6`, `typer`, `rich`, `pytest`) conservan sus respectivas licencias originales.
