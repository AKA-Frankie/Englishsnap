# Englisnap DeepSeek service on Render

This service receives an iOS camera JPEG through App Inventor `Web.PostFile`, sends it to DeepSeek `deepseek-flash`, and returns a single vocabulary word. For the shared classroom demo, set the key once as a Render environment variable. Do not put it in this repository or in `render.yaml`.

1. Create a new private GitHub repository and upload the four files from this folder into the repository root.
2. On Render, create **New > Web Service**, connect that repository, and select the **Free** instance. Render should detect `render.yaml`; otherwise use **Build Command** `npm install` and **Start Command** `npm start`.
3. When deployment succeeds, verify `https://YOUR-SERVICE.onrender.com/health` says `ok`.
4. In the Render service dashboard, open **Environment**, add the secret variable `DEEPSEEK_API_KEY` with your DeepSeek key as its value, and save/redeploy the service. Keep this value out of screenshots and chat.
5. Import `Englisnap_iPhone13Pro_DeepSeek_shared_demo.aia` into MIT App Inventor as a new project. Its service URL is already set to `https://englisnap-deepseek.onrender.com/recognize`; users do not enter a key or URL.
6. Take a photo of a single object, for example a laptop. The app should suggest `laptop` and enable **Explore this word**. A service that has been idle may take about one minute to wake up on Render's Free plan.

The service does not write photos to disk. Photos are transmitted to your Render service and to DeepSeek for recognition. Anyone with the public service URL can send a photo and use your paid DeepSeek quota, so only use this configuration for a short classroom demo or add access control before wider release.

## Local smoke test

Run `npm start`, then visit `http://localhost:10000/health`. A real image test needs a valid DeepSeek API key and a JPEG:

```bash
curl -i -X POST 'http://localhost:10000/recognize?request=1' \
  -H 'Authorization: Bearer YOUR_DEEPSEEK_KEY' \
  -H 'Content-Type: image/jpeg' \
  --data-binary '@photo.jpg'
```
