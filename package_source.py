"""Package the portable website without deployment credentials or hosting metadata."""
from pathlib import Path
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parent
output = root / "dist" / "learn2day-source.zip"
with ZipFile(output, "w", ZIP_DEFLATED) as archive:
    for path in [root / "README.md", Path(__file__).resolve(), *sorted((root / "dist").rglob("*"))]:
        if path.is_file() and path != output:
            archive.write(path, Path("Learn2Day") / path.relative_to(root))
