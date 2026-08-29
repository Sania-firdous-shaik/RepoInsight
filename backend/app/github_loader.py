import os
import shutil
from git import Repo


IGNORED_DIRS = {
    ".git",
    "node_modules",
    ".venv",
    "venv",
    "__pycache__",
    "dist",
    "build"
}

ALLOWED_EXTENSIONS = {
    ".py",
    ".js",
    ".jsx",
    ".ts",
    ".tsx",
    ".java",
    ".cpp",
    ".c",
    ".h",
    ".cs",
    ".go",
    ".rs",
    ".php",
    ".rb",
    ".swift",
    ".kt",
    ".sql",
    ".html",
    ".css",
    ".md",
    ".json",
    ".yaml",
    ".yml"
}


def clone_repository(repo_url: str, destination: str = "repositories"):
    os.makedirs(destination, exist_ok=True)

    repo_name = repo_url.rstrip("/").split("/")[-1]

    if repo_name.endswith(".git"):
        repo_name = repo_name[:-4]

    repo_path = os.path.join(destination, repo_name)

    if os.path.exists(repo_path):
        shutil.rmtree(repo_path)

    Repo.clone_from(repo_url, repo_path)

    return repo_path


def get_source_files(repo_path: str):
    source_files = []

    for root, dirs, files in os.walk(repo_path):

        # Ignore unnecessary directories
        dirs[:] = [
            directory
            for directory in dirs
            if directory not in IGNORED_DIRS
        ]

        for file in files:
            extension = os.path.splitext(file)[1].lower()

            if extension in ALLOWED_EXTENSIONS:
                file_path = os.path.join(root, file)
                source_files.append(file_path)

    return source_files