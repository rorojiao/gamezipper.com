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
  {name:"2048 Galaxy",emoji:"🌌",cat:"puzzle",tags:["Puzzle","Number"],url:"/2048/",desc:"Merge tiles to reach 2048! Classic number puzzle game.",status:"live"},
  {name:"Tetris",emoji:"🧱",cat:"puzzle",tags:["Puzzle","Block","Classic"],url:"/tetris/",desc:"Stack falling blocks and clear lines! Classic Tetris with neon cyberpunk style. Chase your high score!",isNew:false,status:"live"},
  {name:"Magic Sort",emoji:"🧪",cat:"puzzle",tags:["Puzzle","Sort","Water","Casual"],url:"/magic-sort/",desc:"Sort colored water into matching bottles! 220,000 levels across 1,000+ difficulty tiers of relaxing color sorting puzzle fun.",isNew:false,status:"live"}
];