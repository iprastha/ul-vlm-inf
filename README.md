# ul-vlm-inf

A simple local web page for open-vocabulary object detection with the [Ultralytics VLM (vlm-2b)](https://platform.ultralytics.com/models/vlm-2b).

Drop a photo, describe what to detect, and get boxes and JSON back.

## Features

- Drag & drop (or click) to load a photo
- Local compression in the browser: resized to fit within HD (1920×1080, never upscaled) and re-encoded as JPEG before upload
- Text box for what to detect (comma separated, e.g. `person, red car, helmet`)
- Detection boxes drawn on the image
- Inference time (ms) and JSON response size (KB)
- API cost of the inference and remaining account balance
- Copy the JSON to clipboard or download it as a `.json` file

## Setup

Requires Node.js 18+ (no dependencies).

1. Get an API key from the [Ultralytics Platform](https://platform.ultralytics.com) (Settings → API Keys).
2. Create a `.env` file in the project root:

   ```
   UL_API_KEY=ul_your_key_here
   ```

3. Run:

   ```
   node server.js
   ```

4. Open http://localhost:3000

The API key stays on the local server (`server.js` proxies the request); it is never sent to the browser. `.env` is git-ignored.

## How it works

- `POST https://api.ultralytics.com/v1/predict` with `model=vlm-2b`, `classes` and the image `file`
- Cost is estimated as the credit balance before minus after the call, read from `GET /v1/account/summary`. vlm-2b is currently documented as free for a limited time, so expect $0.

## References

- [VLM 2B model page & API](https://platform.ultralytics.com/models/vlm-2b#api)
- [Ultralytics Platform API docs](https://docs.ultralytics.com/platform/api/)
