"""Name each failed test on the run's page, so nobody has to open the log to learn which one it was.

    python .github/scripts/name_failures.py REPORT [REPORT ...]

Each REPORT is a JUnit XML file or a glob of them (pytest's --junitxml, Gradle's TEST-*.xml).
Every failed or errored test case becomes one GitHub Actions error annotation: the test's name as
the title, the first line of its message as the text. Run it in a step with `if: failure()`.
"""

import glob
import sys
import xml.etree.ElementTree as ET


def data(text):
    """A workflow command's message."""
    return text.replace("%", "%25").replace("\r", "%0D").replace("\n", "%0A")


def prop(text):
    """A workflow command's property."""
    return data(text).replace(":", "%3A").replace(",", "%2C")


def failures(path):
    """(test name, first line of the message) for each failed or errored case in one report."""
    for case in ET.parse(path).getroot().iter("testcase"):
        for kind in ("failure", "error"):
            node = case.find(kind)
            if node is None:
                continue
            lines = (node.get("message") or node.text or "").strip().splitlines()
            name = f"{case.get('classname')}::{case.get('name')}"
            yield name, (lines[0] if lines else kind)[:400]


def main(patterns):
    reports = sorted({path for pattern in patterns for path in glob.glob(pattern)})
    if not reports:
        print("::error title=No test report::The tests stopped before writing a report.")
        return
    for path in reports:
        for name, first in failures(path):
            print(f"::error title={prop(name)}::{data(first)}")


if __name__ == "__main__":
    main(sys.argv[1:])
