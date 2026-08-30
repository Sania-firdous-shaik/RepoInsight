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

def generate_embeddings(texts, batch_size=16):
    """
    Generate embeddings in small batches to reduce
    memory usage on low-memory servers.
    """

    if not texts:
        return np.empty((0, 384), dtype="float32")

    all_embeddings = []

    for start in range(0, len(texts), batch_size):

        batch = texts[start:start + batch_size]

        print(
            f"Embedding chunks "
            f"{start + 1}-{min(start + batch_size, len(texts))} "
            f"of {len(texts)}"
        )

        embeddings = embedding_model.encode(
            batch,
            batch_size=batch_size,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False
        )

        all_embeddings.append(
            embeddings.astype("float32")
        )

    return np.vstack(all_embeddings)


# ==================================================
# CREATE FAISS VECTOR STORE
# ==================================================

def create_vector_store(chunks):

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

    embeddings = generate_embeddings(
        texts,
        batch_size=16
    )

    dimension = embeddings.shape[1]

    print(
        f"Embedding dimension: {dimension}"
    )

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

    if index is None:
        raise ValueError(
            "Vector index is not initialized."
        )

    if not chunks:
        raise ValueError(
            "No repository chunks are available."
        )

    query_embedding = generate_embeddings(
        [query],
        batch_size=1
    )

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
