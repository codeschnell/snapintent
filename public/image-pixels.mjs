export async function pixels(image, edge, mean, deviation, skipBlank = false) {
  const plane = edge * edge;
  const bitmap = await createImageBitmap(image);
  try {
    const canvas = new OffscreenCanvas(edge, edge);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, edge, edge);
    ctx.imageSmoothingQuality = "high";
    // Keep the whole screenshot, including content at the top and bottom.
    ctx.drawImage(bitmap, 0, 0, edge, edge);
    const rgba = ctx.getImageData(0, 0, edge, edge).data;
    // A blank screenshot can elicit an invented scene from a caption model.
    if (
      skipBlank &&
      !rgba.some(
        (value, i) => i % 4 !== 3 && Math.abs(value - rgba[i % 4]) > 12,
      )
    )
      return null;
    const values = new Float32Array(plane * 3);
    for (let c = 0; c < 3; c++)
      for (let i = 0; i < plane; i++)
        values[c * plane + i] =
          (rgba[4 * i + c] / 255 - mean[c]) / deviation[c];
    return values;
  } finally {
    bitmap.close();
  }
}
