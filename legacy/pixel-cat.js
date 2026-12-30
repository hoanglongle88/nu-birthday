const pixels = [
  '........................',
  '........................',
  '.......DD........DD.....',
  '.......DBD......DBD.....',
  '.......DBBD....DBBD.....',
  '.......DDBDDDDDDBDD.....',
  '.......DHDDDDDDDHD.....',
  '......DHHDDDDDDHHD.....',
  '......DHHHDDDDDHHD.....',
  '......DYYDDDDDDYYD.....',
  '......DYKDDDDDDKYD.....',
  '......DHDDDHDDDHD......',
  '.......DDDPDPDDD.......',
  '........DYYYYYD........',
  '.......DYYYYYYYD.......',
  '......DDKYOOYKDDD......',
  '.....DDDYOPPOYDDDD.....',
  '.....DDDDYYYYDDDDD.....',
  '.....DDDDDDDDDDDDD.....',
  '......DDDDDDDDDDD......',
  '.......DDDDDDDD........',
];

const palette = { D: '#191626', H: '#373047', B: '#775371', Y: '#ffce62', K: '#11131f', O: '#ee9940', P: '#f6a87c' };
export const catFrameSize = 24;

export function createCatTexture(textures) {
  const texture = textures.createCanvas('memory-cat', catFrameSize * 4, catFrameSize);
  const canvas = texture.getContext();

  for (let frame = 0; frame < 4; frame += 1) {
    const offset = frame * catFrameSize;
    const bob = frame === 2 ? 1 : 0;
    canvas.fillStyle = palette.D;
    const tailLift = frame === 1 || frame === 2 ? 1 : 0;
    canvas.fillRect(offset + 2, 13 - tailLift, 2, 5);
    canvas.fillRect(offset + 3, 16 - tailLift, 3, 3);
    canvas.fillRect(offset + 5, 17 - tailLift, 3, 2);
    pixels.forEach((line, y) => {
      for (const [x, pixel] of [...line].entries()) {
        if (!palette[pixel]) continue;
        canvas.fillStyle = palette[pixel];
        canvas.fillRect(offset + x, y - bob, 1, 1);
      }
    });
    canvas.fillStyle = palette.D;
    canvas.fillRect(offset + (frame === 1 ? 7 : 8), 19 + Number(frame !== 3), 3, 3);
    canvas.fillRect(offset + (frame === 3 ? 15 : 14), 19 + Number(frame !== 1), 3, 3);
    texture.add(frame, 0, offset, 0, catFrameSize, catFrameSize);
  }
  texture.refresh();
  return texture;
}
