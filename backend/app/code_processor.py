import os
from langchain_text_splitters import RecursiveCharacterTextSplitter


# Files we don't want to process
IGNORED_DIRECTORIES = {
    ".git",
    "node_modules",
    ".venv",
    "venv",
    "__pycache__",
    ".next",
    "dist",
    "build",
    ".idea",
    ".vscode",
}


# File extensions that contain useful code/text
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
    ".hpp",
    ".cs",
    ".go",
    ".rs",
    ".php",
    ".rb",
    ".swift",
    ".kt",
    ".html",
    ".css",
    ".scss",
    ".json",
    ".yaml",
    ".yml",
    ".md",
    ".txt",
    ".sql",
    ".xml",
    ".env.example",
}


def should_process_file(file_path):
    """
    Check whether a file should be included in the RAG pipeline.
    """

    # Ignore unwanted directories
    parts = file_path.split(os.sep)

    if any(directory in IGNORED_DIRECTORIES for directory in parts):
        return False

    # Get extension
    _, extension = os.path.splitext(file_path)

    return extension.lower() in ALLOWED_EXTENSIONS


def read_file(file_path):
    """
    Safely read a repository file.
    """

    try:
        with open(
            file_path,
            "r",
            encoding="utf-8",
            errors="ignore"
        ) as file:
            return file.read()

    except Exception:
        return ""


def create_code_chunks(repository_path):
    """
    Read repository files and split them into chunks.
    """

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=200
    )

    chunks = []

    for root, directories, files in os.walk(repository_path):

        # Remove ignored directories from traversal
        directories[:] = [
            directory
            for directory in directories
            if directory not in IGNORED_DIRECTORIES
        ]

        for filename in files:

            file_path = os.path.join(root, filename)

            # Skip unsupported files
            if not should_process_file(file_path):
                continue

            content = read_file(file_path)

            # Skip empty files
            if not content.strip():
                continue

            # Split content
            file_chunks = splitter.split_text(content)

            # Store metadata with every chunk
            for index, chunk in enumerate(file_chunks):

                chunks.append({
                    "content": chunk,
                    "file_path": file_path,
                    "chunk_index": index
                })

    return chunks