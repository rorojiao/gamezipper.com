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
];