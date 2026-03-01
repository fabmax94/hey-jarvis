// Voice transcription is handled directly in the renderer process using the
// Chromium fetch stack, which properly supports FormData + Blob for multipart
// uploads. The main process only exposes config (API key + provider) via IPC.
