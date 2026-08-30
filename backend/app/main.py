allow_origins=[
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://repo-insight-zeta.vercel.app",
],
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os

from app.github_loader import clone_repository
from app.code_processor import create_code_chunks
from app.vector_store import (
    create_vector_store,
    search_vector_store
)

from dotenv import load_dotenv
from google import genai


# ==================================================
# ENVIRONMENT
# ==================================================

load_dotenv()


# ==================================================
# APP
# ==================================================

app = FastAPI(
    title="RepoInsight",
    description="AI-Powered GitHub Repository RAG Assistant",
    version="1.0.0"
)


# ==================================================
# CORS
# ==================================================

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "https://repo-insight-zeta.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==================================================
# GEMINI
# ==================================================

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY:
    raise RuntimeError(
        "GEMINI_API_KEY is missing. Please add it to backend/.env"
    )

client = genai.Client(
    api_key=GEMINI_API_KEY
)


# ==================================================
# APPLICATION STATE
# ==================================================

app.state.chunks = []
app.state.vector_index = None
app.state.repository_path = None


# ==================================================
# REQUEST MODELS
# ==================================================

class RepositoryRequest(BaseModel):
    repo_url: str


class QuestionRequest(BaseModel):
    question: str


class FileQuestionRequest(BaseModel):
    file_path: str
    question: str


# ==================================================
# ROOT
# ==================================================

@app.get("/")
def root():

    return {
        "message": "Welcome to RepoInsight 🚀",
        "status": "Backend is running"
    }


# ==================================================
# HEALTH
# ==================================================

@app.get("/health")
def health():

    return {
        "status": "healthy"
    }


# ==================================================
# ANALYZE REPOSITORY
# ==================================================

@app.post("/analyze-repository")
def analyze_repository(request: RepositoryRequest):

    try:

        print("\n========================================")
        print("Starting repository analysis")
        print("Repository:", request.repo_url)
        print("========================================\n")

        # ------------------------------------------
        # Step 1: Clone repository
        # ------------------------------------------

        repository_path = clone_repository(
            request.repo_url
        )

        print(
            "Repository cloned:",
            repository_path
        )

        # ------------------------------------------
        # Step 2: Create code chunks
        # ------------------------------------------

        new_chunks = create_code_chunks(
            repository_path
        )

        print(
            "Chunks created:",
            len(new_chunks)
        )

        # ------------------------------------------
        # Step 3: Create FAISS vector store
        # ------------------------------------------

        new_vector_index, embeddings = create_vector_store(
            new_chunks
        )

        print(
            "Vectors created:",
            new_vector_index.ntotal
        )

        # ------------------------------------------
        # Step 4: Save application state
        # ------------------------------------------

        app.state.chunks = new_chunks
        app.state.vector_index = new_vector_index
        app.state.repository_path = repository_path

        print("\nRepository state saved successfully.")
        print(
            "Chunks:",
            len(app.state.chunks)
        )
        print(
            "Vectors:",
            app.state.vector_index.ntotal
        )
        print("========================================\n")

        # ------------------------------------------
        # Step 5: Return result
        # ------------------------------------------

        return {
            "message": "Repository successfully indexed",
            "repository_path": repository_path,
            "total_chunks": len(new_chunks),
            "embedding_dimension": int(
                embeddings.shape[1]
            ),
            "vectors_stored": int(
                new_vector_index.ntotal
            )
        }

    except Exception as e:

        print(
            "ANALYSIS ERROR:",
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ==================================================
# LIST REPOSITORY FILES
# ==================================================

@app.get("/files")
def list_repository_files():

    chunks = app.state.chunks

    # ------------------------------------------
    # Check repository
    # ------------------------------------------

    if not chunks:

        raise HTTPException(
            status_code=400,
            detail="Please analyze a repository first."
        )

    # ------------------------------------------
    # Get unique file paths
    # ------------------------------------------

    files = sorted(
        list(
            set(
                chunk["file_path"]
                for chunk in chunks
            )
        )
    )

    return {
        "files": files,
        "total_files": len(files)
    }


# ==================================================
# ASK REPOSITORY
# ==================================================

@app.post("/ask")
def ask_repository(request: QuestionRequest):

    # ------------------------------------------
    # Validate question
    # ------------------------------------------

    if not request.question.strip():

        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    # ------------------------------------------
    # Get application state
    # ------------------------------------------

    chunks = app.state.chunks
    vector_index = app.state.vector_index

    print("\n========================================")
    print("ASK REQUEST")
    print(
        "Question:",
        request.question
    )
    print(
        "Chunks available:",
        len(chunks)
    )
    print(
        "Vector index:",
        "Available"
        if vector_index is not None
        else "None"
    )
    print("========================================\n")

    # ------------------------------------------
    # Check repository state
    # ------------------------------------------

    if not chunks or vector_index is None:

        raise HTTPException(
            status_code=400,
            detail="Please analyze a repository first."
        )

    try:

        # ------------------------------------------
        # Step 1: Semantic search
        # ------------------------------------------

        results = search_vector_store(
            vector_index,
            chunks,
            request.question,
            top_k=5
        )

        # ------------------------------------------
        # No results
        # ------------------------------------------

        if not results:

            return {
                "answer": (
                    "I couldn't find relevant information "
                    "in the repository."
                ),
                "sources": []
            }

        # ------------------------------------------
        # Step 2: Build context
        # ------------------------------------------

        context = "\n\n".join(
            [
                f"FILE: {result['file_path']}\n"
                f"CODE:\n{result['content']}"
                for result in results
            ]
        )

        # ------------------------------------------
        # Step 3: RAG prompt
        # ------------------------------------------

        prompt = f"""
You are RepoInsight, an AI assistant that answers
questions about GitHub repositories.

Your job is to explain the repository using the
provided code context.

IMPORTANT RULES:

1. Answer using ONLY the repository context below.
2. Do not invent files, functions, technologies,
   or behavior.
3. If the answer cannot be determined from the
   context, say:

"I couldn't find enough information in the repository."

4. Mention relevant file names whenever possible.
5. Keep the explanation clear and useful for a developer.

REPOSITORY CONTEXT:

{context}

USER QUESTION:

{request.question}
"""

        # ------------------------------------------
        # Step 4: Gemini
        # ------------------------------------------

        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        # ------------------------------------------
        # Step 5: Return response
        # ------------------------------------------

        return {
            "answer": response.text,
            "sources": [
                {
                    "file_path": result["file_path"],
                    "chunk_index": result["chunk_index"],
                    "distance": result["distance"]
                }
                for result in results
            ]
        }

    except Exception as e:

        print(
            "ASK ERROR:",
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ==================================================
# ASK ABOUT SPECIFIC FILE
# ==================================================

@app.post("/ask-file")
def ask_file(request: FileQuestionRequest):

    # ------------------------------------------
    # Validate file
    # ------------------------------------------

    if not request.file_path.strip():

        raise HTTPException(
            status_code=400,
            detail="Please select a file."
        )

    # ------------------------------------------
    # Validate question
    # ------------------------------------------

    if not request.question.strip():

        raise HTTPException(
            status_code=400,
            detail="Question cannot be empty."
        )

    # ------------------------------------------
    # Get chunks
    # ------------------------------------------

    chunks = app.state.chunks

    if not chunks:

        raise HTTPException(
            status_code=400,
            detail="Please analyze a repository first."
        )

    print("\n========================================")
    print("ASK FILE REQUEST")
    print(
        "File:",
        request.file_path
    )
    print(
        "Question:",
        request.question
    )
    print("========================================\n")

    try:

        # ------------------------------------------
        # Find chunks for selected file
        # ------------------------------------------

        file_chunks = [
            chunk
            for chunk in chunks
            if chunk["file_path"] == request.file_path
        ]

        # ------------------------------------------
        # File not found
        # ------------------------------------------

        if not file_chunks:

            raise HTTPException(
                status_code=404,
                detail=(
                    "Selected file was not found "
                    "in the indexed repository."
                )
            )

        print(
            "File chunks found:",
            len(file_chunks)
        )

        # ------------------------------------------
        # Build file-only context
        # ------------------------------------------

        context = "\n\n".join(
            [
                f"FILE: {chunk['file_path']}\n"
                f"CODE:\n{chunk['content']}"
                for chunk in file_chunks
            ]
        )

        # ------------------------------------------
        # File-specific prompt
        # ------------------------------------------

        prompt = f"""
You are RepoInsight, an AI code assistant.

The user selected ONE specific file from a
GitHub repository.

Answer the user's question using ONLY the
code from this selected file.

IMPORTANT RULES:

1. Use ONLY the provided file context.
2. Do NOT use information from other files.
3. Do NOT invent functions, classes, APIs,
   technologies, or behavior.
4. Explain the code clearly for a developer.
5. Mention function names, classes, variables,
   or important sections from the file whenever
   relevant.
6. If the answer cannot be determined from this
   file, say:

"I couldn't find enough information in this file."

SELECTED FILE:

{request.file_path}

FILE CONTEXT:

{context}

USER QUESTION:

{request.question}
"""

        # ------------------------------------------
        # Gemini
        # ------------------------------------------

        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        # ------------------------------------------
        # Return answer
        # ------------------------------------------

        return {
            "file_path": request.file_path,
            "question": request.question,
            "answer": response.text
        }

    except HTTPException:
        raise

    except Exception as e:

        print(
            "ASK FILE ERROR:",
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ==================================================
# GENERATE ARCHITECTURE
# ==================================================

@app.post("/generate-architecture")
def generate_architecture():

    chunks = app.state.chunks

    # ------------------------------------------
    # Check repository
    # ------------------------------------------

    if not chunks:

        raise HTTPException(
            status_code=400,
            detail="Please analyze a repository first."
        )

    try:

        print("\n========================================")
        print("GENERATING ARCHITECTURE")
        print(
            "Chunks:",
            len(chunks)
        )
        print("========================================\n")

        # ------------------------------------------
        # Build repository context
        # ------------------------------------------

        context = "\n\n".join(
            [
                f"FILE: {chunk['file_path']}\n"
                f"CODE:\n{chunk['content']}"
                for chunk in chunks
            ]
        )

        # ------------------------------------------
        # Architecture prompt
        # ------------------------------------------

        prompt = f"""
You are RepoInsight, an AI software architecture
analyzer.

Analyze the provided GitHub repository and generate
its architecture based ONLY on the repository context.

Do NOT invent components that are not present.

Return your response in exactly this format:

ARCHITECTURE:
<short explanation of the architecture>

MERMAID:
<valid Mermaid graph TD diagram>

IMPORTANT:

- Use graph TD.
- Use simple node names.
- Show the major components and their relationships.
- Include frontend, backend, database/vector store,
  APIs, AI/LLM, or other components ONLY if they
  actually exist in the repository.
- Do not use Markdown code fences around the
  Mermaid diagram.
- Keep the Mermaid diagram valid.
- Avoid special characters in Mermaid node IDs.

REPOSITORY CONTEXT:

{context}
"""

        # ------------------------------------------
        # Gemini
        # ------------------------------------------

        response = client.models.generate_content(
            model="gemini-3.6-flash",
            contents=prompt
        )

        text = response.text

        # ------------------------------------------
        # Separate architecture and Mermaid
        # ------------------------------------------

        architecture = ""
        mermaid = ""

        if "ARCHITECTURE:" in text:

            architecture = text.split(
                "ARCHITECTURE:",
                1
            )[1]

        if "MERMAID:" in architecture:

            architecture, mermaid = architecture.split(
                "MERMAID:",
                1
            )

        # ------------------------------------------
        # Clean Mermaid code fences
        # ------------------------------------------

        mermaid = (
            mermaid
            .replace("```mermaid", "")
            .replace("```", "")
            .strip()
        )

        return {
            "architecture": architecture.strip(),
            "mermaid": mermaid
        }

    except Exception as e:

        print(
            "ARCHITECTURE ERROR:",
            str(e)
        )

        raise HTTPException(
            status_code=500,
            detail=str(e)
        )


# ==================================================
# DEBUG STATE
# ==================================================

@app.get("/debug-state")
def debug_state():

    return {
        "chunks": len(
            app.state.chunks
        ),
        "vectors": (
            app.state.vector_index.ntotal
            if app.state.vector_index is not None
            else 0
        ),
        "repository": app.state.repository_path
    }

