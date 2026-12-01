/**
 * GameZipper - Centralized Game Data
 * Each game has a `status` field: "live" (visible on main site) or "beta" (test zone only)
 * Admin panel can change status via localStorage overrides.
 */
const GAME_GRADIENTS = [
  'linear-gradient(135deg,#667eea,#764ba2)',
  'linear-gradient(135deg,#f093fb,#f5576c)',
  'linear-gradient(135deg,#4facfe,#00f2fe)',
  'linear-gradient(135deg,#43e97b,#38f9d7)',
  'linear-gradient(135deg,#fa709a,#fee140)',
  'linear-gradient(135deg,#a18cd1,#fbc2eb)',
  'linear-gradient(135deg,#fccb90,#d57eeb)',
  'linear-gradient(135deg,#ff9a9e,#fecfef)',
  'linear-gradient(135deg,#ffecd2,#fcb69f)',
  'linear-gradient(135deg,#a1c4fd,#c2e9fb)'];


const GAMES = [
  {name:"2048 Nebula",emoji:"🌌",cat:"puzzle",tags:["Puzzle","Number","Merge"],url:"/2048/",desc:"Slide nebula glass tiles, merge equal numbers and forge the 1024 tile or 6000 points to clear the nebula. 3 undos, saved best score, synth BGM.",isNew:true,status:"live"},
  {name:"Tetris Neon Stack",emoji:"🧱",cat:"puzzle",tags:["Puzzle","Block","Classic","Arcade"],url:"/tetris/",desc:"Classic tetrominoes in a neon cyber grid: SRS kicks, ghost piece, hold and 3-piece preview. Clear 10 lines to reach Level 2, keyboard and touch.",isNew:true,status:"live"},
  {name:"Magic Sort: Chroma Lab",emoji:"🧪",cat:"puzzle",tags:["Puzzle","Sort","Water","Casual"],url:"/magic-sort/",desc:"Pour colored liquids between glass tubes until each holds one color. 12 handcrafted levels across 3 tiers, undo, saved progress, keyboard and touch.",isNew:true,status:"live"}
  , {name:"Neon Abyss Squad",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/neon-abyss-squad/",desc:"Drag left and right to steer your deep-sea sub-squad through glowing jelly gates (+N / xN) and clash with the Abyss Nest at the trench. Pixel-art deep-sea gate-",isNew:true,status:"live"}
  , {name:"Abyss Whale",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/abyss-whale/",desc:"Drag the whale to swallow fish schools and grow bigger than rival whales within 60 seconds in a deep-sea arena.",isNew:true,status:"live"}
  , {name:"Alpine Courier",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/alpine-courier/",desc:"Run, leap and kick off cliff walls to deliver three parcels in 90 seconds across an alpine village.",isNew:true,status:"live"}
  , {name:"Asteroid Siege",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/asteroid-siege/",desc:"Pull back and release to fire plasma at meteor towers. Only three shots per stage; clear every guard across four stages.",isNew:true,status:"live"}
  , {name:"Aurora Turret",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/aurora-turret/",desc:"Drag to aim the aurora cannon across three lanes and hold the arctic station through ten waves of raiders. Tap one of three upgrade cards between waves.",isNew:true,status:"live"}
  , {name:"Beacon of Nanmoor",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/beacon-of-nanmoor/",desc:"Keep a sea-tower beacon burning through seven tides, rationing fuel and making impossible radio choices.",isNew:true,status:"live"}
  , {name:"Dawn Bastion",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/dawn-bastion/",desc:"Defend the Sol 07 crystal against five escalating waves, choosing one upgrade between waves.",isNew:true,status:"live"}
  , {name:"Dawn Ferry Letters",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/dawn-ferry-letters/",desc:"Three unsent letters on a dawn ferry across the strait — an intimate branching narrative built in pure HTML.",isNew:true,status:"live"}
  , {name:"Dawn Watch",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/dawn-watch/",desc:"Search the keep for three keys before your torch dies while keeping the pursuing shade pinned in your beam.",isNew:true,status:"live"}
  , {name:"Ember Garden",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/ember-garden/",desc:"Trade sparks and trigger cascading embers. Reach 2,200 points in 24 moves to rekindle the forgotten forge garden.",isNew:true,status:"live"}
  , {name:"Ember Guard",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/ember-guard/",desc:"Pilot the last ship of the Cinder Keep, hold space to auto-aim and fire, and defend the citadel wall through escalating waves.",isNew:true,status:"live"}
  , {name:"Firefly Hop",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/firefly-hop/",desc:"Tap or press space to jump, hop again in the air, and collect fireflies across moonlit rooftops.",isNew:true,status:"live"}
  , {name:"Glacier Rescue",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/glacier-rescue/",desc:"Tap pins to melt ice with hot springs and release the gems. Five caves, careful pin order, 60 moves each.",isNew:true,status:"live"}
  , {name:"Hanafuda Rings",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/hanafuda-rings/",desc:"Slide top rings onto matching flower poles. Empty poles accept any suit; clear five stages within 90 moves.",isNew:true,status:"live"}
  , {name:"Mars Courier",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/mars-courier/",desc:"Fly a drone across a Mars colony, deliver oxygen tanks and land gently on dome platforms within 60 seconds.",isNew:true,status:"live"}
  , {name:"Neon Reef Drift",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/neon-reef-drift/",desc:"Hold either side to drift between coral spires, finish three laps first and overtake rivals in a pixel reef racer.",isNew:true,status:"live"}
  , {name:"Orbit Gym Tycoon",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/orbit-gym-tycoon/",desc:"Run a space-station gym for planet members: drag them onto machines, tap bubbles to assist and earn credits to expand.",isNew:true,status:"live"}
  , {name:"Orbit Marble",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/orbit-marble/",desc:"Drag to bend gravity and guide the planet marble past traps to the warp gate. Faster clears earn more stars.",isNew:true,status:"live"}
  , {name:"Potion Pantry",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/potion-pantry/",desc:"Brew potions in the cauldron, drag matching ones together to merge and serve adventurers before their patience runs out.",isNew:true,status:"live"}
  , {name:"Sakura Drift",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/sakura-drift/",desc:"Steer through petals on a twilight skyway, ride the tailwind and chase the horizon in an endless arcade racer.",isNew:true,status:"live"}
  , {name:"Sandbreaker",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/sandbreaker/",desc:"Race a sand-skimmer through a dune canyon, jump dust crests and reach the canyon gates before time runs out.",isNew:true,status:"live"}
  , {name:"Silent Running",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/silent-running/",desc:"A submarine crew slacking evolution chain — drag to aim, release to drop, and evolve into the master of silent napping.",isNew:true,status:"live"}
  , {name:"Sky Periscope",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/sky-periscope/",desc:"Raise the telescope, find airships on the cloud horizon and fire rockets with lead. Dive when escorts spot you.",isNew:true,status:"live"}
  , {name:"Stack the Sun",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/stack-the-sun/",desc:"Build a dawn observatory one timed stone at a time; chain perfect landings to widen your tower.",isNew:true,status:"live"}
  , {name:"Ukiyo Cloud Runner",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/ukiyo-cloud-runner/",desc:"Change lanes between floating clouds, dodge thunder drums and collect bells. Three strikes ends the run; tailwinds boost you forward.",isNew:true,status:"live"}
  , {name:"Snow Wolf Ridge",emoji:"🎮",cat:"puzzle",tags:["Puzzle","Reskin","Premium"],url:"/snow-wolf-ridge/",desc:"Read the wolf’s lunge, sidestep and strike back in a timing duel on a snowy ridge.",isNew:true,status:"live"}
];