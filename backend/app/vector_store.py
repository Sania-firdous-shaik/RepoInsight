import faiss
import numpy as np


# ==================================================
# LIGHTWEIGHT EMBEDDING
# ==================================================

EMBEDDING_DIMENSION = 256


def generate_embeddings(texts):
    """
    Generate lightweight local embeddings.

    No PyTorch.
    No Transformers.
    No SentenceTransformer.
    """

    if not texts:
        return np.empty(
            (0, EMBEDDING_DIMENSION),
            dtype="float32"
        )

    embeddings = []

    for text in texts:

        vector = np.zeros(
            EMBEDDING_DIMENSION,
            dtype="float32"
        )

        words = text.lower().split()

        for word in words:

            index = hash(word) % EMBEDDING_DIMENSION
            vector[index] += 1.0

        norm = np.linalg.norm(vector)

        if norm > 0:
            vector /= norm

        embeddings.append(vector)

    return np.array(
        embeddings,
        dtype="float32"
    )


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
        f"Generating lightweight embeddings "
        f"for {len(texts)} chunks..."
    )

    embeddings = generate_embeddings(texts)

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
        [query]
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