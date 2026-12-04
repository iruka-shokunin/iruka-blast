# イルカのブラスト 〜通信工事するイルカ〜 (v1.1.7)
Toon Blast-style tap puzzle (own art/names; dolphin telecom theme). Tap a group of 2+ OR swipe to swap two neighbours.
Files: index.html, style.css, engine.js (pure game logic, Node-testable), levels.js (30 hand levels + deterministic generator -> 500),
art.js (procedural canvas sprites), game.js (UI/render/audio/map/boosters), music.js (BGM player), audio/ (BGM MP3s), sw.js (cache iruka-blast-v9), manifest.webmanifest, icons/, img/.

v1.1.7
- Title screen (web): 「アドレスをコピー」 copies https://iruka-shokunin.github.io/iruka-blast/ and shows 「コピーしました」. The same URL is shown on screen so it can be long-pressed when the clipboard is unavailable. 「ホームページにもどる」 opens https://iruka-shokunin.github.io/ . Service worker cache iruka-blast-v9, assets ?v=1.1.7.

v1.1.6
- BGM replaced with the author's own Suno-made 1940s jazz songs (MP3, audio/): map & title = Harbor Lights Swing; normal levels rotate Saturday Night Sway → Clarinet Under the Streetlight → Trombone After Hours; boss & big boss = Last Call Blues; breather levels rotate Midnight at the Old Lounge → Snowy Station Ballad. Consecutive levels of the same kind get the next song. Loops are pre-cut with a crossfade. Cached by the service worker for offline play.

v1.1.5
- New map / title song: 港あかりの交換台 (B♭ major, 72 bpm, 1940s lounge ballad; soft muted trumpet with a low clarinet counter-line, then piano). Replaces 港の散歩道.

v1.1.4
- BGM made much more mellow (まったり): slow tempos 60–82 bpm, soft two-feel bass, brush swirls only (no ride/kick), rolled piano and vibes, darker tape tone, lower peaks. Tracks: 港の散歩道 (map, 74), 夕凪ケーブル (levels, 82), 夜勤ノクターン (bosses, 70), 休憩所のスロー (breathers, 60).

v1.1.2
- BGM re-voiced as a 1940s jazz lounge (relaxed swing, warm piano, upright bass, brushes, muted trumpet, tenor sax, clarinet and vibes, with tape and vinyl warmth). Tracks: 港の散歩道 (map), ケーブル・スウィング (levels), 夜勤ノワール (bosses), 休憩所のスロー (breathers). Same shared lounge engine as イルカの上海. See music/README.md.
- iPhone (web version only): BGM and sound effects play even with the silent switch on. Uses a "playback" audio session plus a silent looping <audio>. Audio resumes on every tap and when the app returns to the front.
- Updates show up reliably: the service worker revalidates every file (cache: no-cache, cache iruka-blast-v4), assets are versioned (?v=1.1.2), and the page reloads itself once when a new version takes over.

v1.1.1
- Swipe input rewritten: pointer events plus a raw touch-event fallback. A swipe is decided at 0.3 cell during the move, or on release for a fast flick; a smaller wobble counts as a tap. pointercancel and lostpointercapture are handled.
- Android wrapper: no restoreState, clearCache on start, nested scrolling, long-press and scrollbars off, wide viewport. JS hooks appPause/appResume.
- Version shown on the title screen and in the menu. Service worker cache iruka-blast-v3, updateViaCache:none, network-first.
- Map ☰ menu: 設定 (効果音 / BGM + volume / バイブ (web only) / 演出 / アニメ速度), 遊び方, アイテム, 記録, エリア一覧, 現在地へ, タイトルへ, version.
- Original old-jazz BGM (music.js, WebAudio): 港の散歩道 (map), ケーブル・ラグ (levels), 夜勤ストンプ (bosses), 休憩所のブギ (breathers). See music/README.md.
- Clear bonus fires 1–3 drills at once. Tapping anywhere or the スキップ button resolves the rest instantly with the same score.
- Lose screen title: 「工事延期…」.

v1.1
- 500 levels, 10 areas x 50. Kinds: breather (n%10==1,6), boss (n%10==0), big boss (n%50==0). Board shapes with holes.
- Obstacles introduced step by step: box (L3), drum, router (collect at bottom), lamp/信号灯 (L35, colour-matched), mud/泥 (L45),
  cable-tied block/結束バンド (L63), steel crate 3 layers (L83).
- Swipe-swap: costs 1 move, specials fire where they land, otherwise the bigger group blasts; useless swaps bounce back for free.
- Boosters (earned only, no purchases): in-game ハンマー(L8) ショベル(L14) まぜる(L18); pre-level ドリル(L11) 融着キット(L16) 光ボール(L22).
  3 of each on unlock, first boss clear +1, big boss +3, every 30★ chest +2. Saved in localStorage SV.inv.
- Virtualized map (25-level chunks rendered around the viewport) with area bands and 現在地へ button.
tools/: tune500.js (bot-based move tuning, writes TUNE into levels.js), verify500.js (fresh-seed win rates -> verify500.json),
sim.js, check.js, blast_ui.js / blast_v11.js / blast_v111.js / blast_play.js (Playwright tests; SAMPLE=1 for a sampled playthrough).
Android wrapper: /home/box/iruka-blast-android (jp.nonbiri.irukablast). Site copy: /workspace/iruka-blast-site.
Preview publish info (contains claim token, keep private): /home/box/iruka-blast-dist/publish-info.txt
