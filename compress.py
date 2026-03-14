#!/usr/bin/env python3
"""
Script to compress the project into a zip file, excluding unnecessary folders and files.
Usage: python compress.py --name <zip_filename>
"""

import argparse
import os
import zipfile
from pathlib import Path


def should_exclude(path: Path, project_root: Path, output_zip_name: str) -> bool:
    """
    Check if a file or directory should be excluded from the zip.
    """
    # Convert to relative path for checking
    try:
        rel_path = path.relative_to(project_root)
    except ValueError:
        return False

    # Exclude the output zip file itself
    if path.name == output_zip_name or path.name == f"{output_zip_name}.zip":
        return True

    # List of directories to exclude
    excluded_dirs = {
        '__pycache__',
        '.venv',
        'venv',
        'env',
        '.env',
        'node_modules',
        'dist',
        'build',
        '.git',
        '.github',
        '.vscode',
        '.idea',
        'coverage',
        '.pytest_cache',
        '.mypy_cache',
        '.tox',
        'htmlcov',
        '.coverage',
    }

    # List of files to exclude
    excluded_files = {
        '.env',
        '.env.local',
        '.env.development',
        '.env.production',
        '.gitignore',
        '.gitattributes',
        '.DS_Store',
        'Thumbs.db',
        '*.pyc',
        '*.pyo',
        '*.pyd',
        '*.so',
        '*.egg',
        '*.egg-info',
        '*.spec',
        '*.log',
        'pip-log.txt',
        'pip-delete-this-directory.txt',
    }

    # Check if any part of the path contains an excluded directory
    for part in rel_path.parts:
        if part in excluded_dirs:
            return True

    # Check if file is in excluded files list
    filename = path.name
    if filename in excluded_files:
        return True

    # Check wildcard patterns
    for pattern in excluded_files:
        if pattern.startswith('*'):
            ext = pattern.lstrip('*')
            if filename.endswith(ext):
                return True

    return False


def create_zip(zip_name: str, project_root: Path):
    """
    Create a zip file of the project, excluding unnecessary files.
    """
    # Ensure the zip name ends with .zip
    if not zip_name.endswith('.zip'):
        zip_name += '.zip'

    zip_path = project_root / zip_name

    print(f"Creating zip file: {zip_path}")
    print(f"Project root: {project_root}")
    print("-" * 50)

    file_count = 0
    excluded_count = 0

    with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zipf:
        for root, dirs, files in os.walk(project_root):
            root_path = Path(root)

            # Skip excluded directories
            dirs[:] = [
                d for d in dirs
                if not should_exclude(root_path / d, project_root, zip_name)
            ]

            for file in files:
                file_path = root_path / file

                if should_exclude(file_path, project_root, zip_name):
                    excluded_count += 1
                    continue

                # Add file to zip with relative path
                arcname = file_path.relative_to(project_root)
                zipf.write(file_path, arcname)
                file_count += 1
                print(f"Added: {arcname}")

    print("-" * 50)
    print(f"Zip file created: {zip_path}")
    print(f"Files included: {file_count}")
    print(f"Files/directories excluded: {excluded_count}")
    print(f"Total size: {zip_path.stat().st_size / 1024:.2f} KB")


def main():
    parser = argparse.ArgumentParser(
        description='Compress the project into a zip file, excluding unnecessary files.'
    )
    parser.add_argument(
        '--name',
        type=str,
        default='graph-visualizer-project',
        help='Name of the output zip file (without .zip extension)'
    )

    args = parser.parse_args()

    # Get the project root (directory where this script is located)
    project_root = Path(__file__).parent.resolve()

    create_zip(args.name, project_root)


if __name__ == '__main__':
    main()
