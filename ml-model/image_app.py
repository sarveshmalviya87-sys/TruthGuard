
import os
import json
import torch
import timm

from flask import Flask, request, jsonify
from PIL import Image, ImageOps, UnidentifiedImageError
from huggingface_hub import hf_hub_download
from timm.data import resolve_model_data_config, create_transform

app = Flask(__name__)

# Upload security limits
app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "webp"}
MAX_IMAGE_PIXELS = 20_000_000

# Load model once when service starts
print("Loading Sepia Image Lite...")

REPO = "cogniflex/sepia-image-lite"
REVISION = "v1.0"

config_path = hf_hub_download(
    REPO,
    "config.json",
    revision=REVISION
)

with open(config_path, "r", encoding="utf-8") as file:
    config = json.load(file)

model = timm.create_model(
    f"hf-hub:{REPO}@{REVISION}",
    pretrained=True
).eval()

transform = create_transform(
    **resolve_model_data_config(model)
)

print("Sepia Image Lite loaded successfully!")


def analyze_image(image):
    image = ImageOps.exif_transpose(image).convert("RGB")

    tensor = transform(image).unsqueeze(0)

    with torch.inference_mode():
        output = model(tensor)

    logit = output.item()

    calibrated_logit = (
        logit * config["logit_scale"]
        + config["logit_bias"]
    )

    ai_probability = torch.sigmoid(
        torch.tensor(calibrated_logit)
    ).item()

    return round(ai_probability * 100, 2)


@app.route("/", methods=["GET"])
def home():
    return jsonify({
        "success": True,
        "message": "TruthGuard Image Analysis Service is running!"
    })


@app.route("/analyze-image", methods=["POST"])
def analyze():
    if "image" not in request.files:
        return jsonify({
            "success": False,
            "message": "Please upload an image."
        }), 400

    file = request.files["image"]

    if not file.filename:
        return jsonify({
            "success": False,
            "message": "No image selected."
        }), 400

    extension = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""

    if extension not in ALLOWED_EXTENSIONS:
        return jsonify({
            "success": False,
            "message": "Only JPG, JPEG, PNG and WEBP images are accepted."
        }), 400

    try:
        # Verify image contents before processing
        file.stream.seek(0)

        with Image.open(file.stream) as check:
            if check.format not in {"JPEG", "PNG", "WEBP"}:
                return jsonify({
                    "success": False,
                    "message": "Unsupported image format."
                }), 400

            if check.width * check.height > MAX_IMAGE_PIXELS:
                return jsonify({
                    "success": False,
                    "message": "Image dimensions are too large."
                }), 400

            check.verify()

        # Reopen after verification
        file.stream.seek(0)

        with Image.open(file.stream) as image:
            image.load()
            ai_likelihood = analyze_image(image)

        return jsonify({
            "success": True,
            "ai_likelihood": ai_likelihood,
            "message": "Image analysis completed.",
            "note": "This is an AI-generation likelihood estimate, not proof of image authenticity."
        })

    except (UnidentifiedImageError, OSError, Image.DecompressionBombError):
        return jsonify({
            "success": False,
            "message": "Invalid or damaged image file."
        }), 400


@app.errorhandler(413)
def file_too_large(error):
    return jsonify({
        "success": False,
        "message": "Image must be smaller than 10 MB."
    }), 413


if __name__ == "__main__":
    app.run(
        host="127.0.0.1",
        port=8001,
        debug=False
    )
