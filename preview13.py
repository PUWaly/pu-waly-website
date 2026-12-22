"""Compatibility entry point for the full V13 build."""
from pathlib import Path
import subprocess,sys
subprocess.run([sys.executable,str(Path(__file__).resolve().parent/"build.py"),*sys.argv[1:]],check=True)
