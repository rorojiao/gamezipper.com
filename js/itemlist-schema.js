const ITEMLIST_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "GameZipper Premium HTML5 Games",
  "numberOfItems": 3,
  "description": "3 premium browser games you can play instantly",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "2048 Nebula",
      "url": "https://gamezipper.com/2048/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Tetris Neon Stack",
      "url": "https://gamezipper.com/tetris/"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "Magic Sort: Chroma Lab",
      "url": "https://gamezipper.com/magic-sort/"
    }
  ]
};
if (typeof module !== "undefined") module.exports = ITEMLIST_SCHEMA;
