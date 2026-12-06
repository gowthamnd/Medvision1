<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

The app supports brain MRI validation and four-class brain tumor analysis. Chest X-ray and lung disease classification are not included.

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/dff3cd15-1805-45d3-a165-9df37f8d327d

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Set the `GEMINI_API_KEY` in [.env.local](.env.local) to your Gemini API key
3. Run the app:
   `npm run dev`
4. Open `http://localhost:3000` in your browser. The server binds to `0.0.0.0` so it can accept local network connections, but `0.0.0.0` is not a browser URL.
