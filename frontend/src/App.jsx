import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

mermaid.initialize({
  startOnLoad: false,
  theme: "dark",
  securityLevel: "loose",
});

// ======================================================
// MERMAID DIAGRAM
// ======================================================

function MermaidDiagram({ chart }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!chart || !containerRef.current) return;

    const renderDiagram = async () => {
      try {
        let cleanChart = chart
          .replace(/```mermaid/g, "")
          .replace(/```/g, "")
          .trim();

        if (
          !cleanChart.startsWith("graph") &&
          !cleanChart.startsWith("flowchart")
        ) {
          cleanChart = `graph TD\n${cleanChart}`;
        }

        const id = `repoinsight-${Date.now()}`;

        const { svg } = await mermaid.render(id, cleanChart);

        if (containerRef.current) {
          containerRef.current.innerHTML = svg;
        }
      } catch (error) {
        console.error("Mermaid rendering error:", error);

        if (containerRef.current) {
          containerRef.current.innerHTML = `
            <div style="
              padding: 20px;
              color: #f87171;
              font-size: 14px;
            ">
              Unable to render architecture diagram.
            </div>
          `;
        }
      }
    };

    renderDiagram();
  }, [chart]);

  return (
    <div
      ref={containerRef}
      className="flex min-h-[350px] items-center justify-center overflow-x-auto rounded-xl border border-zinc-800 bg-zinc-950 p-6"
    />
  );
}

// ======================================================
// MARKDOWN COMPONENT
// ======================================================

function AIResponse({ children }) {
  return (
    <div className="prose prose-invert max-w-none text-sm leading-7 text-zinc-300">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => (
            <h1 className="mb-4 mt-2 text-xl font-bold text-white">
              {children}
            </h1>
          ),

          h2: ({ children }) => (
            <h2 className="mb-3 mt-5 text-lg font-semibold text-white">
              {children}
            </h2>
          ),

          h3: ({ children }) => (
            <h3 className="mb-2 mt-4 text-base font-semibold text-white">
              {children}
            </h3>
          ),

          p: ({ children }) => (
            <p className="mb-3 text-zinc-300">
              {children}
            </p>
          ),

          ul: ({ children }) => (
            <ul className="mb-4 list-disc space-y-1 pl-5 text-zinc-300">
              {children}
            </ul>
          ),

          ol: ({ children }) => (
            <ol className="mb-4 list-decimal space-y-1 pl-5 text-zinc-300">
              {children}
            </ol>
          ),

          li: ({ children }) => (
            <li className="text-zinc-300">
              {children}
            </li>
          ),

          strong: ({ children }) => (
            <strong className="font-semibold text-white">
              {children}
            </strong>
          ),

          code: ({ inline, children }) =>
            inline ? (
              <code className="rounded bg-zinc-800 px-1.5 py-0.5 text-xs text-zinc-200">
                {children}
              </code>
            ) : (
              <pre className="my-4 overflow-x-auto rounded-xl border border-zinc-800 bg-black p-4">
                <code className="text-xs leading-6 text-zinc-300">
                  {children}
                </code>
              </pre>
            ),

          blockquote: ({ children }) => (
            <blockquote className="my-4 border-l-2 border-zinc-600 pl-4 text-zinc-400">
              {children}
            </blockquote>
          ),

          table: ({ children }) => (
            <div className="my-4 overflow-x-auto rounded-xl border border-zinc-800">
              <table className="w-full text-left text-sm">
                {children}
              </table>
            </div>
          ),

          th: ({ children }) => (
            <th className="border-b border-zinc-800 bg-zinc-900 px-4 py-3 font-semibold text-white">
              {children}
            </th>
          ),

          td: ({ children }) => (
            <td className="border-b border-zinc-900 px-4 py-3 text-zinc-300">
              {children}
            </td>
          ),
        }}
      >
        {children}
      </ReactMarkdown>
    </div>
  );
}

// ======================================================
// APP
// ======================================================

function App() {
  // Repository
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  // Normal Ask AI
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);
  const [answerSources, setAnswerSources] = useState([]);

  // Architecture
  const [architecture, setArchitecture] = useState(null);
  const [generatingArchitecture, setGeneratingArchitecture] =
    useState(false);

  // File Analysis
  const [files, setFiles] = useState([]);
  const [selectedFile, setSelectedFile] = useState("");
  const [fileQuestion, setFileQuestion] = useState("");
  const [fileAnswer, setFileAnswer] = useState("");
  const [askingFile, setAskingFile] = useState(false);

  // ======================================================
  // ANALYZE REPOSITORY
  // ======================================================

  const analyzeRepository = async () => {
    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    setLoading(true);
    setError("");

    setResult(null);
    setAnswer("");
    setAnswerSources([]);

    setArchitecture(null);

    setFiles([]);
    setSelectedFile("");
    setFileQuestion("");
    setFileAnswer("");

    try {
      const response = await fetch(
        "https://repoinsight-backend-nc64.onrender.com/analyze-repository",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            repo_url: repoUrl.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Repository analysis failed."
        );
      }

      setResult(data);

      // ----------------------------------------------
      // Load repository files
      // ----------------------------------------------

      const filesResponse = await fetch(
        "https://repoinsight-backend-nc64.onrender.com/files"
      );

      const filesData = await filesResponse.json();

      if (!filesResponse.ok) {
        throw new Error(
          typeof filesData.detail === "string"
            ? filesData.detail
            : "Failed to load repository files."
        );
      }

      setFiles(filesData.files || []);
    } catch (err) {
      setError(
        err.message || "Failed to connect to backend."
      );
    } finally {
      setLoading(false);
    }
  };

  // ======================================================
  // ASK ENTIRE REPOSITORY
  // ======================================================

  const askRepository = async () => {
    if (!question.trim()) {
      setError("Please enter a question.");
      return;
    }

    setAsking(true);
    setError("");
    setAnswer("");
    setAnswerSources([]);

    try {
      const response = await fetch(
        "https://repoinsight-backend-nc64.onrender.com/ask",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            question: question.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Failed to get answer."
        );
      }

      setAnswer(data.answer || "");
      setAnswerSources(data.sources || []);
    } catch (err) {
      setError(
        err.message || "Failed to connect to backend."
      );
    } finally {
      setAsking(false);
    }
  };

  // ======================================================
  // ASK ABOUT FILE
  // ======================================================

  const askAboutFile = async () => {
    if (!selectedFile) {
      setError("Please select a file first.");
      return;
    }

    if (!fileQuestion.trim()) {
      setError("Please enter a question about the file.");
      return;
    }

    setAskingFile(true);
    setError("");
    setFileAnswer("");

    try {
      const response = await fetch(
        "https://repoinsight-backend-nc64.onrender.com/ask-file",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            file_path: selectedFile,
            question: fileQuestion.trim(),
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Failed to analyze file."
        );
      }

      setFileAnswer(data.answer || "");
    } catch (err) {
      setError(
        err.message ||
          "Failed to analyze selected file."
      );
    } finally {
      setAskingFile(false);
    }
  };

  // ======================================================
  // GENERATE ARCHITECTURE
  // ======================================================

  const generateArchitecture = async () => {
    setGeneratingArchitecture(true);
    setError("");
    setArchitecture(null);

    try {
      const response = await fetch(
        "https://repoinsight-backend-nc64.onrender.com/generate-architecture",
        {
          method: "POST",
          headers: {
            Accept: "application/json",
          },
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Failed to generate architecture."
        );
      }

      setArchitecture(data);
    } catch (err) {
      setError(
        err.message ||
          "Failed to generate architecture."
      );
    } finally {
      setGeneratingArchitecture(false);
    }
  };

  // ======================================================
  // UI
  // ======================================================

  return (
    <div className="min-h-screen bg-zinc-950 text-white">

      {/* ==================================================
          NAVBAR
      ================================================== */}

      <header className="border-b border-zinc-800 bg-zinc-950">

        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">

          <div className="flex items-center gap-3">

            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white font-bold text-black">
              R
            </div>

            <div>
              <h1 className="text-lg font-semibold">
                RepoInsight
              </h1>

              <p className="text-xs text-zinc-500">
                AI Repository Intelligence
              </p>
            </div>

          </div>

          <div className="flex items-center gap-2 text-sm text-zinc-400">

            <span className="h-2 w-2 rounded-full bg-green-500" />

            Backend Online

          </div>

        </div>

      </header>

      <main className="mx-auto max-w-7xl px-6 py-12">

        {/* ==================================================
            HERO
        ================================================== */}

        <section className="mx-auto max-w-3xl text-center">

          <div className="mb-5 inline-flex rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-400">

            ✦ AI-powered GitHub code intelligence

          </div>

          <h2 className="text-5xl font-bold tracking-tight">

            Understand any

            <span className="text-zinc-500">
              {" "}codebase.
            </span>

          </h2>

          <p className="mt-5 text-lg leading-8 text-zinc-500">

            Connect a GitHub repository and ask questions about
            its architecture, implementation, files, and code.

          </p>

        </section>

        {/* ==================================================
            REPOSITORY INPUT
        ================================================== */}

        <section className="mx-auto mt-12 max-w-3xl">

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-2 shadow-2xl">

            <div className="flex items-center gap-3">

              <div className="pl-4 text-zinc-500">
                ↗
              </div>

              <input
                type="text"
                value={repoUrl}
                onChange={(e) =>
                  setRepoUrl(e.target.value)
                }
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    analyzeRepository();
                  }
                }}
                placeholder="https://github.com/username/repository"
                className="flex-1 bg-transparent py-4 text-sm text-white outline-none placeholder:text-zinc-600"
              />

              <button
                type="button"
                onClick={analyzeRepository}
                disabled={loading}
                className="rounded-xl bg-white px-6 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading
                  ? "Analyzing..."
                  : "Analyze Repository"}
              </button>

            </div>

          </div>

          <p className="mt-3 text-center text-xs text-zinc-600">
            Public GitHub repositories are supported
          </p>

        </section>

        {/* ==================================================
            LOADING
        ================================================== */}

        {loading && (
          <section className="mx-auto mt-8 max-w-3xl rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

            <div className="flex items-center justify-center gap-3 text-sm text-zinc-400">

              <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-600 border-t-white" />

              Analyzing repository and creating embeddings...

            </div>

            <p className="mt-2 text-center text-xs text-zinc-600">
              This may take a little while.
            </p>

          </section>
        )}

        {/* ==================================================
            ERROR
        ================================================== */}

        {error && (
          <section className="mx-auto mt-8 max-w-3xl rounded-2xl border border-red-900/50 bg-red-950/20 p-5">

            <div className="flex items-start gap-3">

              <div className="text-red-400">
                !
              </div>

              <div>

                <p className="text-sm font-semibold text-red-400">
                  Something went wrong
                </p>

                <p className="mt-2 break-words text-sm text-red-300/70">
                  {error}
                </p>

              </div>

            </div>

          </section>
        )}

        {/* ==================================================
            RESULTS
        ================================================== */}

        {result && (
          <section className="mx-auto mt-10 max-w-4xl">

            {/* ==================================================
                INDEXED CARD
            ================================================== */}

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

              <div className="flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 text-green-400">
                  ✓
                </div>

                <div>

                  <h3 className="font-semibold">
                    Repository Indexed
                  </h3>

                  <p className="text-sm text-zinc-500">
                    Your repository is ready for AI-powered search.
                  </p>

                </div>

              </div>

              {/* STATS */}

              <div className="mt-6 grid grid-cols-3 gap-4">

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">

                  <p className="text-xs text-zinc-600">
                    CHUNKS
                  </p>

                  <p className="mt-2 text-2xl font-bold">
                    {result.total_chunks ?? 0}
                  </p>

                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">

                  <p className="text-xs text-zinc-600">
                    VECTORS
                  </p>

                  <p className="mt-2 text-2xl font-bold">
                    {result.vectors_stored ?? 0}
                  </p>

                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">

                  <p className="text-xs text-zinc-600">
                    DIMENSION
                  </p>

                  <p className="mt-2 text-2xl font-bold">
                    {result.embedding_dimension ?? 0}
                  </p>

                </div>

              </div>

              {/* REPOSITORY */}

              <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950 p-4">

                <p className="text-xs text-zinc-600">
                  REPOSITORY
                </p>

                <p className="mt-2 break-all text-sm text-zinc-300">
                  {result.repository_path}
                </p>

              </div>

              {/* ARCHITECTURE BUTTON */}

              <button
                type="button"
                onClick={generateArchitecture}
                disabled={generatingArchitecture}
                className="mt-5 w-full rounded-xl border border-zinc-700 bg-zinc-950 px-5 py-4 text-sm font-semibold text-white transition hover:border-zinc-500 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50"
              >

                {generatingArchitecture
                  ? "🏗️ Generating Architecture..."
                  : "🏗️ Generate Architecture"}

              </button>

            </div>

            {/* ==================================================
                ASK BY FILE
            ================================================== */}

            <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

              <div className="mb-5 flex items-center gap-3">

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 text-white">
                  ◈
                </div>

                <div>

                  <h3 className="text-lg font-semibold">
                    Ask by File
                  </h3>

                  <p className="mt-1 text-sm text-zinc-500">
                    Select a file and ask questions specifically about its code.
                  </p>

                </div>

              </div>

              {/* FILE SELECTOR */}

              <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">

                <label className="mb-2 block text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Select File
                </label>

                <select
                  value={selectedFile}
                  onChange={(e) => {
                    setSelectedFile(e.target.value);
                    setFileAnswer("");
                    setFileQuestion("");
                    setError("");
                  }}
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-900 px-4 py-3 text-sm text-white outline-none transition focus:border-zinc-600"
                >

                  <option value="">
                    Choose a repository file...
                  </option>

                  {files.map((file) => (
                    <option
                      key={file}
                      value={file}
                    >
                      {file}
                    </option>
                  ))}

                </select>

                <p className="mt-2 text-xs text-zinc-600">
                  {files.length} files indexed
                </p>

              </div>

              {/* FILE QUESTION */}

              <div className="mt-4 flex gap-3">

                <input
                  type="text"
                  value={fileQuestion}
                  onChange={(e) =>
                    setFileQuestion(e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      askAboutFile();
                    }
                  }}
                  placeholder={
                    selectedFile
                      ? `Ask about ${selectedFile}...`
                      : "Select a file first..."
                  }
                  disabled={!selectedFile || askingFile}
                  className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-zinc-600 disabled:cursor-not-allowed disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={askAboutFile}
                  disabled={
                    askingFile ||
                    !selectedFile ||
                    !fileQuestion.trim()
                  }
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {askingFile
                    ? "Analyzing..."
                    : "Ask About File"}

                </button>

              </div>

              {/* FILE ANSWER */}

              {fileAnswer && (
                <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">

                  <div className="mb-4 flex items-center justify-between gap-3">

                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      File Analysis
                    </p>

                    <span className="max-w-[60%] truncate rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-500">
                      {selectedFile}
                    </span>

                  </div>

                  <AIResponse>
                    {fileAnswer}
                  </AIResponse>

                </div>
              )}

            </section>

            {/* ==================================================
                ARCHITECTURE
            ================================================== */}

            {architecture && (
              <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

                <div className="mb-6 flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-black">
                    ✦
                  </div>

                  <div>

                    <h3 className="text-lg font-semibold">
                      AI Architecture Analysis
                    </h3>

                    <p className="text-sm text-zinc-500">
                      Generated from the indexed repository.
                    </p>

                  </div>

                </div>

                {/* ARCHITECTURE EXPLANATION */}

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-5">

                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    Architecture Overview
                  </p>

                  <AIResponse>
                    {architecture.architecture}
                  </AIResponse>

                </div>

                {/* MERMAID */}

                {architecture.mermaid && (
                  <div className="mt-5">

                    <div className="mb-3 flex items-center justify-between">

                      <div>

                        <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                          Architecture Diagram
                        </p>

                        <p className="mt-1 text-xs text-zinc-600">
                          Automatically generated from repository code.
                        </p>

                      </div>

                      <span className="rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-1 text-xs text-zinc-500">
                        Mermaid
                      </span>

                    </div>

                    <MermaidDiagram
                      chart={architecture.mermaid}
                    />

                  </div>
                )}

              </section>
            )}

            {/* ==================================================
                ASK ENTIRE REPOSITORY
            ================================================== */}

            <section className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">

              <div className="mb-5">

                <div className="flex items-center gap-3">

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-800 text-white">
                    ✦
                  </div>

                  <div>

                    <h3 className="text-lg font-semibold">
                      Ask your repository
                    </h3>

                    <p className="mt-1 text-sm text-zinc-500">
                      Ask questions about the entire codebase using RAG.
                    </p>

                  </div>

                </div>

              </div>

              {/* QUESTION */}

              <div className="flex gap-3">

                <input
                  type="text"
                  value={question}
                  onChange={(e) =>
                    setQuestion(e.target.value)
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      askRepository();
                    }
                  }}
                  placeholder="What is this repository about?"
                  disabled={asking}
                  className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none transition placeholder:text-zinc-600 focus:border-zinc-600 disabled:cursor-not-allowed disabled:opacity-50"
                />

                <button
                  type="button"
                  onClick={askRepository}
                  disabled={
                    asking ||
                    !question.trim()
                  }
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black transition hover:bg-zinc-200 disabled:cursor-not-allowed disabled:opacity-50"
                >

                  {asking
                    ? "Thinking..."
                    : "Ask AI"}

                </button>

              </div>

              {/* NORMAL ANSWER */}

              {answer && (
                <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">

                  <div className="mb-4 flex items-center justify-between">

                    <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                      AI Response
                    </p>

                    <span className="rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1 text-xs text-zinc-500">
                      RAG
                    </span>

                  </div>

                  <AIResponse>
                    {answer}
                  </AIResponse>

                  {/* SOURCES */}

                  {answerSources.length > 0 && (
                    <div className="mt-6 border-t border-zinc-800 pt-5">

                      <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                        Retrieved Sources
                      </p>

                      <div className="space-y-2">

                        {answerSources.map(
                          (source, index) => (
                            <div
                              key={`${source.file_path}-${source.chunk_index}-${index}`}
                              className="flex items-center justify-between gap-3 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2"
                            >

                              <span className="min-w-0 truncate text-xs text-zinc-400">
                                {source.file_path}
                              </span>

                              <span className="shrink-0 rounded-md bg-zinc-800 px-2 py-1 text-[10px] text-zinc-500">
                                Chunk {source.chunk_index}
                              </span>

                            </div>
                          )
                        )}

                      </div>

                    </div>
                  )}

                </div>
              )}

            </section>

          </section>
        )}

        {/* ==================================================
            FEATURES
        ================================================== */}

        {!result && (
          <section className="mt-20 grid gap-5 md:grid-cols-3">

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">

              <div className="mb-5 text-2xl">
                ⌘
              </div>

              <h3 className="font-semibold">
                Repository Analysis
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Clone and process a GitHub repository into searchable code chunks.
              </p>

            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">

              <div className="mb-5 text-2xl">
                ◈
              </div>

              <h3 className="font-semibold">
                Semantic Search
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Find the most relevant code using vector embeddings and semantic search.
              </p>

            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">

              <div className="mb-5 text-2xl">
                ✦
              </div>

              <h3 className="font-semibold">
                AI Code Assistant
              </h3>

              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Ask questions and receive answers grounded in the repository.
              </p>

            </div>

          </section>
        )}

      </main>

      {/* ==================================================
          FOOTER
      ================================================== */}

      <footer className="mt-20 border-t border-zinc-800">

        <div className="mx-auto flex max-w-7xl justify-between px-6 py-6 text-xs text-zinc-600">

          <span>
            RepoInsight
          </span>

          <span>
            AI-powered repository intelligence
          </span>

        </div>

      </footer>

    </div>
  );
}

export default App;
