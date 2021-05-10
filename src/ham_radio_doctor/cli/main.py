"""Interfaz de línea de comandos para ham-radio-doctor. / Command-line interface for ham-radio-doctor."""

import typer
from rich.console import Console
from rich.table import Table

from ham_radio_doctor.diagnostics.audio import analyze_audio_file
from ham_radio_doctor.diagnostics.antenna import analyze_touchstone
from ham_radio_doctor.adapters.adif import parse_adif
from ham_radio_doctor.core.station import StationSnapshot, AudioInterface

app = typer.Typer(
    name="ham-radio-doctor",
    help="Diagnóstico basado en evidencia para estaciones de radioaficionado. / Evidence-based troubleshooting for ham radio stations.",
    add_completion=False,
)
console = Console()


def _is_en(lang: str) -> bool:
    return lang.strip().lower().startswith("en")


@app.command()
def audio(
    filepath: str = typer.Argument(..., help="Ruta al archivo de audio WAV. / Path to WAV audio file."),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en). / Output language (es|en)."),
):
    """
    Analiza un archivo de audio WAV en busca de problemas de niveles, clipping y hum. / Analyze a WAV audio file for level, clipping, and hum issues.
    """
    en = _is_en(lang)
    label_start = "Analyzing audio file:" if en else "Analizando archivo de audio:"
    console.print(f"[bold blue]{label_start}[/bold blue] {filepath}")
    try:
        results = analyze_audio_file(filepath)
        table = Table(show_header=True, header_style="bold magenta")
        table.add_column("Metric" if en else "Métrica")
        table.add_column("Value" if en else "Valor")

        table.add_row("Sample Rate" if en else "Frecuencia de muestreo", f"{results['samplerate']} Hz")
        table.add_row("Duration" if en else "Duración", f"{results['duration_sec']:.2f} s")
        table.add_row("Peak Level" if en else "Nivel pico", f"{results['peak_level']:.4f}")
        table.add_row("RMS Level" if en else "Nivel RMS", f"{results['rms_level']:.4f}")
        table.add_row("Clipping", f"{results['clipping_percent']:.2f} %")
        hum_val = str(results["hum_detected"]) if en else ("Sí" if results["hum_detected"] else "No")
        table.add_row("Hum Detected" if en else "Hum detectado", hum_val)
        if results["hum_detected"]:
            table.add_row("Dominant Hum" if en else "Hum dominante", f"{results['dominant_hum_hz']} Hz")

        console.print(table)

        if results["clipping_percent"] > 1.0:
            if en:
                console.print("[bold red]FINDING:[/bold red] Significant clipping detected. Likely TX audio overdrive.")
            else:
                console.print("[bold red]HALLAZGO:[/bold red] Se detectó clipping significativo. Probable saturación de audio TX.")

    except Exception as e:
        err_lbl = "Error analyzing audio:" if en else "Error al analizar audio:"
        console.print(f"[bold red]{err_lbl}[/bold red] {e}")


@app.command()
def swr(
    filepath: str = typer.Argument(..., help="Ruta al archivo Touchstone (.s1p). / Path to Touchstone (.s1p) file."),
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en). / Output language (es|en)."),
):
    """
    Analiza un archivo Touchstone (.s1p) de antena. / Analyze a Touchstone (.s1p) antenna sweep file.
    """
    en = _is_en(lang)
    label_start = "Analyzing SWR from Touchstone:" if en else "Analizando SWR desde Touchstone:"
    console.print(f"[bold blue]{label_start}[/bold blue] {filepath}")
    results = analyze_touchstone(filepath)
    if "error" in results:
        console.print(f"[bold red]Error:[/bold red] {results['error']}")
        return

    table = Table(
        title="Antenna Diagnostics" if en else "Diagnóstico de Antena",
        show_header=True,
        header_style="bold green",
    )
    table.add_column("Metric" if en else "Métrica")
    table.add_column("Value" if en else "Valor")

    table.add_row("Freq Range" if en else "Rango de frecuencia", f"{results['f_start_hz']/1e6:.3f} - {results['f_stop_hz']/1e6:.3f} MHz")
    table.add_row("Resonance Freq" if en else "Frecuencia de resonancia", f"{results['resonance_hz']/1e6:.3f} MHz")
    table.add_row("Minimum SWR" if en else "SWR mínimo", f"{results['resonance_swr']:.2f}")
    if results["bandwidth_2_0_hz"]:
        table.add_row("Bandwidth (SWR <= 2)" if en else "Ancho de banda (SWR <= 2)", f"{results['bandwidth_2_0_hz']/1e3:.1f} kHz")

    console.print(table)


@app.command()
def diff(
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en). / Output language (es|en)."),
):
    """
    Compara la configuración actual vs Last Known Good (demo sintética). / Compare current configuration against Last Known Good (synthetic demo).
    """
    en = _is_en(lang)
    title = "Comparing Station Configurations" if en else "Comparando configuraciones de estación"
    console.print(f"[bold cyan]{title}[/bold cyan]")

    good = StationSnapshot(version="v1", description="Last Known Good")
    good.audio_tx = AudioInterface(device_name="USB Audio CODEC")

    curr = StationSnapshot(version="v2", description="Current")
    curr.audio_tx = AudioInterface(device_name="Microphone Array (Realtek)")

    changes = curr.diff(good)
    if not changes:
        msg = "No changes detected." if en else "No se detectaron cambios."
        console.print(f"[green]{msg}[/green]")
    else:
        for k, v in changes.items():
            hdr = f"{k} changed:" if en else f"{k} modificado:"
            old_lbl = "Old" if en else "Anterior"
            new_lbl = "New" if en else "Actual"
            console.print(f"[bold yellow]{hdr}[/bold yellow]")
            console.print(f"  {old_lbl}: {v['old']}")
            console.print(f"  {new_lbl}: {v['new']}")


@app.command()
def demo(
    lang: str = typer.Option("es", "--lang", help="Idioma de salida (es|en). / Output language (es|en)."),
):
    """
    Ejecuta el entorno de demo sintético (Demo 1 - Falla FT8). / Run the synthetic demo scenario (Demo 1 - FT8 Failure).
    """
    en = _is_en(lang)
    console.print("[bold magenta]=== HAM RADIO DOCTOR DEMO ===[/bold magenta]")
    if en:
        console.print("Symptom: FT8 receives but nobody decodes my TX.\n")
        console.print("[blue]Gathering Evidence...[/blue]")
        console.print("- CAT/PTT: Normal (Verified)")
        console.print("- SWR: 1.2 (Unchanged from baseline)")
        console.print("- RF Output: Normal according to meter")
        console.print("- TX Audio: 8.1% clipped samples detected in digital loopback")

        console.print("\n[bold green]EVIDENCE LADDER[/bold green]")
        console.print("[bold]Hypothesis: TX Audio Overdrive[/bold]")
        console.print("[+] SUPPORTS: 8.1% clipped samples (Hard finding)")
        console.print("[-] CONTRADICTS: None")
        console.print("[?] UNKNOWN: Actual RF occupied bandwidth\n")

        console.print("[bold red]Primary Finding:[/bold red] TX AUDIO OVERDRIVE strongly supported.")
        console.print("[bold yellow]Next Check:[/bold yellow] Reduce TX audio level from OS mixer until ALC drops to zero and verify reports.")
    else:
        console.print("Síntoma: FT8 recibe pero nadie decodifica mi TX.\n")
        console.print("[blue]Recopilando evidencia...[/blue]")
        console.print("- CAT/PTT: Normal (verificado)")
        console.print("- SWR: 1.2 (sin cambios respecto al baseline)")
        console.print("- Potencia RF: Normal según medidor")
        console.print("- Audio TX: 8.1% de muestras saturadas (clipping) detectadas en loopback digital")

        console.print("\n[bold green]ESCALERA DE EVIDENCIA[/bold green]")
        console.print("[bold]Hipótesis: Saturación de audio TX (Overdrive)[/bold]")
        console.print("[+] RESPALDA: 8.1% de muestras con clipping (hallazgo firme)")
        console.print("[-] CONTRADICE: Ninguna")
        console.print("[?] DESCONOCIDO: Ancho de banda RF realmente ocupado\n")

        console.print("[bold red]Hallazgo principal:[/bold red] SATURACIÓN DE AUDIO TX firmemente respaldada.")
        console.print("[bold yellow]Próxima verificación:[/bold yellow] Reducir el nivel de audio TX en el mezclador del SO hasta que el ALC caiga a cero y verificar reportes.")


if __name__ == "__main__":
    app()
