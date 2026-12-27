#!/usr/bin/env python3
"""Lightweight proxy for uploading feedback screenshots to Azure Blob Storage."""
import base64
import json
import os
import re
import time
import urllib.error
import urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

MAX_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_TYPES = {
    "image/png": "png",
    "image/jpeg": "jpg",
    "image/webp": "webp",
    "image/gif": "gif",
}


class UploadHandler(BaseHTTPRequestHandler):
    def _send_json(self, code, payload):
        body = json.dumps(payload).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def do_POST(self):
        if self.path != "/api/upload-screenshot":
            self._send_json(404, {"error": "Not found"})
            return

        sas_url = os.environ.get("AZURE_SCREENSHOT_SAS_URL", "").strip()
        if not sas_url or "?" not in sas_url:
            self._send_json(503, {"error": "Azure screenshot storage is not configured on this server."})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self._send_json(400, {"error": "Invalid Content-Length"})
            return

        if length <= 0 or length > MAX_BYTES * 2:
            self._send_json(413, {"error": "Payload too large (max 5 MB image)."})
            return

        try:
            data = json.loads(self.rfile.read(length).decode("utf-8"))
        except Exception:
            self._send_json(400, {"error": "Invalid JSON body"})
            return

        content_type = data.get("contentType", "image/png").lower()
        if content_type not in ALLOWED_TYPES:
            self._send_json(400, {"error": "Unsupported image type"})
            return

        raw_b64 = data.get("dataBase64", "")
        if "," in raw_b64:
            raw_b64 = raw_b64.split(",", 1)[1]
        try:
            img_bytes = base64.b64decode(raw_b64, validate=True)
        except Exception:
            self._send_json(400, {"error": "Invalid base64 image data"})
            return

        if len(img_bytes) > MAX_BYTES:
            self._send_json(413, {"error": "Image exceeds 5 MB limit"})
            return

        orig = re.sub(r"[^a-zA-Z0-9._-]", "-", data.get("filename", "screenshot"))[:48]
        ext = ALLOWED_TYPES[content_type]
        if not orig.lower().endswith(f".{ext}"):
            orig = f"{orig}.{ext}"
        blob_name = f"{int(time.time())}-{orig}"

        base_url, query = sas_url.split("?", 1)
        upload_url = f"{base_url.rstrip('/')}/{blob_name}?{query}"
        public_url = f"{base_url.rstrip('/')}/{blob_name}"

        req = urllib.request.Request(
            upload_url,
            data=img_bytes,
            method="PUT",
            headers={
                "x-ms-blob-type": "BlockBlob",
                "Content-Type": content_type,
                "Content-Length": str(len(img_bytes)),
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=15) as resp:
                if resp.status not in (200, 201):
                    self._send_json(502, {"error": f"Azure upload returned {resp.status}"})
                    return
        except urllib.error.HTTPError as e:
            self._send_json(502, {"error": f"Azure upload failed: {e.code}"})
            return
        except Exception as e:
            self._send_json(502, {"error": f"Azure upload error: {e}"})
            return

        self._send_json(201, {"url": public_url, "blobName": blob_name})

    def log_message(self, format, *args):
        pass


if __name__ == "__main__":
    port = int(os.environ.get("UPLOAD_PROXY_PORT", "8081"))
    ThreadingHTTPServer(("127.0.0.1", port), UploadHandler).serve_forever()
