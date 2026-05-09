from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
import torch
import clip
import faiss
import numpy as np
from PIL import Image
import io
import os
from collections import Counter

device = "cuda" if torch.cuda.is_available() else "cpu"
print(f"Using device: {device}")

model, preprocess = clip.load("ViT-B/32", device=device)

EMBEDDINGS_PATH = "food_embeddings.npy"
NAMES_PATH = "recipe_names.txt"

if not os.path.exists(EMBEDDINGS_PATH):
    raise FileNotFoundError(f"❌ '{EMBEDDINGS_PATH}' nahi mili!")
if not os.path.exists(NAMES_PATH):
    raise FileNotFoundError(f"❌ '{NAMES_PATH}' nahi mili!")

stored_embeddings = np.load(EMBEDDINGS_PATH)
d = stored_embeddings.shape[1]
index = faiss.IndexFlatL2(d)
index.add(x=stored_embeddings.astype(np.float32))  # type: ignore

with open(NAMES_PATH) as f:
    recipe_names = f.read().splitlines()

print(f"✅ FAISS index ready! Vectors: {index.ntotal}")
print(f"✅ Recipe names loaded: {len(recipe_names)}")

# =====================
# Distance → Confidence
# =====================
def distance_to_confidence(distance: float) -> float:
    """
    FAISS L2 distance ko 0-100% confidence mein convert karo.
    Distance kam = confidence zyada.
    Experimentally: food images ~15-35, non-food ~45+
    """
    conf = max(0.0, min(100.0, 100 - (distance * 1.8)))
    return round(conf, 1)

# Threshold — isse kam confidence ho toh reject
CONFIDENCE_THRESHOLD = 30.0

app = FastAPI(title="Food-101 Classifier")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
def home():
    return FileResponse("index.html")

@app.post("/upload-image/")
async def upload_image(file: UploadFile = File(...)):
    try:
        image_bytes = await file.read()
        image = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        image_tensor = preprocess(image).unsqueeze(0).to(device)  # type: ignore

        with torch.no_grad():
            query_embedding = model.encode_image(image_tensor).cpu().numpy()

        D, I = index.search(query_embedding, k=10)  # type: ignore

        best_distance = float(D[0][0])
        confidence = distance_to_confidence(best_distance)

        # ✅ Threshold check
        if confidence < CONFIDENCE_THRESHOLD:
            return {
                "food": None,
                "confidence": confidence,
                "distance": best_distance,
                "message": "Only upload a food image! 🍽️"
            }

        top_names = [recipe_names[idx] for idx in I[0]]
        best_class = Counter(top_names).most_common(1)[0][0]
        best_label = best_class.replace("_", " ").title()

        return {
            "food": best_label,
            "confidence": confidence,
            "distance": best_distance,
            "message": "success"
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
