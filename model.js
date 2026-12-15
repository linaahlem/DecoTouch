function selectRegion(pixels, w, h, start, threshold) {
  // Étape 2 : renvoyer un Uint8Array binaire de taille w*h.
  const mask = new Uint8Array(w * h);
  const queue = [];
  queue.push([start % w, Math.floor(start / w)]); // Start from the given index
  mask[start] = 1; // Mark the starting pixel as part of the region
for (let i = 0; i < queue.length; i++) {
    const [x, y] = queue[i];
    const index = y * w + x;
    // Check neighbors (4-connectivity)
    const neighbors = [
      [x - 1, y], // left
      [x + 1, y], // right
      [x, y - 1], // up
      [x, y + 1], // down
    ];

    for (const [nx, ny] of neighbors) {
      if (nx >= 0 && nx < w && ny >= 0 && ny < h) {
        const neighborIndex = ny * w + nx;
        const R_difference = Math.abs(pixels[4*neighborIndex] - pixels[4*start]);
        const G_difference = Math.abs(pixels[4*neighborIndex + 1] - pixels[4*start + 1]);
        const B_difference = Math.abs(pixels[4*neighborIndex + 2] - pixels[4*start + 2]);
        const square_difference = R_difference * R_difference + G_difference * G_difference + B_difference * B_difference;
        if (mask[neighborIndex] === 0 && square_difference <= threshold * threshold) {
          queue.push([nx, ny]);
          mask[neighborIndex] = 1;
        }
      }
      
    }
  }
  return mask;
}

function composite(source, candidate, mask) {
  // Étape 3 : conserver la source hors du masque.
  const copy_source = source.slice();
  for (let i = 0; i < mask.length; i++) {
    if (mask[i] === 1) {
      copy_source[4*i] = candidate[4*i];
      copy_source[4*i + 1] = candidate[4*i + 1];
      copy_source[4*i + 2] = candidate[4*i + 2];
    }
  }
  return copy_source;
}

function overlap(predicted, expected) {
  // Étape 4 : calculer intersection / union.
  let intersection = 0;
  let union = 0;
  for (let i = 0; i < predicted.length; i++) {
    if (predicted[i] === 1 || expected[i] === 1) {
      union++;
      if (predicted[i] === 1 && expected[i] === 1) {
        intersection++;
      }
    }
  }
  if (union === 0) {
    return 1; // If both masks are empty, consider them as perfectly overlapping
  }
  return intersection / union;
}
