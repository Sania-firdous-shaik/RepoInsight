# 🚀 RepoInsight

### AI-Powered GitHub Repository RAG Assistant

[![Live Demo](https://img.shields.io/badge/Live-Demo-success?style=for-the-badge)](https://repo-insight-zeta.vercel.app)
[![Backend](https://img.shields.io/badge/Backend-Render-blueviolet?style=for-the-badge)](https://repoinsight-backend-nc64.onrender.com)
[![API Docs](https://img.shields.io/badge/API-Swagger%20Docs-orange?style=for-the-badge)](https://repoinsight-backend-nc64.onrender.com/docs)
[![GitHub](https://img.shields.io/badge/Source-GitHub-black?style=for-the-badge\&logo=github)](https://github.com/Sania-firdous-shaik/RepoInsight)

> **RepoInsight** is an AI-powered GitHub Repository RAG Assistant that allows developers to analyze public GitHub repositories, search their code semantically, ask questions about the codebase, analyze individual files, and generate an architecture diagram using AI.

---

## 🌐 Live Project

| Component                | Link                                                                     |
| ------------------------ | ------------------------------------------------------------------------ |
| 🎨 **Frontend**          | [RepoInsight Web App](https://repo-insight-zeta.vercel.app)              |
| ⚙️ **Backend**           | [Render Backend](https://repoinsight-backend-nc64.onrender.com)          |
| 📚 **API Documentation** | [FastAPI Swagger UI](https://repoinsight-backend-nc64.onrender.com/docs) |
| 💻 **Source Code**       | [GitHub Repository](https://github.com/Sania-firdous-shaik/RepoInsight)  |

---

## 📌 Table of Contents

* [Overview](#-overview)
* [Problem Statement](#-problem-statement)
* [Solution](#-solution)
* [Key Features](#-key-features)
* [How It Works](#-how-it-works)
* [System Architecture](#-system-architecture)
* [RAG Pipeline](#-rag-pipeline)
* [Tech Stack](#-tech-stack)
* [Project Structure](#-project-structure)
* [API Endpoints](#-api-endpoints)
* [Getting Started](#-getting-started)
* [Environment Variables](#-environment-variables)
* [Deployment](#-deployment)
* [Example Workflow](#-example-workflow)
* [Performance & Optimization](#-performance--optimization)
* [Security Considerations](#-security-considerations)
* [Future Improvements](#-future-improvements)
* [Learning Outcomes](#-learning-outcomes)
* [Author](#-author)
* [License](#-license)

---

# 🔎 Overview

Understanding an unfamiliar GitHub repository can be time-consuming.

Developers often need to:

* Browse hundreds of files
* Understand unfamiliar functions
* Trace how components interact
* Identify the project architecture
* Search for specific implementations
* Understand how APIs and modules are connected

**RepoInsight** solves this problem by combining:

* GitHub repository cloning
* Automated code processing
* Intelligent text chunking
* Vector embeddings
* FAISS similarity search
* Retrieval-Augmented Generation (RAG)
* Google Gemini
* FastAPI
* React-based frontend

Instead of manually searching through a repository, developers can simply ask:

> **"How does authentication work in this repository?"**

or:

> **"Explain this file."**

or:

> **"Generate the architecture of this project."**

---

# 🎯 Problem Statement

Large software repositories contain thousands of lines of code distributed across many files.

Traditional code search is primarily keyword-based, which makes it difficult to understand the **semantic meaning** of a question.

For example, searching for:

```text
How does the application handle authentication?
```

may not directly match the actual implementation because the repository could use terms such as:

```text
JWT
middleware
OAuth
session
token
authorization
```

RepoInsight addresses this using **semantic retrieval + generative AI**.

---

# 💡 Solution

RepoInsight converts a GitHub repository into a searchable knowledge base.

The workflow is:

```text
GitHub Repository
       ↓
Repository Cloning
       ↓
File Filtering
       ↓
Code/Text Extraction
       ↓
Text Chunking
       ↓
Vector Embeddings
       ↓
FAISS Vector Index
       ↓
Semantic Search
       ↓
Relevant Code Context
       ↓
Google Gemini
       ↓
AI Generated Answer
```

This architecture follows the core idea of **Retrieval-Augmented Generation (RAG)**: retrieve relevant information first and then provide that context to the language model.

---

# ✨ Key Features

## 1. 🔗 GitHub Repository Analysis

Enter a public GitHub repository URL and RepoInsight automatically:

* Clones the repository
* Filters supported files
* Ignores unnecessary directories
* Extracts code/text
* Creates searchable chunks
* Builds a vector index

Example:

```text
https://github.com/octocat/Hello-World
```

---

## 2. 🧠 Semantic Code Search

Instead of relying only on keyword matching, RepoInsight performs semantic similarity search.

This allows questions such as:

```text
How are API requests handled?
```

to retrieve code related to:

```text
FastAPI routes
controllers
request handlers
middleware
```

even when the exact words are different.

---

## 3. 💬 Ask Questions About the Repository

Users can ask questions about the complete repository.

Examples:

```text
What is the purpose of this project?

How does the backend work?

Where is authentication implemented?

How does the application process user requests?

What technologies are used?
```

---

## 4. 📄 File-Specific AI Analysis

Users can select a particular file and ask questions about only that file.

Example:

```text
Explain the create_vector_store function.
```

The AI is instructed to use only the selected file's context.

---

## 5. 🏗️ AI Architecture Generation

RepoInsight can analyze the indexed repository and generate:

* Architecture explanation
* Mermaid architecture diagram
* Component relationships
* Frontend/backend relationships
* AI/API/vector-store relationships

Example output:

```text
Frontend
   ↓
FastAPI Backend
   ↓
Repository Processor
   ↓
Vector Store
   ↓
Gemini
```

---

## 6. 📚 Source References

AI answers include the files and chunks that were retrieved during semantic search.

This makes the response more useful for developers because they can identify where the information came from.

---

## 7. ⚡ Lightweight Deployment

The backend was optimized for deployment on a memory-constrained environment.

Heavy ML dependencies were removed where possible to reduce deployment size and memory usage.

The application is deployed using:

```text
Frontend → Vercel
Backend  → Render
```

---

# 🏗️ System Architecture

```text
                    ┌─────────────────────┐
                    │       User          │
                    └──────────┬──────────┘
                               │
                               ▼
                    ┌─────────────────────┐
                    │  React Frontend     │
                    │      Vercel         │
                    └──────────┬──────────┘
                               │
                         REST API
                               │
                               ▼
                    ┌─────────────────────┐
                    │   FastAPI Backend   │
                    │       Render        │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
              ▼                ▼                ▼
       ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
       │   GitHub    │  │    Code     │  │   Gemini    │
       │   Loader    │  │  Processor  │  │     AI      │
       └─────────────┘  └──────┬──────┘  └─────────────┘
                               │
                               ▼
                       ┌───────────────┐
                       │ Vector Store  │
                       │     FAISS     │
                       └───────────────┘
```

---

# 🔄 RAG Pipeline

RepoInsight follows a multi-stage RAG pipeline.

### Step 1 — Repository Loading

The backend receives a GitHub repository URL.

```text
POST /analyze-repository
```

The repository is cloned using GitPython.

---

### Step 2 — File Filtering

Unnecessary directories are ignored.

Examples:

```text
.git
node_modules
.venv
__pycache__
.next
dist
build
```

Supported source and text formats include:

```text
.py
.js
.jsx
.ts
.tsx
.java
.cpp
.c
.h
.go
.rs
.php
.rb
.swift
.kt
.html
.css
.json
.yaml
.yml
.md
.txt
.sql
.xml
```

---

### Step 3 — Code Chunking

Large files are divided into smaller pieces.

Each chunk contains metadata such as:

```python
{
    "content": "...",
    "file_path": "...",
    "chunk_index": 0
}
```

This allows retrieved information to be associated with its original source file.

---

### Step 4 — Embeddings

Code chunks are transformed into numerical vector representations.

These vectors capture semantic information about the text.

---

### Step 5 — FAISS Indexing

FAISS is used to store and search the generated vectors efficiently.

The application uses an inner-product similarity index.

---

### Step 6 — Query Embedding

When a user asks a question, the question is converted into the same vector representation.

---

### Step 7 — Similarity Search

The system retrieves the most relevant chunks.

Example:

```text
User Question
      ↓
Query Embedding
      ↓
FAISS Search
      ↓
Top 5 Relevant Chunks
```

---

### Step 8 — Context Construction

The retrieved code chunks are combined into a context passed to Gemini.

---

### Step 9 — Gemini Generation

Google Gemini receives:

```text
Repository Context
+
User Question
```

and generates the final response.

The prompt instructs Gemini to avoid inventing information that cannot be found in the retrieved repository context.

---

# 🛠️ Tech Stack

## Frontend

* React
* JavaScript / TypeScript
* Vite
* Modern CSS
* REST API integration
* Vercel

## Backend

* Python
* FastAPI
* Uvicorn
* Pydantic
* Python-dotenv
* Render

## AI / RAG

* Google Gemini
* Retrieval-Augmented Generation
* Vector embeddings
* FAISS
* Semantic similarity search

## Repository Processing

* GitPython
* Python file system APIs
* Custom code/text chunking

## Development

* Git
* GitHub
* VS Code

---

# 📁 Project Structure

```text
RepoInsight/
│
├── backend/
│   │
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── github_loader.py
│   │   ├── code_processor.py
│   │   └── vector_store.py
│   │
│   ├── requirements.txt
│   └── .env
│
├── frontend/
│   │
│   ├── src/
│   ├── public/
│   ├── package.json
│   └── ...
│
├── README.md
└── .gitignore
```

> The exact frontend directory structure may vary depending on the current frontend implementation.

---

# 🔌 API Endpoints

The backend provides a FastAPI REST API.

Full interactive documentation:

**[Open Swagger API Documentation](https://repoinsight-backend-nc64.onrender.com/docs)**

---

## `GET /`

Checks whether the backend is running.

Example response:

```json
{
  "message": "Welcome to RepoInsight 🚀",
  "status": "Backend is running"
}
```

---

## `GET /health`

Health-check endpoint.

Example:

```json
{
  "status": "healthy"
}
```

---

## `POST /analyze-repository`

Indexes a GitHub repository.

Request:

```json
{
  "repo_url": "https://github.com/octocat/Hello-World"
}
```

The endpoint:

1. Clones the repository
2. Processes supported files
3. Creates chunks
4. Generates embeddings
5. Creates FAISS index
6. Stores application state

---

## `GET /files`

Returns the files discovered in the indexed repository.

---

## `POST /ask`

Ask a question about the repository.

Request:

```json
{
  "question": "How does the backend handle API requests?"
}
```

Response contains:

* AI answer
* Source file paths
* Chunk indexes
* Similarity scores

---

## `POST /ask-file`

Ask a question about one specific file.

Request:

```json
{
  "file_path": "backend/app/main.py",
  "question": "Explain the API endpoints."
}
```

---

## `POST /generate-architecture`

Generates:

* Architecture explanation
* Mermaid diagram

based on the indexed repository.

---

## `GET /debug-state`

Returns the current indexing state.

Example:

```json
{
  "chunks": 100,
  "vectors": 100,
  "repository": "repositories/example"
}
```

---

# 🚀 Getting Started

## Prerequisites

Make sure you have:

* Python 3.10+
* Node.js 18+
* Git
* A Google Gemini API key

---

## 1. Clone the repository

```bash
git clone https://github.com/Sania-firdous-shaik/RepoInsight.git

cd RepoInsight
```

---

## 2. Backend Setup

```bash
cd backend
```

Create a virtual environment:

```bash
python3 -m venv .venv
```

Activate it on macOS/Linux:

```bash
source .venv/bin/activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

---

## 3. Configure Environment Variables

Create:

```text
backend/.env
```

Add:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Do not commit `.env` to GitHub.

---

## 4. Start Backend

From the `backend` directory:

```bash
uvicorn app.main:app --reload
```

Backend:

```text
http://127.0.0.1:8000
```

Swagger documentation:

```text
http://127.0.0.1:8000/docs
```

---

## 5. Start Frontend

Open another terminal:

```bash
cd frontend
```

Install dependencies:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

---

# 🔐 Environment Variables

The backend requires:

| Variable         | Description           |
| ---------------- | --------------------- |
| `GEMINI_API_KEY` | Google Gemini API key |

Example:

```env
GEMINI_API_KEY=YOUR_GEMINI_API_KEY
```

Never expose API keys in frontend code or commit them to GitHub.

---

# ☁️ Deployment

## Frontend — Vercel

The frontend is deployed on Vercel.

**Live application:**

https://repo-insight-zeta.vercel.app

---

## Backend — Render

The FastAPI backend is deployed on Render.

**Backend:**

https://repoinsight-backend-nc64.onrender.com

**API documentation:**

https://repoinsight-backend-nc64.onrender.com/docs

The Render start command is:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

---

# 🧪 Example Workflow

### 1. Open RepoInsight

Visit:

https://repo-insight-zeta.vercel.app

### 2. Enter a public GitHub repository

Example:

```text
https://github.com/octocat/Hello-World
```

### 3. Analyze the repository

RepoInsight processes the repository and creates the searchable vector representation.

### 4. Ask a question

Example:

```text
What is the main purpose of this repository?
```

### 5. Receive an AI-generated explanation

The system retrieves relevant repository chunks and provides them to Gemini.

### 6. Ask file-specific questions

Select a file and ask:

```text
Explain this function.
```

### 7. Generate architecture

Use the architecture feature to generate an AI-based architecture explanation and Mermaid diagram.

---

# ⚡ Performance & Optimization

During deployment, the backend was optimized for a memory-constrained hosting environment.

The original AI embedding stack included heavyweight dependencies such as:

```text
PyTorch
Transformers
Sentence Transformers
SciPy
Scikit-learn
```

These significantly increased installation size and runtime memory consumption.

The deployment was optimized by removing unnecessary dependencies and using a lightweight processing pipeline.

This resulted in:

* Smaller dependency footprint
* Faster builds
* Lower memory requirements
* Better suitability for free-tier deployment

---

# 🧠 Technical Highlights

RepoInsight demonstrates practical implementation of:

### Artificial Intelligence

* Generative AI
* Google Gemini
* Prompt engineering

### Machine Learning Concepts

* Vector embeddings
* Similarity search
* High-dimensional representations

### RAG

* Document/code ingestion
* Chunking
* Retrieval
* Context construction
* Generation

### Backend Engineering

* REST APIs
* FastAPI
* Pydantic
* CORS
* Application state management
* Error handling

### Software Engineering

* Git
* GitHub
* Modular architecture
* Environment variables
* Deployment
* API documentation

---

# 🧩 Design Decisions

## Why FAISS?

FAISS provides efficient similarity search over vector representations and is well suited for building lightweight local vector indexes.

## Why RAG?

Instead of sending an entire repository to an LLM, RepoInsight retrieves only the most relevant pieces of code.

This reduces unnecessary context and makes repository-specific responses more grounded.

## Why Gemini?

Gemini provides the generative reasoning layer that converts retrieved code context into natural-language explanations.

## Why FastAPI?

FastAPI provides:

* High-performance APIs
* Automatic OpenAPI documentation
* Request validation
* Simple Python integration

---

# ⚠️ Current Limitations

RepoInsight currently focuses on **public GitHub repositories**.

Some limitations include:

* Very large repositories may require additional optimization.
* Repository analysis is currently performed in application memory.
* Vector indexes are not persisted permanently between service restarts.
* Private GitHub repositories require authentication support.
* Extremely large files may require more advanced chunking strategies.
* Free-tier infrastructure has limited memory and compute resources.

---

# 🔮 Future Improvements

Planned improvements could include:

* [ ] Persistent vector database
* [ ] Private GitHub repository authentication
* [ ] GitHub OAuth integration
* [ ] Streaming AI responses
* [ ] Repository history analysis
* [ ] Commit-level analysis
* [ ] Pull request analysis
* [ ] Code dependency graphs
* [ ] Advanced AST-based code parsing
* [ ] Multi-language code understanding
* [ ] Conversation memory
* [ ] Authentication and user accounts
* [ ] Background repository processing
* [ ] Docker deployment
* [ ] Automated testing and CI/CD
* [ ] Improved observability and monitoring

---

# 🎓 Learning Outcomes

Building RepoInsight provided practical experience with:

* Designing a complete AI application
* Building REST APIs using FastAPI
* Implementing a RAG pipeline
* Working with vector embeddings
* Using FAISS for semantic retrieval
* Integrating Google Gemini
* Processing GitHub repositories programmatically
* Building frontend/backend communication
* Managing CORS
* Environment configuration
* Git and GitHub workflows
* Cloud deployment using Vercel and Render
* Debugging production deployment issues
* Optimizing Python dependencies for memory-constrained environments

---

# 📊 Project Flow

```text
                  USER
                    │
                    ▼
            ┌───────────────┐
            │    Vercel     │
            │   Frontend    │
            └───────┬───────┘
                    │
                    │ REST API
                    ▼
            ┌───────────────┐
            │    FastAPI    │
            │    Backend    │
            └───────┬───────┘
                    │
          ┌─────────┼─────────┐
          │         │         │
          ▼         ▼         ▼
       GitHub    Processor   Gemini
       Loader      │          AI
          │        ▼
          │      Chunks
          │        │
          │        ▼
          │      FAISS
          │        │
          └────────┘
             Retrieval
                │
                ▼
             Context
                │
                ▼
              Gemini
                │
                ▼
           AI Response
                │
                ▼
               USER
```

---

# 🔗 Important Links

### 🌐 Application

**[Launch RepoInsight](https://repo-insight-zeta.vercel.app)**

### 💻 Source Code

**[View GitHub Repository](https://github.com/Sania-firdous-shaik/RepoInsight)**

### ⚙️ Backend

**[Open Render Backend](https://repoinsight-backend-nc64.onrender.com)**

### 📚 API Documentation

**[Open FastAPI Swagger Documentation](https://repoinsight-backend-nc64.onrender.com/docs)**

---

# 👩‍💻 Author

## Sania Firdous Shaik

B.Tech — Artificial Intelligence & Data Science

Interested in:

* Artificial Intelligence
* Machine Learning
* Data Science
* Generative AI
* RAG Systems
* Backend Development
* Software Engineering

### Project

**RepoInsight — AI-Powered GitHub Repository RAG Assistant**
