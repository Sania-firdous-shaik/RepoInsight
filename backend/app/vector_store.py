import faiss
import numpy as np
from sentence_transformers import SentenceTransformer


# ==================================================
# LOCAL EMBEDDING MODEL
# ==================================================

print("Loading local embedding model...")

embedding_model = SentenceTransformer(
    "all-MiniLM-L6-v2"
)

print("Embedding model loaded successfully.")


# ==================================================
# GENERATE EMBEDDINGS
# ==================================================

def generate_embeddings(texts):
    """
    Generate embeddings locally using
    Sentence Transformers.

    No Gemini API calls are made here.
    """

    if not texts:
        return np.array([], dtype="float32")

    embeddings = embedding_model.encode(
        texts,
        convert_to_numpy=True,
        normalize_embeddings=True
    )

    return embeddings.astype("float32")


# ==================================================
# CREATE FAISS VECTOR STORE
# ==================================================

def create_vector_store(chunks):
    """
    Create a FAISS vector store from
    repository code chunks.
    """

    if not chunks:
        raise ValueError(
            "No code chunks were provided."
        )

    texts = [
        chunk["content"]
        for chunk in chunks
    ]

    print(
        f"Generating local embeddings for "
        f"{len(texts)} chunks..."
    )

    embeddings = generate_embeddings(texts)

    dimension = embeddings.shape[1]

    print(
        f"Embedding dimension: {dimension}"
    )

    # Inner product works well with normalized
    # embeddings and behaves like cosine similarity.
    index = faiss.IndexFlatIP(dimension)

    index.add(embeddings)

    print(
        f"FAISS index created successfully: "
        f"{index.ntotal} vectors"
    )

    return index, embeddings


# ==================================================
# SEARCH VECTOR STORE
# ==================================================

def search_vector_store(
    index,
    chunks,
    query,
    top_k=5
):
    """
    Search the FAISS vector store using
    a natural-language query.
    """

    if index is None:
        raise ValueError(
            "Vector index is not initialized."
        )

    if not chunks:
        raise ValueError(
            "No repository chunks are available."
        )

    # Embed the user's question locally
    query_embedding = generate_embeddings(
        [query]
    )

    # Search FAISS
    distances, indices = index.search(
        query_embedding,
        min(top_k, len(chunks))
    )

    results = []

    for distance, idx in zip(
        distances[0],
        indices[0]
    ):

        if 0 <= idx < len(chunks):

            results.append({
                "content": chunks[idx]["content"],
                "file_path": chunks[idx]["file_path"],
                "chunk_index": chunks[idx]["chunk_index"],
                "distance": float(distance)
            })

    return results