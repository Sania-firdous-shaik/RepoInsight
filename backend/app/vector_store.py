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

# Reduce memory / computation for long text
embedding_model.max_seq_length = 256

print("Embedding model loaded successfully.")


# ==================================================
# SETTINGS
# ==================================================

# Maximum number of chunks to index.
# This protects the free Render instance from
# running out of memory on large repositories.
MAX_CHUNKS = 3000

# Small batch size for low-memory servers.
EMBEDDING_BATCH_SIZE = 16


# ==================================================
# GENERATE EMBEDDINGS
# ==================================================

def generate_embeddings(
    texts,
    batch_size=EMBEDDING_BATCH_SIZE
):
    """
    Generate embeddings in small batches.

    This reduces peak RAM usage compared with
    encoding the entire repository at once.
    """

    if not texts:
        return np.empty(
            (0, 384),
            dtype="float32"
        )

    all_embeddings = []

    total = len(texts)

    for start in range(
        0,
        total,
        batch_size
    ):

        batch = texts[
            start:start + batch_size
        ]

        print(
            f"Embedding chunks "
            f"{start + 1}-"
            f"{min(start + batch_size, total)} "
            f"of {total}"
        )

        embeddings = embedding_model.encode(
            batch,
            batch_size=batch_size,
            convert_to_numpy=True,
            normalize_embeddings=True,
            show_progress_bar=False
        )

        all_embeddings.append(
            embeddings.astype(
                "float32",
                copy=False
            )
        )

    return np.vstack(
        all_embeddings
    )


# ==================================================
# CREATE FAISS VECTOR STORE
# ==================================================

def create_vector_store(chunks):

    if not chunks:

        raise ValueError(
            "No code chunks were provided."
        )

    print(
        f"Received {len(chunks)} code chunks."
    )

    # ------------------------------------------------
    # Limit repository size
    # ------------------------------------------------

    if len(chunks) > MAX_CHUNKS:

        print(
            f"Repository contains "
            f"{len(chunks)} chunks."
        )

        print(
            f"Limiting vector index to "
            f"{MAX_CHUNKS} chunks to protect RAM."
        )

        chunks = chunks[:MAX_CHUNKS]

    print(
        f"Indexing {len(chunks)} chunks."
    )

    # ------------------------------------------------
    # Extract text
    # ------------------------------------------------

    texts = [
        chunk["content"]
        for chunk in chunks
    ]

    # ------------------------------------------------
    # Generate embeddings
    # ------------------------------------------------

    print(
        "Generating local embeddings..."
    )

    embeddings = generate_embeddings(
        texts,
        batch_size=EMBEDDING_BATCH_SIZE
    )

    # ------------------------------------------------
    # Create FAISS index
    # ------------------------------------------------

    dimension = embeddings.shape[1]

    print(
        f"Embedding dimension: {dimension}"
    )

    index = faiss.IndexFlatIP(
        dimension
    )

    index.add(
        embeddings
    )

    print(
        "FAISS index created successfully: "
        f"{index.ntotal} vectors"
    )

    # ------------------------------------------------
    # Return
    # ------------------------------------------------

    return index, embeddings, chunks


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

    # ------------------------------------------------
    # Embed user query
    # ------------------------------------------------

    query_embedding = generate_embeddings(
        [query],
        batch_size=1
    )

    # ------------------------------------------------
    # Search FAISS
    # ------------------------------------------------

    distances, indices = index.search(
        query_embedding,
        min(
            top_k,
            len(chunks)
        )
    )

    # ------------------------------------------------
    # Build results
    # ------------------------------------------------

    results = []

    for distance, idx in zip(
        distances[0],
        indices[0]
    ):

        if 0 <= idx < len(chunks):

            results.append({

                "content":
                    chunks[idx]["content"],

                "file_path":
                    chunks[idx]["file_path"],

                "chunk_index":
                    chunks[idx]["chunk_index"],

                "distance":
                    float(distance)

            })

    return results