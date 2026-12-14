# Galaxy Journey — Viva Cheat Sheet (IWT Assignment 2)

Teacher ke viva mein pooche jaane wale **12 important sawal-jawab**, simple Hinglish mein, real-life example aur exact file reference ke saath.

---

### 1. Game Loop kya hota hai?
* **Jawab:** Game loop ek continuous cycle hai jo har frame par 3 kaam karta hai: input padhna, positions/logic update karna (`update`), aur screen par draw karna (`render`). Bina loop ke game sirf ek static image ki tarah ruk jayega.
* **Example:** Jaise flipbook ke pages tezi se palatne par cartoon chalta hua dikhta hai, waise hi game loop har second ~60 frames draw karta hai.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`gameLoop(now)`)

### 2. `requestAnimationFrame` kya hai aur `setInterval` se behtar kyun hai?
* **Jawab:** `requestAnimationFrame` browser ka built-in method hai jo screen ke refresh rate (60Hz / 120Hz) ke saath sync hokar next frame draw karta hai. Agar user tab switch kare to ye automatically pause/throttle ho jata hai, isliye battery aur CPU bachta hai.
* **Example:** Jaise traffic signal ke saath sync hokar gaadi chalana, bajaye aankh band karke har 16ms mein horn bajane ke.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`gameLoop`) aur [common.js](file:///c:/Users/Vanshika/GAME/js/common.js) (`drawFrame`)

### 3. `dt` (Delta Time) kyun use kiya gaya hai?
* **Jawab:** `dt` do frames ke beech ka exact time (seconds mein) batata hai (`(now - lastTime) / 1000`, max `0.05` cap). Movement ko `speed * dt` karne se 60Hz laptop aur 120Hz phone dono par ship aur asteroids bilkul same real-world speed se chalte hain.
* **Example:** Agar car `60 km/h` par chal rahi hai to 1 ghante mein 60 km aur aadhe ghante mein 30 km jayegi — speed time par depend karti hai, clock ticks par nahi.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`gameLoop` aur `update(dt)`)

### 4. Collision detection kaise kaam karta hai?
* **Jawab:** Humne circle-distance collision use kiya hai jo Pythagoras theorem (`Math.hypot(a.x - ship.x, a.y - ship.y)`) se ship aur asteroid ke centers ki doori nikalta hai. Jab ye doori dono ke radii ke sum se kam hoti hai, tab crash trigger hota hai.
* **Example:** Do sikkon (coins) ko table par paas lao — jab unke centers ki doori dono ke radius ke jod se kam hogi, wo takra jayenge.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`update` ke andar asteroid loop)

### 5. `localStorage` aur JSON kaise kaam karte hain?
* **Jawab:** `localStorage` browser ki permanent key-value memory hai jo page refresh ya browser band hone ke baad bhi data rakhti hai. Kyunki ye sirf text (string) store karta hai, hum JavaScript object ko `JSON.stringify()` se string banakar save karte hain aur `JSON.parse()` se wapas object mein padhte hain.
* **Example:** Jaise ek pocket diary (`galaxyJourneyData`) jisme pilot ka naam, coins, high score, aur badges likhe rehte hain.
* **Kahan dekhein:** [common.js](file:///c:/Users/Vanshika/GAME/js/common.js) (`loadData()`, `saveData()`, `resetAllProgress()`)

### 6. DOM Manipulation kya hai aur is game mein kahan use hui?
* **Jawab:** DOM (Document Object Model) HTML elements ka JavaScript tree hai. Hum `document.getElementById()` se elements pakadkar unka `textContent`, `.hidden`, `.classList`, ya CSS width update karte hain — jaise score, lives, leaderboard list, aur badges grid.
* **Example:** Jaise stadium ke digital scoreboard par JS har second naye numbers aur winner message update karta hai.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`updateHud()`, `setState()`), [home.html](file:///c:/Users/Vanshika/GAME/home.html) (`renderLeaderboard()`), [awards.html](file:///c:/Users/Vanshika/GAME/awards.html) (`renderAwards()`)

### 7. `addEventListener` kya hai? Kaun-kaun si events kahan use huin?
* **Jawab:** `addEventListener` kisi HTML element ya window par user action (event) sunne ke liye lagaya jata hai. Is project mein keyboard (`keydown`, `keyup`), mouse/touch (`pointerdown`, `pointerup`, `pointerleave`), forms (`submit`), aur buttons (`click`) events use hui hain.
* **Example:** Jaise door par doorbell lagana — jab koi button dabaye (`click`), tabhi andar reaction (`startGame()`) hota hai.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`keydown`, `pointerdown` on `#dpad` & `#btn-launch`) aur [home.html](file:///c:/Users/Vanshika/GAME/home.html) (`submit` on `#pilot-name-form`)

### 8. HTML5 `<canvas>` aur normal DOM elements mein kya farak hai?
* **Jawab:** DOM elements (buttons, cards, overlays) HTML tags hote hain jo layout aur clicks ke liye best hain. `<canvas>` ek drawable pixel bitmap hai jahan har frame par JavaScript se asteroids, stars, ship, aur particles tezi se draw kiye jate hain.
* **Example:** DOM ghar ki deewarein aur switches hain, jabki Canvas ek whiteboard hai jis par har frame par nayi drawing banti hai.
* **Kahan dekhein:** [play.html](file:///c:/Users/Vanshika/GAME/play.html) (`#game-canvas` vs `.game-hud` / `.game-overlay`)

### 9. Combo multiplier logic kaise kaam karta hai?
* **Jawab:** Jab player ek star pakadta hai to 3-second timer (`COMBO_WINDOW = 3.0`) start hota hai. Agar player 3 second khatam hone se pehle agla star pakad le to `combo` badhkar `x2` se `x5` tak jata hai (`5 * combo` points); crash hone ya timer 0 hone par combo wapas `x1` ho jata hai.
* **Example:** Jaise cricket mein lagatar boundaries maarne par streak banti hai aur wicket girte hi streak toot jati hai.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`collectStar()`, `handleCrash()`)

### 10. Lifeline revive logic kaise kaam karta hai?
* **Jawab:** Jab `lives <= 0` hoti hai to seedha Game Over hone ke bajaye state `"lifeline"` ho jati hai aur 5-second countdown chalta hai. Coins kharch karke revive karne par asteroids clear hote hain aur player ko 2 lives, 3s invincibility, aur ek free Shield milta hai (cost har baar double: 5 → 10 → 20).
* **Example:** Subway Surfers mein takrane ke baad keys/coins dekar wapas game continue karne jaisa feature.
* **Kahan dekhein:** [game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`openLifeline()`, `revivePlayer()`, `getReviveCost()`)

### 11. Mobile touch controls aur responsiveness kaise handle kiye hain?
* **Jawab:** CSS media query `@media (hover: none) and (pointer: coarse)` sirf touch phones par `56×56px` plus-shaped D-pad (`#dpad`) dikhati hai, aur JS `pointerId` Map se multi-touch diagonal flight ko `keys.Arrow*` ke saath jodta hai. Canvas `100dvh` aur `container-type: size` se bina scroll ke screen mein fit hota hai.
* **Example:** Phone par game controller ke buttons screen ke neeche (portrait) aur left side (landscape) mein automatically adjust ho jate hain.
* **Kahan dekhein:** [css/style.css](file:///c:/Users/Vanshika/GAME/css/style.css) (`.dpad`, `.play-arena`), [play.html](file:///c:/Users/Vanshika/GAME/play.html) (`#dpad`), [js/game.js](file:///c:/Users/Vanshika/GAME/js/game.js) (`activeDpadPointers`)

### 12. GitHub Pages kya hai aur lowercase filenames kyun zaroori hain?
* **Jawab:** GitHub Pages ek free static hosting service hai jo repository ke `main` branch ke root se seedha `index.html` ko live website (`https://vanshika19yadav.github.io/galaxy-journey/`) par host karti hai. GitHub Linux servers par chalta hai jo case-sensitive hote hain (`Play.html` aur `play.html` alag mane jate hain), isliye saare links aur filenames lowercase rakhe gaye hain.
* **Example:** Jaise exact spelling aur case ke bina kisi email ID ya URL par sahi page nahi khulta.
* **Kahan dekhein:** [README.md](file:///c:/Users/Vanshika/GAME/README.md) aur root folder structure (`index.html`, `home.html`, `play.html`, `awards.html`, `guide.html`)
