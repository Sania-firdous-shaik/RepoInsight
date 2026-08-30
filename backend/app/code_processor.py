import os

from langchain_text_splitters import RecursiveCharacterTextSplitter


# ==================================================
# FILES / DIRECTORIES TO IGNORE
# ==================================================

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


# ==================================================
# ALLOWED FILE EXTENSIONS
# ==================================================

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
}


# ==================================================
# MAXIMUM FILE SIZE
# ==================================================

# Avoid loading extremely large files into RAM.
MAX_FILE_SIZE = 500_000


# ==================================================
# SHOULD PROCESS FILE
# ==================================================

def should_process_file(file_path):

    parts = file_path.split(os.sep)

    if any(
        directory in IGNORED_DIRECTORIES
        for directory in parts
    ):
        return False

    _, extension = os.path.splitext(file_path)

    return extension.lower() in ALLOWED_EXTENSIONS


# ==================================================
# READ FILE
# ==================================================

def read_file(file_path):

    try:

        # Skip very large files
        if os.path.getsize(file_path) > MAX_FILE_SIZE:
            return ""

        with open(
            file_path,
            "r",
            encoding="utf-8",
            errors="ignore"
        ) as file:

            return file.read()

    except Exception:

        return ""


# ==================================================
# CREATE CODE CHUNKS
# ==================================================

def create_code_chunks(repository_path):

    splitter = RecursiveCharacterTextSplitter(
        chunk_size=1000,
        chunk_overlap=100
    )

    chunks = []

    for root, directories, files in os.walk(
        repository_path
    ):

        # Remove ignored directories
        directories[:] = [
            directory
            for directory in directories
            if directory not in IGNORED_DIRECTORIES
        ]

        for filename in files:

            file_path = os.path.join(
                root,
                filename
            )

            # Skip unsupported files
            if not should_process_file(file_path):
                continue

            content = read_file(file_path)

            # Skip empty / oversized files
            if not content.strip():
                continue

            file_chunks = splitter.split_text(
                content
            )

            for index, chunk in enumerate(
                file_chunks
            ):

                chunks.append({
                    "content": chunk,
                    "file_path": file_path,
                    "chunk_index": index
                })

    print(
        f"Total code chunks created: {len(chunks)}"
    )

    return chunks