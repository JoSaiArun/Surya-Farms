# సూర్య ఫార్మ్స్ ప్రకటనల యాప్ (Surya Farms ad app)

Posters, WhatsApp messages and a video studio with Telugu voice-over and background music. Everything runs on the phone; photos and videos are never uploaded anywhere.

## Put it online for free (GitHub Pages)

1. Sign in at github.com → **New repository** → name it `surya-farms` → **Public** → **Create repository**.
2. Click **uploading an existing file**, drag in everything from this zip (keep the `tts` folder as a folder) → **Commit changes**.
3. **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, folder `/ (root)` → **Save**.
4. After a minute or two the app is at `https://<your-github-name>.github.io/surya-farms/`.
5. On the farm phone, open that link in **Chrome** → ⋮ menu → **Add to Home screen**. It now opens like an app.

The app works offline after the first visit and opens instantly (it keeps its own files on the phone). When you upload new files to GitHub, open the app once with internet: a green **కొత్త వెర్షన్ వచ్చింది** bar appears – tap **ఇప్పుడే అప్డేట్**. Always upload *all* the files from the update zip together (including `sw.js`), otherwise the phone keeps the old version.

The first time a Telugu voice is used, the phone downloads the voice files once (about 32 MB). After that the voice works without internet.

On this hosted version the green **వాట్సాప్ / షేర్** button sends posters and videos straight to WhatsApp, and the studio can record your own voice with the microphone.

## Customer shop page (optional)

1. In the app open **వివరాలు → మా ఆన్‌లైన్ షాప్ పేజీ**, type the website link from step 4 above, and tap **షాప్ పేజీ తయారు చేయండి**. The phone saves a file called `shop.html`.
2. Upload `shop.html` to the same GitHub repository (Add file → Upload files → Commit).
3. The shop link is `https://<your-github-name>.github.io/surya-farms/shop.html`. Customers choose trays, type their name and town, and one button sends the order to the farm's WhatsApp.
4. Copy that WhatsApp order message, open **ఆర్డర్లు → వాట్సాప్ మెసేజ్ నుండి ఆర్డర్ నింపండి**, paste: the order form fills itself.

Make the file again whenever prices change, and upload it again.

## Big link card in WhatsApp messages

WhatsApp itself adds a big preview card under any link. To send plain messages: in WhatsApp go to **Settings → Privacy → Advanced → Disable link previews** (one time), or tap ✕ on the card before sending. In the app's **సందేశాలు** tab you can also choose **లింక్ వద్దు** (no link at the end).

## What you can do

- **AI video maker (✨ on Home and in the video tab):** say or type an idea in Telugu or English (for example "జీవామృతం ఎలా చేయాలి", "మా దగ్గర ఇప్పుడు తేనె కూడా దొరుకుతుంది, కిలో 600 రూపాయలు"), pick the kind (advert, farming tips, awareness, children, moral story, health, festival), the product and the length (30 seconds to 10 minutes). The app writes a Telugu script scene by scene and picks one of 36 animated drawings for each scene (hens, chicks, eggs, cow/buffalo, milk, ghee, vegetables, millets, paddy, rain, soil and earthworms, jeevamrutham drum, bees, village, family, delivery van, WhatsApp chat, big numbers, checklists, quotes…). Send it to the video studio for voice, music, captions and rendering; any scene can be swapped for your own photo or clip.
  - **On the phone (free, offline):** about 35 ready topics written into the app; long videos join related topics into chapters.
  - **Google AI (optional):** paste a free Gemini API key from aistudio.google.com/apikey (stored only on the phone). Then the app can write about any topic you ask. Free keys have daily limits; if the limit is reached the phone writer is used instead.
  - **Real AI video clips:** "AI వీడియో ప్రాంప్ట్స్" copies English prompts for each scene, for paid AI video tools such as Veo in the Gemini app. Put the clip you get into that scene in the studio.
  - **My farm clips (🎬 నా ఫార్మ్ క్లిప్స్):** film short clips once (hens, eggs, nest, packing, the buffalo…) and file each under its scene type. AI videos then use your real clips instead of drawings wherever a scene matches, rotating between clips so the same one doesn't repeat. Any scene in the studio has a "🎬 నా క్లిప్" button. Clips are stored inside the app on that phone (your gallery copies stay as they are).
  - Videos render in real time: a 10-minute video takes about 10 minutes to record. Keep the phone on the page and plugged in.
- **Posters (like Canva):** tap any words on the poster to move, resize (pinch, or drag the yellow corner), rotate, recolour or change the font (11 Telugu fonts); stickers and your own text; undo / redo; photo collage.
- **Videos (like CapCut / InShot):** live preview with a timeline under it – tap or drag to see any moment, ▶ plays from there; long-press a scene in the timeline and drag to reorder; split a video clip (✂), duplicate a scene (⧉), slow motion / 2x speed, a colour look per scene, animated words (pop, slide, typing, fade) in any of the fonts, Telugu voice-over and background music made on the phone.
- **Photo Studio (on-phone AI):** auto-enhance and filters; brush over something and the AI removes it (fills in the background); the AI separates the hen / eggs / person from the background, then put a new background (farm, garden, banana leaves, blur, colour, another photo) or save it as your own sticker; add nature drawings and words; crop and rotate. Works from posters, Home and video scenes.
- **Adding photos to posters:** each photo asks how to use it – as the background, in a frame you can move (round, leaf wreath, flower wreath, polaroid, square, no border), in a collage, or edit first. Photos and own stickers stay on the phone for next time.
- **20 nature stickers** drawn by the app (marigold, mango leaves, hibiscus, paddy, banana leaf, coconut tree, sun, butterfly, sparrow, chick, hen, eggs, nest, basket, grass, cloud, milk pot, truck, rangoli, diya).
- Orders book, bills with UPI QR, customer shop page, WhatsApp messages, festival reminders, daily to-do list.

## Files

- `index.html` – the app (home, posters, photo collage, messages, ideas, details)
- `sw.js`, `manifest.json`, `icon-192.png`, `icon-512.png` – offline support and the home-screen icon
- `fonts.css`, `fonts/` – the Telugu fonts, kept with the app so posters look right without internet (SIL Open Font License, see `fonts/LICENSES.txt`)
- `qrcode.js` – QR code maker (MIT licence, Kazuhiko Arase)
- `photo.js` – Photo Studio; `nature.js` – nature stickers
- `clips.js` – farm clip bank
- `aivideo.js` – AI video maker (script writer, idea library, Google AI option); `gen.js` – the animated drawings for AI video scenes
- `ai/` – on-phone AI: `ai.js`, background-removal model `u2netp.onnx.wasm` (4.6 MB) and object-removal model `migan512.onnx.wasm` (13 MB). They download only the first time someone uses those tools, then work offline.
- `studio.js` – video studio
- `voice.js` – mic buttons: speak and it types Telugu (needs internet and Chrome)
- `telugu.js` – the "తె" button: English names/words to Telugu (sentences use the free MyMemory translator when online)
- `logo.js` – the four farm logo designs
- `orders.js` – orders book, paste-from-WhatsApp, egg log, reminders, bill picture with UPI QR, backup
- `home.js` – home screen: today's jobs, streak and badges
- `shop.js` – makes the customer shop page (`shop.html`)
- `music.js` – background music, generated in the app
- `tts/` – Telugu voice engine and voice model (it runs in the background so the screen never freezes) (the two `.wasm`-named data files are the voice model and the pronunciation data, named that way so every host serves them as plain binary files)

## Credits and licences

- **Telugu voice:** Piper voice `te_IN-google-medium` (INT8 build from github.com/animeshahilya/sherpa-onnx-respin-syspin, release int8-v7), trained on Google's crowdsourced Telugu speech data (OpenSLR 66). Licence: **CC BY-SA 4.0**. Piper (github.com/rhasspy/piper): MIT.
- **Pronunciation:** piper-phonemize with eSpeak NG, **GPL-3.0** (WebAssembly build from npm `@diffusionstudio/piper-wasm` 1.0.0, data trimmed to Telugu and English). Source code: github.com/rhasspy/piper-phonemize and github.com/espeak-ng/espeak-ng.
- **ONNX Runtime Web** 1.20.1: MIT.
- **QR codes:** qrcode-generator 1.4.4 (MIT, Kazuhiko Arase), included as `qrcode.js`.
- **Fonts:** Noto Sans Telugu, Noto Serif Telugu, Ramabhadra, Baloo Tammudu 2, Hind Guntur, Lakki Reddy, Timmana, Ponnala, Sree Krushnadevaraya, Gidugu and Mandali – all SIL Open Font License 1.1, files from Fontsource (Google Fonts). Copyright lines and the licence text are in `fonts/LICENSES.txt`.
- **Music:** synthesised inside the app; no recorded music is included.
- **Background removal:** U²-Net, small "u2netp" model (Apache-2.0, Xuebin Qin et al.), ONNX file from the rembg project (MIT).
- **Object removal:** MI-GAN 512 Places2 (Picsart AI Research, MIT licence), converted from the TorchScript release to ONNX.
