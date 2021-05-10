"""Interfaz de escritorio PySide6 para ham-radio-doctor. / PySide6 desktop interface for ham-radio-doctor."""

import sys
from PySide6.QtWidgets import (
    QApplication,
    QMainWindow,
    QWidget,
    QVBoxLayout,
    QHBoxLayout,
    QLabel,
    QPushButton,
    QTextEdit,
    QTabWidget,
)
from PySide6.QtCore import Qt


GUI_TEXTS = {
    "es": {
        "window_title": "Ham Radio Doctor — Diagnóstico de Estaciones",
        "header": "Ham Radio Doctor — Diagnóstico Basado en Evidencia",
        "session_info": "Sesión de diagnóstico: Activa\nTodavía no se especificó un síntoma.",
        "run_demo": "Ejecutar demo sintética",
        "tab_dashboard": "Panel principal",
        "tab_chain": "Cadena de señal",
        "chain_text": "PC [Reloj ✓] → Audio USB [Clipping !] → Transceptor [ALC !] → Línea [?] → Antena [SWR ✓]",
        "demo_lines": [
            "--- EJECUTANDO DEMO SINTÉTICA ---",
            "Recopilando evidencia...",
            "CAT/PTT: Normal",
            "SWR: 1.2",
            "Audio TX: 8.1% de muestras con clipping",
            "=> HALLAZGO: SATURACIÓN DE AUDIO TX firmemente respaldada.",
            "Próxima verificación: Reducir el nivel de audio TX.",
        ],
    },
    "en": {
        "window_title": "Ham Radio Doctor — Station Diagnostics",
        "header": "Ham Radio Doctor — Evidence-Based Troubleshooting",
        "session_info": "Diagnostic Session: Active\nNo symptom specified yet.",
        "run_demo": "Run Synthetic Demo",
        "tab_dashboard": "Dashboard",
        "tab_chain": "Station Chain",
        "chain_text": "PC [Clock ✓] → USB Audio [Clipping !] → Rig [ALC !] → Feedline [?] → Antenna [SWR ✓]",
        "demo_lines": [
            "--- RUNNING SYNTHETIC DEMO ---",
            "Gathering Evidence...",
            "CAT/PTT: Normal",
            "SWR: 1.2",
            "TX Audio: 8.1% clipped samples",
            "=> FINDING: TX AUDIO OVERDRIVE strongly supported.",
            "Next Check: Reduce TX audio level.",
        ],
    },
}


class MainWindow(QMainWindow):
    def __init__(self):
        super().__init__()
        self._lang = "es"
        self.resize(800, 600)

        # Tema sobrio (Dark mode aproximado)
        self.setStyleSheet("""
            QMainWindow { background-color: #2b2b2b; color: #ffffff; }
            QLabel { color: #ffffff; font-size: 14px; }
            QPushButton { background-color: #3b3b3b; color: #ffffff; border: 1px solid #555; padding: 5px 10px; }
            QPushButton:hover { background-color: #4b4b4b; }
            QTextEdit { background-color: #1e1e1e; color: #00ff00; font-family: monospace; }
            QTabWidget::pane { border: 1px solid #444; }
            QTabBar::tab { background: #333; color: white; padding: 8px; }
            QTabBar::tab:selected { background: #555; }
        """)

        central = QWidget()
        self.setCentralWidget(central)
        main_layout = QVBoxLayout(central)

        # Header + ES/EN toggle
        header_row = QHBoxLayout()
        self.header_label = QLabel()
        self.header_label.setAlignment(Qt.AlignCenter)
        self.header_label.setStyleSheet("font-size: 18px; font-weight: bold; margin: 10px;")
        header_row.addWidget(self.header_label, stretch=1)

        self.btn_lang = QPushButton("[ES] EN")
        self.btn_lang.clicked.connect(self._toggle_language)
        header_row.addWidget(self.btn_lang)
        main_layout.addLayout(header_row)

        # Tabs
        self.tabs = QTabWidget()
        main_layout.addWidget(self.tabs)

        self._setup_dashboard_tab()
        self._setup_station_chain_tab()
        self._apply_language()

    def _setup_dashboard_tab(self):
        tab = QWidget()
        layout = QVBoxLayout(tab)

        self.info_label = QLabel()
        layout.addWidget(self.info_label)

        btn_layout = QHBoxLayout()
        self.btn_demo = QPushButton()
        self.btn_demo.clicked.connect(self._run_demo)
        btn_layout.addWidget(self.btn_demo)

        layout.addLayout(btn_layout)

        self.log_output = QTextEdit()
        self.log_output.setReadOnly(True)
        layout.addWidget(self.log_output)

        self.tabs.addTab(tab, "")

    def _setup_station_chain_tab(self):
        tab = QWidget()
        layout = QVBoxLayout(tab)

        self.chain_label = QLabel()
        self.chain_label.setAlignment(Qt.AlignCenter)
        self.chain_label.setStyleSheet("font-family: monospace; font-size: 16px;")

        layout.addWidget(self.chain_label)
        self.tabs.addTab(tab, "")

    def _toggle_language(self):
        self._lang = "en" if self._lang == "es" else "es"
        self._apply_language()

    def _apply_language(self):
        t = GUI_TEXTS[self._lang]
        self.setWindowTitle(t["window_title"])
        self.header_label.setText(t["header"])
        self.btn_lang.setText("ES [EN]" if self._lang == "en" else "[ES] EN")
        self.info_label.setText(t["session_info"])
        self.btn_demo.setText(t["run_demo"])
        self.tabs.setTabText(0, t["tab_dashboard"])
        self.tabs.setTabText(1, t["tab_chain"])
        self.chain_label.setText(t["chain_text"])

    def _run_demo(self):
        for line in GUI_TEXTS[self._lang]["demo_lines"]:
            self.log_output.append(line)


def main():
    app = QApplication(sys.argv)
    window = MainWindow()
    window.show()
    sys.exit(app.exec())


if __name__ == "__main__":
    main()
