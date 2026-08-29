import { useState } from "react";

function App() {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [asking, setAsking] = useState(false);

  const analyzeRepository = async () => {
    if (!repoUrl.trim()) {
      setError("Please enter a GitHub repository URL.");
      return;
    }

    setLoading(true);
    setError("");
    setResult(null);
    setAnswer("");

    try {
      const response = await fetch(
        "http://127.0.0.1:8000/analyze-repository",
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
    } catch (err) {
      setError(err.message || "Failed to connect to backend.");
    } finally {
      setLoading(false);
    }
  };

  const askRepository = async () => {
    if (!question.trim()) {
      return;
    }

    setAsking(true);
    setError("");
    setAnswer("");

    try {
      const response = await fetch("http://127.0.0.1:8000/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: question.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          typeof data.detail === "string"
            ? data.detail
            : "Failed to get answer."
        );
      }

      setAnswer(data.answer);
    } catch (err) {
      setError(err.message || "Failed to connect to backend.");
    } finally {
      setAsking(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      {/* Navbar */}
      <header className="border-b border-zinc-800 bg-zinc-950">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-white font-bold text-black">
              R
            </div>

            <div>
              <h1 className="text-lg font-semibold">RepoInsight</h1>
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
        {/* Hero */}
        <section className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex rounded-full border border-zinc-800 bg-zinc-900 px-4 py-2 text-sm text-zinc-400">
            ✦ AI-powered GitHub code intelligence
          </div>

          <h2 className="text-5xl font-bold tracking-tight">
            Understand any
            <span className="text-zinc-500"> codebase.</span>
          </h2>

          <p className="mt-5 text-lg leading-8 text-zinc-500">
            Connect a GitHub repository and ask questions about its
            architecture, implementation, files, and code.
          </p>
        </section>

        {/* Repository Input */}
        <section className="mx-auto mt-12 max-w-3xl">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-2 shadow-2xl">
            <div className="flex items-center gap-3">
              <div className="pl-4 text-zinc-500">↗</div>

              <input
                type="text"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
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
                {loading ? "Analyzing..." : "Analyze Repository"}
              </button>
            </div>
          </div>

          <p className="mt-3 text-center text-xs text-zinc-600">
            Public GitHub repositories are supported
          </p>
        </section>

        {/* Loading */}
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

        {/* Error */}
        {error && (
          <section className="mx-auto mt-8 max-w-3xl rounded-2xl border border-red-900/50 bg-red-950/20 p-5">
            <p className="text-sm font-semibold text-red-400">
              Something went wrong
            </p>

            <p className="mt-2 break-words text-sm text-red-300/70">
              {error}
            </p>
          </section>
        )}

        {/* Success */}
        {result && (
          <section className="mx-auto mt-10 max-w-3xl">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-500/10 text-green-400">
                  ✓
                </div>

                <div>
                  <h3 className="font-semibold">Repository Indexed</h3>
                  <p className="text-sm text-zinc-500">
                    Your repository is ready for AI-powered search.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-4">
                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs text-zinc-600">CHUNKS</p>
                  <p className="mt-2 text-2xl font-bold">
                    {result.total_chunks ?? 0}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs text-zinc-600">VECTORS</p>
                  <p className="mt-2 text-2xl font-bold">
                    {result.vectors_stored ?? 0}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                  <p className="text-xs text-zinc-600">DIMENSION</p>
                  <p className="mt-2 text-2xl font-bold">
                    {result.embedding_dimension ?? 0}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-zinc-800 bg-zinc-950 p-4">
                <p className="text-xs text-zinc-600">REPOSITORY</p>
                <p className="mt-2 break-all text-sm text-zinc-300">
                  {result.repository_path}
                </p>
              </div>
            </div>

            {/* Ask AI */}
            <div className="mt-6 rounded-2xl border border-zinc-800 bg-zinc-900 p-6">
              <div className="mb-5">
                <h3 className="text-lg font-semibold">Ask your repository</h3>
                <p className="mt-1 text-sm text-zinc-500">
                  Ask questions about the codebase using RAG.
                </p>
              </div>

              <div className="flex gap-3">
                <input
                  type="text"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      askRepository();
                    }
                  }}
                  placeholder="What is this repository about?"
                  className="flex-1 rounded-xl border border-zinc-800 bg-zinc-950 px-4 py-3 text-sm text-white outline-none placeholder:text-zinc-600 focus:border-zinc-600"
                />

                <button
                  type="button"
                  onClick={askRepository}
                  disabled={asking}
                  className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-zinc-200 disabled:opacity-50"
                >
                  {asking ? "Thinking..." : "Ask AI"}
                </button>
              </div>

              {answer && (
                <div className="mt-6 rounded-xl border border-zinc-800 bg-zinc-950 p-5">
                  <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                    AI Response
                  </p>

                  <div className="whitespace-pre-wrap text-sm leading-7 text-zinc-300">
                    {answer}
                  </div>
                </div>
              )}
            </div>
          </section>
        )}

        {/* Features */}
        {!result && (
          <section className="mt-20 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
              <div className="mb-5 text-2xl">⌘</div>
              <h3 className="font-semibold">Repository Analysis</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Clone and process a GitHub repository into searchable code
                chunks.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
              <div className="mb-5 text-2xl">◈</div>
              <h3 className="font-semibold">Semantic Search</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Find the most relevant code using vector embeddings and
                semantic search.
              </p>
            </div>

            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 p-6">
              <div className="mb-5 text-2xl">✦</div>
              <h3 className="font-semibold">AI Code Assistant</h3>
              <p className="mt-2 text-sm leading-6 text-zinc-500">
                Ask questions and receive answers grounded in the repository.
              </p>
            </div>
          </section>
        )}
      </main>

      <footer className="mt-20 border-t border-zinc-800">
        <div className="mx-auto flex max-w-7xl justify-between px-6 py-6 text-xs text-zinc-600">
          <span>RepoInsight</span>
          <span>AI-powered repository intelligence</span>
        </div>
      </footer>
    </div>
  );
}

export default App;
