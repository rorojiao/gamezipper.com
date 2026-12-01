const ITEMLIST_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  "name": "GameZipper Premium HTML5 Games",
  "numberOfItems": 3,
  "description": "3 premium browser games you can play instantly",
  "itemListElement": [
    {"@type":"ListItem","position":1,"url":"https://gamezipper.com/2048/","name":"2048 Galaxy"},
    {"@type":"ListItem","position":2,"url":"https://gamezipper.com/tetris/","name":"Tetris"},
    {"@type":"ListItem","position":3,"url":"https://gamezipper.com/magic-sort/","name":"Magic Sort"}
  ]
};
if (typeof module !== 'undefined') module.exports = ITEMLIST_SCHEMA;
