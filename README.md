# The Jazz Chronicler

A GitHub Pages frontend with a Cloudflare Worker backend for OpenAI Realtime voice conversations.

## 1. Deploy the voice backend

1. Sign in to Cloudflare and open **Workers & Pages**.
2. Create a Worker (choose **Create Worker**, then **Deploy**).
3. Open the Worker's editor and replace its starter code with the contents of `worker.js` from this repository.
4. Deploy the Worker.
5. In the Worker, open **Settings → Variables and Secrets**.
6. Add a secret named `OPENAI_API_KEY` containing your OpenAI API key. Never put this key in GitHub or the website.
7. Redeploy if Cloudflare asks you to.
8. Copy the Worker's public URL (for example, `https://jazz-chronicler.<your-account>.workers.dev`).

The Worker expects requests from `https://blissmusik.github.io`. It exposes:
- `GET /` — health check (reports whether the API key is configured).
- `POST /session` — creates an OpenAI Realtime WebRTC session.

Before sharing the site widely, add a Cloudflare rate-limiting rule for this Worker to protect against unwanted API usage. The Worker also checks the browser Origin, but Origin checks are not a substitute for rate limiting.

## 2. Connect the website

1. Open https://blissmusik.github.io/Jazz-History/
2. Under **Connection setup**, paste the Worker URL and tap **Save address**.
3. Tap **Test connection**. It should report that the server is online and has an API key configured.
4. Choose an episode and tap **Start listening**.
5. Allow microphone access.

The browser sends its SDP offer to the Worker. The Worker uses the private API key to create the Realtime session and returns the SDP answer. The standard API key never reaches the browser.

## Notes

- OpenAI API usage is billed separately from a ChatGPT subscription.
- This prototype uses browser WebRTC and requires a secure HTTPS origin, microphone permission, and a browser with WebRTC support.
- Background playback and a native iOS app are separate future work.
