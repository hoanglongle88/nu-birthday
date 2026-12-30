// The location artwork sits behind the single rendered road surface.
const worlds = [
  ['my-khe',        '#a78e9e', '#ce9b7f', '#ac846e', '#376781', 'sand',   1, 'palms',    'lamp',    'beach', [['palm', 'duneGrass'], ['duneGrass']]],
  ['son-tra',       '#82999b', '#a58a69', '#456556', '#467e89', 'sand',   1, 'forest',   'cliff',   'lighthouse', [['canopy', 'shrub'], ['boulder', 'duneGrass']]],
  ['cau-rong',      '#b08d9c', '#877986', '#5b5269', '#465e99', 'deck',   2, 'goldRail', 'goldRail','dragon', [['yellowFlowers'], ['yellowFlowers']]],
  ['song-han',      '#9e839e', '#b69a87', '#7d756d', '#536b8c', 'stone',  1, 'city',     'lamp',    'skyline', [['shrub', 'purpleFlowers'], ['reeds']]],
  ['ngu-hanh-son',  '#8c959c', '#a6a08c', '#56635d', '#416175', 'stone',  0, 'cliff',    'cliff',   'cave', [['crag', 'boulder'], ['crag', 'shrub']]],
  ['hai-van',       '#8fa6a0', '#aa9583', '#587163', '#527984', 'stone',  0, 'wall',     'forest',  'passGate', [['boulder', 'yellowFlowers'], ['pine', 'shrub']]],
  ['lang-co',       '#89a6a5', '#bf9875', '#719280', '#3f8291', 'wood',   2, 'woodRail', 'woodRail','stilts', [['reeds', 'duneGrass'], ['reeds', 'duneGrass']]],
  ['dai-noi',       '#ab889e', '#c08672', '#8d625a', '#59688b', 'brick',  0, 'palace',   'wall',    'royalGate', [['shrub', 'yellowFlowers'], ['canopy', 'shrub']]],
  ['truong-tien',   '#9b8daa', '#9791a6', '#635d76', '#506b92', 'deck',   2, 'pinkRail', 'pinkRail','steelArch', [['purpleFlowers'], ['purpleFlowers']]],
  ['song-huong',    '#aa899f', '#ac898d', '#747d7a', '#536e99', 'stone', -1, 'lanterns', 'forest',  'pier', [['reeds'], ['canopy', 'purpleFlowers']]],
  ['thien-mu',      '#8798a3', '#ada184', '#586f62', '#567e8d', 'brick', -1, 'wall',     'forest',  'pagoda', [['reeds', 'boulder'], ['pine', 'yellowFlowers']]],
  ['vong-canh',     '#a588a0', '#ba8791', '#786b83', '#56678d', 'wood',   0, 'lanterns', 'palace',  'pavilion', [['pine', 'purpleFlowers'], ['canopy', 'yellowFlowers']]],
];

export const roadMaterials = { sand: 0, stone: 1, brick: 2, wood: 3, deck: 4 };

export const runnerWorlds = worlds.map(([id, fog, road, verge, water, surface, bank, left, right, landmark, decor]) => ({
  id, artwork: `locations/${id}.webp`, fog, road, verge, water, surface, bank, left, right, landmark, decor,
}));
