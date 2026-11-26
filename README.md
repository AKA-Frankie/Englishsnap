# Englisnap DeepSeek service on Render

This service receives an iOS camera JPEG through App Inventor `Web.PostFile`, sends it to DeepSeek `deepseek-flash`, and returns a single vocabulary word. The API key is entered in the app on your device and forwarded over HTTPS. Do not put it in this repository or in `render.yaml`.

1. Create a new private GitHub repository and upload the four files from this folder into the repository root.
2. On Render, create **New > Web Service**, connect that repository, and select the **Free** instance. Render should detect `render.yaml`; otherwise use **Build Command** `npm install` and **Start Command** `npm start`.
3. When deployment succeeds, verify `https://YOUR-SERVICE.onrender.com/health` says `ok`.
4. Import `Englisnap_iPhone13Pro_DeepSeek_iOS.aia` into MIT App Inventor as a new project. In Recognition, enter `https://YOUR-SERVICE.onrender.com/recognize` into the service URL field and enter your DeepSeek API key into the masked field. Tap **Save & identify**.
5. Take a photo of a single object, for example a laptop. The app should suggest `laptop` and enable **Explore this word**. A service that has been idle may take about one minute to wake up on Render's Free plan.

The service does not write photos to disk. Photos are transmitted to your Render service and to DeepSeek for recognition. Avoid publishing the app with your own key saved on a shared device. The app's TinyDB stores the key on that device, so clear the app data before lending or distributing it.

## Local smoke test

Run `npm start`, then visit `http://localhost:10000/health`. A real image test needs a valid DeepSeek API key and a JPEG:

```bash
curl -i -X POST 'http://localhost:10000/recognize?request=1' \
  -H 'Authorization: Bearer YOUR_DEEPSEEK_KEY' \
  -H 'Content-Type: image/jpeg' \
  --data-binary '@photo.jpg'
```
