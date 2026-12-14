/* lang/en.js — full English dictionary: UI, NPCs, quests, scenes, dialogue, endings */
(function () {
  const L = G.ln, C = G.ch;
  G.lang.en = {
    ui: { title: 'Lantern Camp', narrator: 'Narrator', passedOut: 'You fell asleep on your feet… Morning has come.', dayWord: 'Day', exitStub: 'This is a web game: just close the browser tab.' },
    game: { title: 'Lantern Camp', tag: 'Seven days. One lake. One secret.' },
    menu: { new: 'New Game', continue: 'Continue', load: 'Load', custom: 'Customize', settings: 'Settings', about: 'About', exit: 'Exit' },
    pause: { title: 'Paused', resume: 'Resume', save: 'Save', load: 'Load', settings: 'Settings', char: 'Character', journal: 'Quest Journal', map: 'Map', menu: 'Main Menu', exit: 'Quit Game' },
    hud: { day: 'Day {day}', noquest: 'Explore the camp and talk to the kids', pause: 'Pause (Esc)', save: 'Save', settings: 'Settings', map: 'Map (M)', journal: 'Journal (J)', mute: 'Sound on/off (N)', lang: 'Language', rel: 'Relationships (Tab)' },
    note: { new: 'New Quest', stage: 'Objective Updated', done: 'Quest Complete', fail: 'Quest Failed' },
    save: { auto: 'Autosave', slot: 'Slot', empty: 'Empty', do: 'Save', loadBtn: 'Load', titleSave: 'Save Game', titleLoad: 'Load Game', ok: 'Game saved', err: 'Could not save/load', loaded: 'Game loaded' },
    set: {
      title: 'Settings', tab: { audio: 'Audio', game: 'Game', ui: 'Interface', lang: 'Language' },
      mute: 'Mute all sound', musicOn: 'Music', musicVol: 'Music volume', sfxOn: 'Sound effects', sfxVol: 'Effects volume', voiceOn: 'Voice-over', voiceVol: 'Voice volume', voiceRate: 'Speech speed',
      voiceName: 'Voice', auto: 'Automatic', voiceOnlyStory: 'Story lines only', voiceChoices: 'Voice player choices', vtest: 'Test voice', vsample: 'Hello! Welcome to Lantern Camp.',
      textSpeed: 'Text speed', ts0: 'Slow', ts1: 'Normal', ts2: 'Fast', ts3: 'Instant', hints: 'Show hints', autosave: 'Autosave', difficulty: 'Difficulty (relationship speed)', diff: { easy: 'Easy', normal: 'Normal', hard: 'Hard' },
      uiScale: 'Interface scale', dlgFont: 'Dialogue font size', dlgOpacity: 'Dialogue window opacity', dlgPos: 'Dialogue position', pos: { bottom: 'Bottom', top: 'Top' },
      hudGroup: 'HUD elements', showMinimap: 'Minimap', hudTime: 'Day and time', hudAvatar: 'Avatar', hudQuest: 'Current objective', hudButtons: 'HUD buttons',
      theme: 'Interface theme', th: { dark: 'Dark', light: 'Light', camp: 'Campfire' }, contrast: 'Contrast', ct: { normal: 'Normal', high: 'High' },
      lowVision: 'Low-vision mode (large text)', reduceAnim: 'Reduce animations (disables particles and parallax)', showFps: 'Show FPS', fullscreen: 'Fullscreen', reset: 'Reset interface', language: 'Language', langHint: 'The language applies to the whole interface, dialogue and voice-over at once.'
    },
    voice: { noRu: 'No Russian voice found on this system — using English.', unsupported: 'Voice-over is not supported by this browser.', 0: 'Low', 1: 'Medium', 2: 'High' },
    pron: { he: 'he/him', she: 'she/her', they: 'they/them' },
    cust: { title: 'Your Character', name: 'Name', pron: 'Pronouns', voice: 'Voice', body: 'Build', skin: 'Skin tone', hair: 'Hairstyle', hairC: 'Hair color', eyes: 'Eyes', eyeC: 'Eye color', top: 'Top', topC: 'Top color', bottom: 'Bottom', botC: 'Bottom color', acc: 'Accessories', random: 'Random', done: 'Done' },
    body: ['Slim', 'Average', 'Sturdy'], hair: ['Short', 'Bob', 'Ponytail', 'Bun', 'Curly', 'Spiky'], eyes: ['Round', 'Almond', 'Large', 'Calm'],
    top: ['T-shirt', 'Hoodie', 'Shirt', 'Jacket', 'Tank top'], bottom: ['Jeans', 'Shorts', 'Skirt', 'Trousers'], acc: { cap: 'Cap', glasses: 'Glasses', phones: 'Headphones' },
    emo: { neutral: 'calmly', happy: 'happily', sad: 'sadly', angry: 'angrily', surprised: 'surprised', shy: 'shyly' },
    loc: { plaza: 'Campfire Plaza', tents: 'Tent Village', canteen: 'Canteen', pier: 'Lake and Pier', trail: 'Forest Trail', lodge: 'Old Lodge', tower: 'Radio Tower', dock: 'Abandoned Dock' },
    obj: { fire: 'Campfire', bed: 'Your bunk', board: 'Notice board', tower: 'Radio tower', lodge_door: 'Lodge door', pier_end: 'End of the pier', canteen_door: 'Canteen' },
    items: { reel: 'Tape reel', rusty_key: 'Rusty key', logbook: 'Shift logbook', lantern: 'Old lantern', photo: 'Photograph', diary_page: 'Diary page', lost_cap: 'Lost cap', sketchbook: 'Sketchbook', letter: 'Letter', recipe: 'Recipe card', shard: 'Glass shard', note: 'Note', stone: 'Marked stone' },
    itemd: { reel: 'Magnetic tape from the tower control room.', rusty_key: 'A heavy key covered in rust.', logbook: 'Counselors’ notes on the “Lantern Night”.', lantern: 'The lantern from the dock. The glass still feels warm.', photo: 'Two kids on a pier. On the back: “V. and V.”.', diary_page: 'Lines written at night. “3:14 — calling again”.', lost_cap: 'A wet cap with an embroidered “A”.', sketchbook: 'The same girl’s silhouette on every page.', letter: 'A letter signed “Pasha”.', recipe: 'Cocoa made grandmother’s way.', shard: 'A fragment of old lantern glass.', note: 'A scrap of paper with coordinates.', stone: 'A stone scratched with a ray of light.' },
    hint: { need: 'You need: {item}' },
    jr: { title: 'Quest Journal', active: 'Active', done: 'Completed', failed: 'Failed', type: { main: 'Story', personal: 'Personal', side: 'Puzzle' }, deadline: 'Deadline: end of day {day}', empty: 'Nothing here yet.' },
    map: { title: 'Camp Map', you: 'You', npc: 'Kids', quest: 'Quest targets' },
    ch: { title: 'Relationships & Items', rel: 'Relationships', inv: 'Inventory', locked: 'Secret still hidden (needs ♥ 50)', arc: 'Personal story', noitems: 'Inventory is empty.' },
    about: { text: 'Lantern Camp is a story about seven days by a lake, a secret that has waited fifteen years to be heard, and the people who decide what to do about it. All graphics are drawn with code and all music is synthesized on the fly.', controls: 'Controls', keys: ['WASD / arrows — move', 'E / Space — interact, continue', 'Esc — pause', 'M — map', 'J — quest journal', 'Tab — relationships', 'N — sound on/off', '1–4 — choose answer'], endings: 'Endings found' },
    end: {
      label: 'Ending', good: { t: 'Light on the Water', d: 'Vera passed on in peace, and for the first time in fifteen years Victor slept without nightmares. The kids went home, but every summer someone lights a lantern on the pier — just because, for those who are remembered.' },
      neutral: { t: 'Quiet Shore', d: 'The fog thinned, but not completely. You leave feeling you did almost everything. Almost. The lake keeps its silence, and a distant light flickers in the bus window for a long time.' },
      bad: { t: 'The Dark Beacon', d: 'The beacon never lit. On the seventh night fog rose over the lake and no one heard the call. The camp emptied, and nobody ever saw the lantern on the old dock again.' },
      secret: { t: 'Night of a Thousand Lanterns', d: 'Six friends and one ghost lit a thousand lights together. Vera stayed as the lake’s guardian, Victor was no longer alone, and Lantern Camp became a place where no one gets lost.' }
    },
    npc: {
      viktor: { n: 'Victor', role: 'Counselor', trait: 'Calm and warm, but dodges direct questions. Speaks in measured sentences and loves camp sayings.', secret: 'Fifteen years ago he lost his friend Vera on Lantern Night and came back so the beacon would burn every night.' },
      lena: { n: 'Lena', role: 'Radio hobbyist', trait: 'Well-read and sharp-tongued, with glasses and a notebook. Speaks precisely and ironically.', secret: 'Every night at 3:14 she hears a voice on the radio that knows her name.' },
      artem: { n: 'Artem', role: 'Joker', trait: 'Loud, quick and always hungry. Talks in jokes and slang.', secret: 'He is afraid of water since last summer and hides that things at home are hard.' },
      sonya: { n: 'Sonya', role: 'Artist', trait: 'Dreamy and quiet, speaks in images. Sleepwalks.', secret: 'She dreams of the same girl every night and draws her without knowing who she is.' },
      kirill: { n: 'Kirill', role: 'Tracker', trait: 'Older, gloomy and terse. Knows every forest trail.', secret: 'His older brother Pasha was at this camp fifteen years ago and wrote him a letter.' },
      dasha: { n: 'Dasha', role: 'Cook’s helper', trait: 'The youngest, bright and curious. Talks fast and with delight.', secret: 'At night a wet girl comes to the serving window and asks for cocoa.' },
      vera: { n: 'Vera' }
    },
    q: {
      m1: { t: 'Welcome to Camp', d: 'Meet the counselor and learn the local legends.', s: ['Talk to Victor at the plaza', 'Visit the canteen', 'Talk to Dasha'] },
      m2: { t: 'A Voice on the Air', d: 'Lena hears a strange signal at night. The answer is hidden in the tower control room.', s: ['Talk to Lena', 'Reach the radio tower', 'Find the tape reel', 'Return to Lena'] },
      m3: { t: 'A Door Without an Owner', d: 'The old lodge has been locked for fifteen years. What is inside?', s: ['Talk to Kirill', 'Find the rusty key on the forest trail', 'Open the lodge door'] },
      m4: { t: 'The Abandoned Dock', d: 'Footprints lead to the dock you were told to forget.', s: ['Reach the abandoned dock', 'Find the old lantern', 'Talk to Victor'] },
      m5: { t: 'Lantern Night', d: 'Repeat the ritual from the logbook: the beacon on the tower and light on the pier.', s: ['At night, switch on the tower beacon (reel)', 'At night, light the lantern at the end of the pier'] },
      p_viktor: { t: 'Photo from the Past', d: 'Victor keeps what he never talks about. Find an old photograph.', s: ['Find the photograph near the campfire', 'Show the photo to Victor'] },
      p_lena: { t: 'The Diary Page', d: 'Lena lost the page with her signal notes.', s: ['Find the page near the canteen', 'Return the page to Lena'] },
      p_artem: { t: 'Cap by the Water', d: 'Artem’s favorite cap was blown toward the lake.', s: ['Find the cap near the pier', 'Walk to the pier', 'Return the cap to Artem'] },
      p_sonya: { t: 'Sonya’s Sketchbook', d: 'Sonya lost her sketchbook on a night walk.', s: ['Find the sketchbook in the forest', 'Return the sketchbook to Sonya'] },
      p_kirill: { t: 'Pasha’s Letter', d: 'Kirill lost his brother’s letter somewhere near the tents.', s: ['Find the letter among the tents', 'Walk along the forest trail', 'Hand the letter to Kirill'] },
      p_dasha: { t: 'Grandmother’s Recipe', d: 'Dasha lost the card with the cocoa recipe.', s: ['Find the card near the canteen', 'Walk to the old lodge', 'Give the recipe to Dasha'] },
      s1: { t: 'Lantern Shards', d: 'Pieces of old glass are scattered around the plaza.', s: ['Collect the glass shards'] },
      s2: { t: 'Notes with Coordinates', d: 'Someone left notes by the trails and the shore.', s: ['Find the notes'] },
      s3: { t: 'Marked Stones', d: 'A ray symbol is scratched onto the stones.', s: ['Find the ray stones'] }
    },
    scenes: {
      intro: [
        L('n', 'neutral', 'The bus drives off, leaving dust and silence. Before you lies Lantern Camp on the shore of Still Lake. Seven days without phones: just a campfire, a forest and water.'),
        L('p', 'happy', 'Well, {player}, seven days. We can do this!'),
        L('n', 'neutral', 'By the plaza fire a counselor waves at you. Walk up and press E. Journal — J, map — M, pause — Esc.')
      ],
      meet_viktor: [L('viktor', 'happy', 'Hi, {player}! I’m Victor, your counselor. If you need anything, I’ll be by the fire.'), L('viktor', 'neutral', 'The camp is small, but it has a long memory.')],
      meet_lena: [L('lena', 'neutral', 'Oh, the new kid. I’m Lena. I listen to the radio, read, and dislike extra words.'), L('lena', 'happy', 'But you may ask me questions. Just this once.')],
      meet_artem: [L('artem', 'happy', 'Yo! Artem! Best joker and chief cookie consumer.'), L('artem', 'happy', 'So, do you have a sense of humor?')],
      meet_sonya: [L('sonya', 'shy', 'Oh… hi. I’m Sonya. The sunsets here are so beautiful in the evening…'), L('sonya', 'neutral', 'Sorry, I drift off sometimes.')],
      meet_kirill: [L('kirill', 'neutral', 'Kirill.'), L('kirill', 'neutral', 'Don’t get lost in the woods. That’s all.')],
      meet_dasha: [L('dasha', 'happy', 'Yay, a newbie! I’m Dasha! Want a bun? Of course you do!'), L('dasha', 'happy', 'I help in the kitchen and I know all the camp secrets!')],

      m1_viktor: [
        L('viktor', 'happy', 'There you are, {player}! Welcome to Lantern Camp. I’m Victor, the counselor. Simple rules: be on time for the fire, don’t hide cookies in the tents.'),
        L('viktor', 'neutral', 'And one more thing: stay away from the old dock in the south. Never go there. Especially at night.'),
        C({ t: 'What’s wrong with the dock?', r: 1, f: 'asked_dock', e: 'surprised', say: [L('viktor', 'sad', 'Just rotten planks. Nothing interesting.'), L('n', 'neutral', 'He answered too fast and looked away.')] },
          { t: 'Got it. Rules are rules.', r: 2, say: [L('viktor', 'happy', 'Good answer. We’ll get along.')] },
          { t: 'Forbidden things are the most interesting.', r: -1, f: 'rebel', e: 'angry', say: [L('viktor', 'angry', 'I’m serious, {player}. This is no joke.')] }),
        L('viktor', 'neutral', 'Stop by the canteen. Dasha feeds newcomers, and she’ll tell you all the local tales.')
      ],
      m1_dasha: [
        L('dasha', 'happy', 'Newbie! Have a bun. I’m Dasha, I’m fourteen and I know everything about the camp!'),
        L('dasha', 'neutral', 'They say that on the seventh night of summer a lantern is lit on the lake for those who never made it home.'),
        L('dasha', 'shy', 'And at night a girl in a wet dress comes to the serving window and asks for cocoa. Grandma says I’m making it up. I’m not!'),
        C({ t: 'I believe you.', r: 3, f: 'dasha_trusted', say: [L('dasha', 'happy', 'Really?! Then I’ll tell you more. Later!')] },
          { t: 'That sounds creepy…', r: 1, say: [L('dasha', 'sad', 'That’s what I thought. But she’s not scary. Just sad.')] },
          { t: 'Tell me about the lantern.', r: 2, f: 'dasha_legend', e: 'surprised', say: [L('dasha', 'neutral', 'It was lit on the dock, and a beacon song was played from the tower. That’s all I know.')] })
      ],
      m2_lena: [
        L('lena', 'neutral', 'Did you ask Victor about the dock? He dodges the subject. I listen to the radio from the tower, and every night at 3:14 someone repeats: “Light the lantern.”'),
        L('lena', 'shy', 'There should be a tape reel in the control room. I won’t go there alone. Will you bring it?'),
        C({ t: 'Of course, I’ll bring it.', r: 3, e: 'happy', say: [L('lena', 'happy', 'Thanks. Be careful, those stairs creak.')] },
          { t: 'Sounds like a trap…', r: 0, say: [L('lena', 'neutral', 'Maybe. But I need to know.')] },
          { t: 'Only if you tell me everything.', r: 1, f: 'lena_deal', say: [L('lena', 'neutral', 'Fair enough. Deal.')] })
      ],
      m2_tower: [L('n', 'neutral', 'The tower creaks in the wind. The red light at the top blinks, though there has been no power here for years.'), L('n', 'neutral', 'The reel should be somewhere near the base.')],
      m2_return: [
        L('lena', 'surprised', 'That’s it! Let’s listen.'),
        L('n', 'neutral', 'The recorder crackles, then a child’s voice rings out: “One, two… Lantern, lantern, shine on the water! Victor, wait for me!”'),
        L('lena', 'sad', 'She said the name Victor. So the counselor knows more than he says.'),
        L('lena', 'neutral', 'We need to find out what happened. Maybe the lodge will help…')
      ],
      m3_kirill: [
        L('kirill', 'neutral', 'The lodge. Locked for fifteen years. Someone lost the key on the trail.'),
        L('kirill', 'neutral', 'Find it and open it. Without me. I don’t like that place.'),
        C({ t: 'Why don’t you like it?', r: 1, e: 'surprised', say: [L('kirill', 'sad', 'My brother never talked about it. He just frowned.')] },
          { t: 'I’ll manage on my own.', r: 2, say: [L('kirill', 'happy', 'Hm. Good.')] })
      ],
      m3_lodge: [
        L('n', 'neutral', 'The lock gives way with a creak. Inside it smells of dust and old wood. A shift logbook lies on the table.'),
        L('n', 'neutral', '“Lantern Night: on the seventh night of summer light the lantern on the dock and switch on the tower beacon. The light leads home those the water took.”'),
        L('n', 'sad', 'The last entry: “V. did not return. The beacon went out.” The pages after are empty.')
      ],
      m4_dock: [L('n', 'neutral', 'The abandoned dock. The planks are covered in frost despite the heat. Wet bare footprints lead straight into the water.'), L('n', 'neutral', 'An old lantern is visible among the planks.')],
      m4_viktor: [
        L('p', 'neutral', 'Victor. I found the shift logbook. And the lantern from the dock.'),
        L('viktor', 'sad', 'So… it’s time. Her name was Vera. I was twelve. I talked her into swimming to the dock on Lantern Night.'),
        L('viktor', 'sad', 'The beacon went out, fog rose. I grabbed the lantern and ran. I was scared. I came back as a counselor so the beacon would burn every night.'),
        C({ t: 'You were a child. It’s not your fault.', r: 8, e: 'sad', f: 'viktor_forgiven', say: [L('viktor', 'sad', 'Thank you, {player}. I’ve wanted to hear that from someone for so long.')] },
          { t: 'You should have told the truth sooner.', r: -2, say: [L('viktor', 'sad', 'I know. Every single day I know.')] },
          { t: 'What can we do?', r: 4, e: 'surprised', say: [L('viktor', 'neutral', 'Repeat Lantern Night. Beacon and lantern. But the two of us can’t do it alone.')] }),
        L('viktor', 'neutral', 'Come back at night when you’re ready: the tower first, then the pier.')
      ],
      m5_tower: [L('n', 'neutral', 'You load the reel into the old recorder. A hum, a crackle, and suddenly a white beam of the beacon flares over the lake.'), L('n', 'neutral', 'The fog parts. All that’s left is to light the lantern on the pier.')],
      m5_pier: [
        L('n', 'neutral', 'You set the lantern on the edge of the pier. The flame ignites by itself, and the silhouette of a girl appears on the water.'),
        L('vera', 'neutral', 'I walked toward the light for so long. It was so far away…'),
        L('vera', 'happy', 'Tell Victor: I was never angry. Never.'),
        L('n', 'neutral', 'The lantern goes out. Thousands of tiny glimmers remain on the water.')
      ],
      m5_after: [L('n', 'neutral', 'The fog over the lake has thinned. Something has ended, and something else will end with this week. On the last evening everyone will gather on the pier.')],

      p_viktor: [
        L('viktor', 'neutral', 'This is… our photograph. Vera and me on the pier, summer fifteen years ago.'),
        L('viktor', 'sad', 'I carried it in my pocket for years. Thank you for bringing it.'),
        L('viktor', 'happy', 'You know, next to you I begin to believe the past can be let go.')
      ],
      p_lena: [
        L('lena', 'happy', 'My page! It has that very signal written down: 3:14, the same phrase.'),
        L('lena', 'shy', 'I thought I was losing my mind. But you believed me. Thank you.'),
        L('lena', 'neutral', 'Now I know I’m not the only one who hears it.')
      ],
      p_artem: [
        L('artem', 'surprised', 'My cap! Where did you…'),
        L('artem', 'sad', 'Listen, just don’t laugh. I’m afraid of water. Last year I almost drowned.'),
        L('artem', 'happy', 'But next to you even the lake seems less scary. Kidding. Well, almost.')
      ],
      p_sonya: [
        L('sonya', 'shy', 'My sketchbook… Look, the same girl is on every page.'),
        L('sonya', 'sad', 'She comes to me every night. Wet hair, sad eyes, asking me not to forget.'),
        L('sonya', 'happy', 'Thank you for not laughing at my dreams.')
      ],
      p_kirill: [
        L('kirill', 'surprised', 'A letter. From my brother.'),
        L('kirill', 'neutral', 'He wrote: “Don’t go to the old dock at night. We couldn’t protect one girl.”'),
        L('kirill', 'happy', 'Thanks, {player}. You’re the first I’ve shown this to.')
      ],
      p_dasha: [
        L('dasha', 'happy', 'My recipe! Cocoa made grandma’s way, perfect for that girl.'),
        L('dasha', 'shy', 'Now I know what she wants: warmth. Just warmth.'),
        L('dasha', 'happy', 'Let me treat you first!')
      ],

      arc_viktor_1: [L('viktor', 'neutral', 'You know, I check the tower beacon every night. A habit. Or guilt.'), L('viktor', 'sad', 'Don’t ask yet, okay?')],
      arc_viktor_2: [L('viktor', 'sad', 'Sometimes I feel like the lake calls me by name.'), L('viktor', 'neutral', 'But when you’re near, it stays quiet.')],
      arc_viktor_3: [L('viktor', 'happy', 'If this ends well, I can finally leave this place. Or stay, but without fear.')],
      arc_lena_1: [L('lena', 'neutral', 'I keep a signal log. Twelve entries, the same phrase every time.'), L('lena', 'shy', 'You don’t think I’m weird, do you?')],
      arc_lena_2: [L('lena', 'shy', 'The voice on the radio knows my name. At first I was scared. Now I just wait for it.')],
      arc_lena_3: [L('lena', 'happy', 'You know, those nights were worth coming to camp for. You too.')],
      arc_artem_1: [L('artem', 'happy', 'Know the joke about the drowning man? No? Neither do I.'), L('artem', 'sad', 'I joke when I’m scared.')],
      arc_artem_2: [L('artem', 'sad', 'My parents are getting divorced. I ran away here. Don’t tell anyone.')],
      arc_artem_3: [L('artem', 'happy', 'I think for the first time in a year I’m not afraid. That’s your fault!')],
      arc_sonya_1: [L('sonya', 'neutral', 'A sunset over the lake is like an open wound. Beautiful and painful.')],
      arc_sonya_2: [L('sonya', 'shy', 'They told me I sleepwalk. Toward the dock. I’m afraid one day I’ll reach it.')],
      arc_sonya_3: [L('sonya', 'happy', 'When you’re near, my dreams get brighter. Thank you.')],
      arc_kirill_1: [L('kirill', 'neutral', 'Saw tracks by the water. Bare, small. Fresh.')],
      arc_kirill_2: [L('kirill', 'sad', 'My brother never said what happened. He just stopped coming to the lake.')],
      arc_kirill_3: [L('kirill', 'happy', 'If anything happens, I’m with you. At night too.')],
      arc_dasha_1: [L('dasha', 'happy', 'Grandma bakes star-shaped cookies. Want one? Of course you do!')],
      arc_dasha_2: [L('dasha', 'shy', 'Last night I left a cup of cocoa on the window. In the morning it was empty. And wet.')],
      arc_dasha_3: [L('dasha', 'happy', 'You know, if she wants to stay, she can live in our kitchen!')],

      s1_done: [L('n', 'neutral', 'The shards fit together into a piece of old lantern glass. Engraved on it: “Light leads home.”')],
      s2_done: [L('n', 'neutral', 'The notes combine into one phrase: “Don’t wait for those who won’t come. Light the lantern and call.”')],
      s3_done: [L('n', 'neutral', 'The stones form a path of rays from the plaza to the dock. Someone long ago left the way.')],
      hint_night: [L('n', 'neutral', 'The ritual must be performed at night. Come back after eight in the evening.')],
      hint_bed: [L('n', 'neutral', 'It’s not time to sleep yet. Lie down after eight in the evening.')],
      board: [L('n', 'neutral', 'On the notice board: “Day {day}, {time}. Lantern Night is still to come. Campfire every evening. Old dock — keep away.”')],
      fire_sit: ['You sit by the fire. Sparks fly up to the stars. An hour passes.', 'The fire crackles and you feel at peace. An hour passes.', 'Warm light slides across the faces. An hour passes.'],
      look_tower: [L('n', 'neutral', 'The radio tower. The red light blinks like a heartbeat. Something is hidden here.')],
      look_lodge_door: [L('n', 'neutral', 'The lodge door is locked. The lock has long been covered with rust.')],
      look_pier_end: [L('n', 'neutral', 'The end of the pier. The water is quiet and dark. It seems to be listening.')],
      look_canteen_door: [L('n', 'neutral', 'The canteen smells of buns and cocoa.')],

      end_good: [
        L('n', 'neutral', 'The last evening. Everyone has gathered on the pier. The lantern burns steadily and the beacon cuts through the fog.'),
        L('viktor', 'happy', 'Thank you all. Especially you, {player}.'),
        L('vera', 'happy', 'Now I can go.'),
        L('n', 'neutral', 'The light on the water flares brighter and dissolves into the dawn sky.')
      ],
      end_neutral: [
        L('n', 'neutral', 'The last evening. The kids by the water, the lantern burning dimly.'),
        L('viktor', 'neutral', 'I think we did all we could. I don’t know if it’s enough.'),
        L('n', 'neutral', 'The fog thins a little, but the light on the water never comes closer.')
      ],
      end_bad: [
        L('n', 'sad', 'The last evening. The beacon is silent, the lantern is dark. Fog rises over the lake.'),
        L('viktor', 'sad', 'We were too late. Again.'),
        L('n', 'sad', 'Far away a child’s voice says: “Wait for me…” Then only silence.')
      ],
      end_secret: [
        L('n', 'neutral', 'The last evening. All six hold lanterns in their hands. The beacon shines, the fog parts.'),
        L('vera', 'happy', 'You’re all here. I waited so long.'),
        L('viktor', 'happy', 'I’m sorry it took so long. Now we’re together.'),
        L('n', 'neutral', 'A thousand lights ignite over the lake. Vera smiles, and the water turns bright as the sky.')
      ]
    },
    talk: {
      dailyTag: 'Special line of the day', bye: 'See you!', back: 'Let’s talk about something else',
      topics: { camp: 'Camp', lake: 'The lake', mystery: 'Mysteries', dreams: 'Dreams', food: 'Food', music: 'Music', weather: 'Weather', fears: 'Fears' },
      ask: { camp: 'How do you like the camp?', lake: 'What do you think about the lake?', mystery: 'Doesn’t it seem strange here?', dreams: 'What do you dream about?', food: 'What do you think of the food?', music: 'What music do you like?', weather: 'How’s the weather at {time}?', fears: 'What are you afraid of?' },
      ans: {
        camp: ['It’s cozy here, I like it.', 'Better than school, that’s for sure!', 'Honestly? I haven’t decided yet.', 'What’s the most interesting thing here?', 'I’d turn this whole place upside down!', 'I’m… still getting used to it.'],
        lake: ['It’s so beautiful and calm.', 'I hope there are no monsters. Or are there?', 'It seems strange to me.', 'What do you think is at the bottom?', 'I want to swim across it!', 'I’m a little scared near it.'],
        mystery: ['Maybe mysteries make the camp special.', 'Are you saying it’s all a joke?', 'I’m sure something is being hidden.', 'Tell me what you know!', 'I’ll get to the truth.', 'Better not touch what you don’t understand.'],
        dreams: ['I want everyone to be happy.', 'I want to live in a treehouse!', 'I don’t even know yet.', 'What do you dream about?', 'To become someone who is remembered.', 'Just peace and quiet.'],
        food: ['Everything is so tasty, thanks to the cooks!', 'The porridge is a challenge!', 'It’s been better.', 'What do they cook from secret recipes?', 'I could eat three portions!', 'I’m too shy to ask for seconds.'],
        music: ['Music brings people together.', 'I only sing in the shower. And badly.', 'I like sad melodies.', 'What songs do they sing by the fire?', 'Loud, with drums!', 'Quiet and gentle songs.'],
        weather: ['Warm and nice.', 'If it rains, we’ll get wet and laugh.', 'Something’s coming by evening, I feel it.', 'Can you predict the weather?', 'I love thunderstorms!', 'I don’t like fog.'],
        fears: ['Nothing, as long as friends are near.', 'Only cockroaches and tests!', 'Darkness and loneliness.', 'What scares you the most?', 'I’m not afraid of anyone.', 'A lot, honestly.']
      },
      greet: {
        viktor: ['Ah, {player}. Need something?', 'Good to see you, {player}. Sit by the fire.', '{player}, my friend! For you I always have time.'],
        lena: ['Yes? I’m listening.', 'Oh, hi. I was just about to talk to you.', '{player}! Perfect timing.'],
        artem: ['Well hi, what’s up?', 'Yo, {player}! How’s life?', 'My favorite partner! Sit down!'],
        sonya: ['Oh… hi.', 'Hi, {player}. Look at the sky today…', 'I’m so happy to see you, {player}.'],
        kirill: ['What?', 'Ah, you. Well, talk.', 'Hi, {player}. Sit.'],
        dasha: ['Oh, the newbie!', 'Hi-hi, {player}!', 'Yay, {player}! I was waiting for you!']
      },
      byeNpc: { viktor: 'Take care.', lena: 'See you.', artem: 'Later!', sonya: 'Until we meet…', kirill: 'Bye.', dasha: 'Come again!' },
      daily: {
        viktor: ['Today is the first day. I’m glad you’re with us.', 'Yesterday I watched the lake for a long time. It was smooth as a mirror.', 'They say every camp has its spirit. Ours seems to be waiting.', 'At {time} the plaza was silent today. An uneasy silence.', 'The fifth night. I don’t like it.', 'Soon the sixth day. Too fast.', 'The last day. Tomorrow everything changes.'],
        lena: ['First day and I’ve already written down three observations.', 'The signal was stronger than usual. Or I imagined it.', 'I have a theory, but I’m not ready to say it yet.', 'At {time} the air crackled like a Christmas garland.', 'I think I’m starting to see the pattern.', 'Sixth day. Time passes and no answers.', 'The last day. I’m scared and happy at once.'],
        artem: ['First day and I’ve already eaten eight cookies!', 'I made up a new joke today. Want to hear it? No? Fine.', 'Last night I dreamed I was a ship captain. But the ship was made of cookies.', 'Someone stole my bread at {time}. I suspect Dasha.', 'Five days feels like a whole month!', 'I don’t want to leave, but I won’t say it out loud.', 'The last day. Okay, I’m getting sad now.'],
        sonya: ['The morning smells of honey and smoke.', 'Yesterday’s sunset was the color of apricot.', 'I painted a new picture. It’s sad but beautiful.', 'At {time} the sky turned lilac. Did you see?', 'I dreamed of a boat made of light.', 'The lake whispers if you listen long enough.', 'The last day. I want to remember everything.'],
        kirill: ['Day one. The trails are dry.', 'Found fresh tracks by the water. Strange ones.', 'The forest is too quiet today.', 'At {time} I heard the tower creak. No wind.', 'Five days in the woods and it feels like I’m being watched.', 'Tomorrow is the last evening. Be ready.', 'The last day. Glad you were around.'],
        dasha: ['Pancakes for breakfast today! Let’s go quick!', 'Grandma told me a new scary story. Want to hear it?', 'I baked star-shaped cookies. I saved one for you!', 'At {time} I heard steps by the kitchen. Probably a hedgehog.', 'Fifth day and I’m already sad that we go home soon.', 'Sixth day! Only one left!', 'The last day! Let’s do something incredible!']
      },
      react: {
        viktor: ['You know, {player}, you’re good at listening. {take}', 'Nice to hear. {take}', 'Hm, I see. {take}', 'You shouldn’t have said that. {take}'],
        lena: ['Wow, you really thought about this! {take}', 'Interesting line of thought. {take}', 'Well… suppose so. {take}', 'Seriously? {take} Fine, forget it.'],
        artem: ['Ha! You’re my guy! {take}', 'Works, works. {take}', 'Uhh… like, okay. {take}', 'Not funny, bro. {take}'],
        sonya: ['As if you read my mind… {take}', 'I like how that sounds. {take}', 'Maybe. {take}', 'That hurts to hear. {take}'],
        kirill: ['Hm. Not bad. {take}', 'Fine. {take}', 'Whatever. {take}', 'Mistake. {take}'],
        dasha: ['Yay-yay-yay! Yes! {take}', 'Oh, awesome! {take}', 'Well… so-so. {take}', 'Ew, why would you say that! {take}']
      },
      take: {
        viktor: { camp: 'A camp is people, not tents.', lake: 'The lake remembers everything that falls into it.', mystery: 'Some secrets must be handled with care.', dreams: 'I’ve been dreaming of myself for a long time.', food: 'Dasha’s porridge can be decent, but don’t tell her.', music: 'A guitar by the fire cures almost anything.', weather: 'Fog over the lake means long talks.', fears: 'Being afraid is normal. Running too, but not for long.' },
        lena: { camp: 'To me the camp is an observation lab.', lake: 'The lake carries sound well. I tested it.', mystery: 'Any mystery is just an undecoded signal.', dreams: 'I want to build my own radio station.', food: 'Food is the only thing here that isn’t a mystery.', music: 'Strange music sometimes plays on the air at night.', weather: 'Before a storm the static grows.', fears: 'I’m afraid no one will believe me.' },
        artem: { camp: 'So many places to hide cookies!', lake: 'The lake is a big puddle with attitude.', mystery: 'Mysteries are like an unfinished joke.', dreams: 'I dream of becoming a stand-up star.', food: 'Food is the meaning of my life, just saying.', music: 'I’d start a band right here.', weather: 'Rain? Great, pillow fight time.', fears: 'Well, little things… those happen too.' },
        sonya: { camp: 'Every morning here is like a new painting.', lake: 'The lake whispers if you listen long enough.', mystery: 'A mystery is a shadow asking for light.', dreams: 'I want to paint a whole sky.', food: 'Dasha’s cocoa smells like home.', music: 'Music is a color you can hear.', weather: 'The sunsets here make my heart ache.', fears: 'I’m afraid of not waking up inside a dream.' },
        kirill: { camp: 'Decent camp. Quiet.', lake: 'Better stay away from water at night.', mystery: 'Mysteries are like a swamp. Don’t wade in without need.', dreams: 'I want to walk to the edge of the forest. Just because.', food: 'Food is fuel. Nothing more.', music: 'I like it quiet. That’s music too.', weather: 'The wind will shift by evening.', fears: 'I don’t like talking about it.' },
        dasha: { camp: 'I love everything-everything here!', lake: 'The lake is like a giant cup of cocoa, just without the cocoa!', mystery: 'I’m sure mysteries love being searched for!', dreams: 'I want to be the world’s greatest chef!', food: 'Oh, food is my favorite!', music: 'I know three hundred songs about soup!', weather: 'Rain is when the sky cooks soup!', fears: 'I’m afraid of getting lost… But don’t tell anyone!' }
      }
    }
  };
})();

/* ===== Addendum v2: (yurt) brand, +15 quests, anime customization, 8-bit voice, dialogue sprite ===== */
(function () {
  const L = G.ln, C = G.ch, E = G.lang.en;
  E.gameTitle = '(yurt) Camp';
  E.ui.title = '(yurt) Camp';
  Object.assign(E.game, { title: 'Camp', brand: 'yurt', sub: 'Camp', author: 'Author', authorName: 'yurt', loading: 'Loading…' });
  E.about.text = '(yurt) Camp is a story about seven days by a lake, a secret that has waited fifteen years to be heard, and the people who decide what to do about it. All graphics are drawn with code, and all music and 8-bit voices are synthesized on the fly.';
  E.about.by = 'Author: yurt';
  E.hint.time = 'This is not the right time of day for that.';
  E.hair = ['Short', 'Bob', 'Ponytail', 'Bun', 'Curly', 'Spiky', 'Long', 'Twin tails'];
  E.cust.eyeHl = 'Eye highlights'; E.cust.brow = 'Eyebrows'; E.cust.mouth = 'Mouth';
  E.hl = ['Two dots', 'Sparkles', 'Shine']; E.brow = ['Soft', 'Straight', 'Thick']; E.mouth = ['Neutral', 'Smile', 'Sad'];
  E.pose = { neutral: 'Standing', happy: 'Happy', sad: 'Sad', angry: 'Angry', surprised: 'Surprised', thinking: 'Thinking' };
  E.emo.thinking = 'thoughtfully';
  Object.assign(E.set, {
    vm: { normal: 'Normal (speech)', chip: '8-bit (chiptune)', hybrid: 'Hybrid (speech + beeps)', off: 'Off' }, voiceMode: 'Voice mode', chipGroup: '8-bit voice',
    chipVol: 'Chip voice volume', chipSpeed: 'Beep speed', chipPitch: 'Pitch', chipCrush: 'Bitcrush intensity',
    dlgSprite: 'Show character in dialogue', dlgSide: 'Character side', side: { left: 'Left', right: 'Right' }, sprSize: 'Character size', author: 'Author: yurt'
  });
  Object.assign(E.jr.type, { micro: 'Micro', insert: 'Interlude' });
  Object.assign(E.items, { firewood: 'Firewood', flower: 'Flower', berries: 'Berries', feather: 'Feather', coin: 'Coin', shell: 'Seashell' });
  Object.assign(E.itemd, { firewood: 'Dry logs for the evening fire.', flower: 'A wildflower that smells of summer.', berries: 'A handful of ripe forest berries.', feather: 'A dark feather found by the trail.', coin: 'An old coin — a reward for chatting about food.', shell: 'A strange shell. It sounds like the lake.' });
  Object.assign(E.q, {
    s4: { t: 'Firewood for the Fire', d: 'Victor needs firewood for the evening.', s: ['Collect firewood'] },
    s5: { t: 'Flowers for the Canteen', d: 'Dasha wants to decorate the tables.', s: ['Pick flowers', 'Bring the flowers to Dasha'] },
    s6: { t: 'A Note for Lena', d: 'Artem is too shy to pass a note himself.', s: ['Talk to Artem', 'Give the note to Lena'] },
    s7: { t: 'Berries for Dasha', d: 'The pie needs forest berries.', s: ['Pick berries', 'Bring the berries to Dasha'] },
    s8: { t: 'Stars over the Lake', d: 'They say you can hear something unusual from the end of the pier at night.', s: ['At night, go to the end of the pier'] },
    mq1: { t: 'Morning Warm-up', d: 'Fresh air is the best way to start the day.', s: ['In the morning, run to the forest trail', 'Return to the plaza'] },
    mq2: { t: 'Talking About Food', d: 'Artem can talk about food for hours.', s: ['Talk to Artem about food'] },
    mq3: { t: 'Sunset Sky', d: 'The water is especially beautiful in the evening.', s: ['Stand at the end of the pier in the evening'] },
    mq4: { t: 'Sleepless Night', d: 'Can’t sleep late in the evening? Perfect time for the fire.', s: ['Sit by the fire late in the evening'] },
    mq5: { t: 'Feather by the Trail', d: 'Kirill likes finds like this.', s: ['Find the feather by the trail', 'Talk to Kirill'] },
    ins1: { t: 'First Evening by the Fire', d: 'The kids gather by the fire. Will you join?', s: ['Sit by the fire in the evening'] },
    ins2: { t: 'Rustling in the Tents', d: 'Someone is awake in the tent village at night.', s: ['Walk through the tent village at night'] },
    ins3: { t: 'Quarrel by the Fire', d: 'Artem and Kirill had a falling-out.', s: ['Come to the fire in the evening'] },
    ins4: { t: 'Letter Without an Address', d: 'Sonya found a strange envelope.', s: ['Talk to Sonya'] },
    ins5: { t: 'The Last Supper', d: 'Dasha is cooking dinner for everyone.', s: ['Visit the canteen in the evening'] },
    d_chat: { t: 'Camp Gossip', d: 'There is always something to chat about with the kids.', s: ['Talk to any of the kids'] }
  });
  Object.assign(E.scenes, {
    s4_done: [L('viktor', 'happy', 'Now that’s firewood! {player}, you’re a real find for the camp.')],
    s5_dasha: [L('dasha', 'happy', 'Flowers! The tables will look so pretty. Have a bun!'), L('dasha', 'happy', 'You know, {player}, you’re the best newbie in years!')],
    s6_artem: [L('artem', 'shy', 'Listen, {player}, pass this note to Lena. It’s just a radio joke! Don’t read it!'), L('n', 'neutral', 'He shoves a folded paper into your hand and runs off.')],
    s6_lena: [L('lena', 'surprised', 'A note? From Artem?'), L('n', 'neutral', '“Why doesn’t the radio go on dates? It’s afraid of interference.”'), L('lena', 'happy', 'Tell him I laughed. Once. Quietly.')],
    s7_dasha: [L('dasha', 'happy', 'Berries! We’ll have pie. The biggest of the whole session!'), L('dasha', 'happy', 'The first slice is yours, {player}.')],
    s8_pier: [L('n', 'neutral', 'The stars reflect in the water and the lake looks like a second sky. For a moment you hear a faint distant humming.')],
    mq3_pier: [L('n', 'neutral', 'The sunset paints the water apricot and lilac. Somewhere far off a fish splashes. It’s good to be here.')],
    ins1: [
      L('n', 'neutral', 'The kids drift toward the fire. Sparks, laughter, someone’s quiet humming. Everyone waits to hear what you’ll say.'),
      C({ t: 'Tell a scary story.', e: 'happy', rel: { artem: 3, dasha: -1 }, say: [L('artem', 'happy', 'Ha! Fire, {player}! Another one!'), L('dasha', 'shy', 'Just no ghosts in the canteen, please!')] },
        { t: 'Suggest singing.', e: 'happy', rel: { sonya: 3, lena: 1 }, say: [L('sonya', 'happy', 'Let’s, I know a quiet song about the lake…')] },
        { t: 'Listen to the fire in silence.', rel: { kirill: 3 }, say: [L('kirill', 'neutral', 'It’s good when you can just be quiet.')] })
    ],
    ins2: [
      L('n', 'neutral', 'Night. A whisper and a soft crackle come from one tent, as if someone is turning a radio dial.'),
      C({ t: 'Peek inside.', e: 'surprised', rel: { lena: 3 }, f: 'lena_night', say: [L('lena', 'shy', 'Oh! It’s me. Catching the signal. Quietly, okay?')] },
        { t: 'Quietly walk past.', say: [L('n', 'neutral', 'The rustling stops. But you hear the echo of footsteps for a long time.')] },
        { t: 'Tap on the fabric.', e: 'happy', rel: { dasha: 3 }, say: [L('dasha', 'shy', 'I’m not asleep, just… eating a bun. Don’t tell Grandma!')] })
    ],
    ins3: [
      L('artem', 'angry', 'You’re always silent! As if you don’t care!'),
      L('kirill', 'angry', 'And you always joke when you’re scared. Think nobody notices?'),
      L('n', 'neutral', 'The fire crackles. Everyone looks at you.'),
      C({ t: 'Side with Artem.', rel: { artem: 3, kirill: -2 }, say: [L('artem', 'happy', 'Thanks, {player}!'), L('kirill', 'sad', 'I see.')] },
        { t: 'Side with Kirill.', rel: { kirill: 3, artem: -2 }, say: [L('kirill', 'neutral', 'Thanks.'), L('artem', 'sad', 'Fine, whatever…')] },
        { t: 'Make peace between them.', e: 'happy', rel: { artem: 2, kirill: 2 }, f: 'peace_made', say: [L('artem', 'shy', 'Okay… sorry, Kirill.'), L('kirill', 'happy', 'Sorry too.')] })
    ],
    ins4: [
      L('sonya', 'shy', 'I found an envelope without an address under my pillow. Inside is one drawing: a lantern on the water. I never drew that.'),
      C({ t: 'Keep it for yourself.', r: 3, say: [L('sonya', 'happy', 'Yes. I feel like it’s mine.')] },
        { t: 'Show it to Lena.', r: 1, rel: { lena: 2 }, f: 'sonya_shared', say: [L('sonya', 'neutral', 'She’ll figure it out. Thank you.')] },
        { t: 'Burn it in the fire.', e: 'angry', r: -2, say: [L('sonya', 'sad', 'No… Don’t. Fine, I’ll keep it.')] })
    ],
    ins5: [
      L('dasha', 'happy', 'Dinner in honor of the last days! Grandma made cocoa for everyone!'),
      L('n', 'neutral', 'Everyone gathers at the tables. It smells of cocoa and vanilla. One cup stands by the window.'),
      C({ t: 'Thank Dasha.', rel: { dasha: 3 }, say: [L('dasha', 'happy', 'Thank you, {player}!')] },
        { t: 'Propose a toast.', e: 'happy', rel: { viktor: 2, lena: 1, artem: 2 }, say: [L('artem', 'happy', 'To the camp!'), L('viktor', 'happy', 'To those who are with us.')] },
        { t: 'Leave a cup for Vera.', e: 'sad', rel: { dasha: 4, sonya: 2 }, f: 'cup_for_vera', say: [L('dasha', 'shy', 'That’s exactly what I wanted…')] })
    ]
  });
})();
