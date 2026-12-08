"""The release workflows' two Python scripts, imported from .github/scripts by path (that folder is not a package)."""

import importlib.util
import sys
from pathlib import Path

REPO = Path(__file__).resolve().parents[3]
SCRIPTS = REPO / ".github" / "scripts"
FIXTURES = Path(__file__).resolve().parent / "fixtures"


def load(name):
    module_name = f"croom_release_script_{name}"
    if module_name in sys.modules:
        return sys.modules[module_name]
    spec = importlib.util.spec_from_file_location(module_name, SCRIPTS / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[module_name] = module
    spec.loader.exec_module(module)
    return module


sbom = load("sbom")
release = load("release")
