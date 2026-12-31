# సూర్య ఫార్మ్స్ ప్రకటనల యాప్ (Surya Farms ad app)

Posters, WhatsApp messages and a video studio with Telugu voice-over and background music. Everything runs on the phone; photos and videos are never uploaded anywhere. (Only if you connect your own Google AI or ElevenLabs key, the words you type are sent to that service.)

## Put it online for free (GitHub Pages)

1. Sign in at github.com → **New repository** → name it `surya-farms` → **Public** → **Create repository**.
2. GitHub takes fewer than 100 files at a time in the browser, so the app comes as four zips. Unzip each one. For each, open the repository → **Add file → Upload files**, drag in everything that is *inside* the unzipped folder (keep folders as folders) → **Commit changes**, and wait for it to finish before the next:
   - **Voices and photo AI** (folders `tts`, `ai`, `fonts`) – only the first time you set the app up
   - **3D clips** (folder `cine/clips`)
   - **People** (folders `cine/ppl`, `cine/cut`, and the people clips and pictures)
   - **App** (everything else) – always last
3. **Settings → Pages** → Source: *Deploy from a branch*, Branch: `main`, folder `/ (root)` → **Save**.
4. After a minute or two the app is at `https://<your-github-name>.github.io/surya-farms/`.
5. On the farm phone, open that link in **Chrome** → ⋮ menu → **Add to Home screen**. It now opens like an app.

The app works offline after the first visit and opens instantly (it keeps its own files on the phone). When you upload new files to GitHub, open the app once with internet: a green **కొత్త వెర్షన్ వచ్చింది** bar appears – tap **ఇప్పుడే అప్డేట్**. Always upload the **App** zip last: `sw.js` is in it, and that is what tells the phone a new version is there.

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

- **Film-style posters (🎬 సినిమా లుక్):** 40 ready designs that fill with one tap; 7 looks (cinema gold, nature, frosted glass, paper label, giant letters, magazine cover, neon) on 38 rendered farm backgrounds (10 of them with people); solid gold / silver / copper / leaf / wood / neon Telugu letters; sun rays, petals, rain, bokeh and film colours on the backgrounds or on your own photo; optional 4K file for printing. The old drawn style is still there as "మామూలు".
- **Moving poster (🎞️ కదిలే పోస్టర్):** turns the poster on screen into a 6–15 second video for WhatsApp status: the 3D camera moves behind, words arrive one by one, music and a Telugu voice are added.
- **Cinema Studio (🎥 సినిమా స్టూడియో, on Home and in the poster screen):** 35 real-time 3D sets (farm family, couple talking, feeding the hens, collecting eggs, farmer in the paddy, grandfather and children, village kitchen, cow and buffalo, doorstep delivery, ordering by phone, farm, hens, chicks, egg basket, tray, nest, packing box, rain, village at dusk, paddy, lotus pond, milk, ghee, honey, vegetables, mangoes, millets, wood stove, diyas, Sankranti kites, fireworks, empty product stage, 3D title…). Change the time of day, sun, camera move, zoom, focus, weather, wind, wet ground, lamps and film colour; add hens, baskets, pots, flowers; stand your own cut-out photo inside the scene; put solid Telugu letters in it. Send the result to a poster, save it as a photo, or make a video clip.
  - The effects in it: instancing, PBR materials, normal + alpha + shadow mapping, image-based lighting, rain shadowing, planar reflection, GPU particles, emissive materials, HDR bloom, volumetric light, motion blur, colour grading, plus depth of field and ambient occlusion. The ⚙️ tab switches the heavy ones on and off.
  - ⚙ at the top sets low / medium / high quality for the phone. Saving a photo or clip draws each frame in full, so the result is smooth even if the live view is slow.
- **People in the 3D scenes (👨‍🌾 మనుషులు tab in Cinema Studio):** farmer, mother, grandfather, boy, girl, two customers, delivery boy, Ongole cow and Murrah buffalo. Tap to add up to seven, move, turn, resize, change the saree, shirt or skirt colour, and choose how close the camera is (whole scene, full people, waist, face). They breathe, blink, talk and move their hands. Each person is 0.3–0.9 MB, downloaded the first time only. The same people are stickers in the poster screen and the design board.
- **Design board (🎨 డిజైన్ బోర్డ్, on Home):** a free page like Canva. 17 ready designs: egg-box label, round sticker, visiting card, ten-tray card, shop banner, "sold here" board, price board, pamphlet, recipe card, thank-you card, year calendar, children's certificate, YouTube thumbnail and channel banner, profile picture, status and post; or an empty page in any size.
  - Add words (11 Telugu fonts, curved, outlined, 3D gold), people, nature drawings, photos in shapes, 24 shapes, icons, 8 muggulu, WhatsApp QR, price list, calendar. Move with a finger, pinch to resize and turn, guide lines help to align; layers, lock, undo; one tap changes all colours.
  - Save as photo, clear-background PNG, print PDF in the real size, or an A4 page with many copies and cutting marks. When printing choose "Actual size / 100%".
  - The box label has an empty line for a licence / FSSAI number. Ask the local food safety office whether the farm needs one before selling packed food in shops.
- **AI video maker (✨ on Home and in the video tab):** say or type an idea in Telugu or English (for example "జీవామృతం ఎలా చేయాలి", "మా దగ్గర ఇప్పుడు తేనె కూడా దొరుకుతుంది, కిలో 600 రూపాయలు"), pick the kind (advert, farming tips, awareness, children, moral story, health, festival), the product and the length (30 seconds to 10 minutes). The app writes a Telugu script scene by scene and picks one of 36 animated drawings for each scene (hens, chicks, eggs, cow/buffalo, milk, ghee, vegetables, millets, paddy, rain, soil and earthworms, jeevamrutham drum, bees, village, family, delivery van, WhatsApp chat, big numbers, checklists, quotes…). Send it to the video studio for voice, music, captions and rendering; any scene can be swapped for your own photo or clip.
  - **On the phone (free, offline):** about 150 ready topics written into the app (ads, trailers, our story, daily status, customer questions, recipes, farming tips, awareness, children, moral stories, health, festivals); long videos join related topics into chapters.
  - **Google AI (optional):** paste a free Gemini API key from aistudio.google.com/apikey (stored only on the phone). Then the app can write about any topic you ask. Free keys have daily limits; if the limit is reached the phone writer is used instead.
  - **Real AI video clips:** "AI వీడియో ప్రాంప్ట్స్" copies English prompts for each scene, for paid AI video tools such as Veo in the Gemini app. Put the clip you get into that scene in the studio.
  - **My farm clips (🎬 నా ఫార్మ్ క్లిప్స్):** film short clips once (hens, eggs, nest, packing, the buffalo…) and file each under its scene type. AI videos then use your real clips instead of drawings wherever a scene matches, rotating between clips so the same one doesn't repeat. Any scene in the studio has a "🎬 నా క్లిప్" button. Clips are stored inside the app on that phone (your gallery copies stay as they are).
  - Scenes use 41 ready 3D film clips (folder `cine/clips`, about 1 MB each, downloaded the first time a scene needs one). Choose "🎨 బొమ్మలు" in the video tab to go back to the drawings. 14 of them show the farm people, cow and buffalo. They are computer characters, so for "this is really us" videos film your own clips with the clip bank.
  - **Two people talking (💬 ఇద్దరి మాటలు, 😄 నవ్వుల కథలు):** each scene has its own speaker (woman, man, another woman, another man). Change the speaker beside the ▶ వినండి button of any scene. These are little plays: do not post them as a real customer's words.
  - **⭐ సినిమా క్వాలిటీ** (default) draws the video frame by frame up to about 5 minutes long; longer videos, or browsers that cannot do it, record in real time. Keep the phone on the page and plugged in.
- **Reels & post studio (📅 రీల్స్ & పోస్ట్ స్టూడియో, on Home):** it plans and drafts, you post.
  - **Plan:** 7 or 30 days, one job a day (reels, swipe posts, posters, festivals on their real dates). One tap opens the right maker with the topic already filled in; tick when posted. Today's job also shows on Home.
  - **Swipe posts (carousel):** pick one of the ready topics or type one point per line. Pages with cover, numbered points, recap and one request, in 5 looks; 4:5, square, or a five-page status sequence. Own photo per page. Share all, save all, or turn the pages into a video.
  - **First words (hooks):** 40 ready Telugu opening lines in 15 patterns, with a note on when each one is honest to use; a score for your own line; one tap puts it at the start of the video.
  - **Captions:** short caption with one request and at most 5 hashtags, a preview of the first 125 characters, and a checklist (no links, no medical claims).
  - **Video check** before posting: length, slow scenes, too many words, order card, safe area.
  - **Replies:** paste comments (Telugu, English or Telugu in English letters); it sorts them (complaint, price, delivery, wants to buy, question, praise, spam) and drafts replies.
  - **Profile** checklist, ready bio texts and highlight covers; **results** compares each post with your own usual number.
- **Film sound (🔊 in the video tab):** birds, hens, rain, fire, night, water, bees and fireworks, matched to each scene automatically, and soft whooshes on the cuts. All made by the app, no recordings. Can be changed per scene or switched off.
- **ElevenLabs voices (optional, video tab → గొంతు):** connect your own account for more natural Telugu voices, speaking styles and sounds made from a description.
  - Make an API key at elevenlabs.io (Developers → API Keys) with only Text to Speech, Voices (read), Sound Effects and User (read), and set a monthly credit limit on it. The key stays on the phone. **Never put it in a GitHub file.**
  - ElevenLabs' free plan may not be used for advertising; for the farm's ads use a paid plan or the app's own free voices. Lines already made are kept on the phone and do not cost again.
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
- `posterpro.js` – film-style posters and ready designs; `cineui.js` – Cinema Studio and the moving poster; `filmfx.js` – film cuts, overlays, 3D title cards; `cinelib.js` – list of 3D backgrounds and clips; `scripts.js`, `scripts2.js` – extra Telugu scripts (easy to edit or add to)
- `design.js` (drawing), `design-tpl.js` (ready designs), `design-ui.js` (screen) – the design board
- `cine/` – `cine.js` (3D engine, built on three.js, MIT licence), `vidx.js` (frame-by-frame MP4 maker, uses mp4-muxer, MIT licence), `bg/` (poster backgrounds), `clips/` (3D clips), `ppl/` (3D people), `cut/` (people as clear-background pictures), `th2.webp`, `rd2.webp` (small previews). The people's bodies start from the MakeHuman base mesh and targets (CC0 1.0, makehumancommunity.org); clothes, hair, skin, cow and buffalo were made for this app
- `insta.js` – reels & post studio; `sound.js` – film sounds made in the app; `eleven.js` – optional ElevenLabs connection; `logo-seal.webp` – the round sunrise seal
- `photo.js` – Photo Studio; `nature.js` – nature stickers
- `clips.js` – farm clip bank
- `aivideo.js` – AI video maker (script writer, idea library, Google AI option); `gen.js` – the animated drawings for AI video scenes
- `ai/` – on-phone AI: `ai.js`, background-removal model `u2netp.onnx.wasm` (4.6 MB) and object-removal model `migan512.onnx.wasm` (13 MB). They download only the first time someone uses those tools, then work offline.
- `studio.js` – video studio
- `voice.js` – mic buttons: speak and it types Telugu (needs internet and Chrome)
- `telugu.js` – the "తె" button: English names/words to Telugu (sentences use the free MyMemory translator when online)
- `logo.js` – the farm logo designs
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
- **Music and film sounds:** synthesised inside the app; no recordings are included.
- **Reels & post studio:** the method (hook patterns, reel shape, slide and caption rules, comment sorting, weekly mix) is adapted from *instagram-agent-skill* by Jake Schincariol, MIT licence, github.com/Jakeschincariol/instagram-agent-skill. The Telugu wording, drawings and code are the app's own.
- **3D engine:** three.js (MIT); **MP4 writer:** mp4-muxer (MIT).
- **Background removal:** U²-Net, small "u2netp" model (Apache-2.0, Xuebin Qin et al.), ONNX file from the rembg project (MIT).
- **Object removal:** MI-GAN 512 Places2 (Picsart AI Research, MIT licence), converted from the TorchScript release to ONNX.
