const createPlaceholderImage = (text) => {
  const canvas = document.createElement('canvas');
  canvas.width = 300;
  canvas.height = 450;
  const ctx = canvas.getContext('2d');
  
  // Set background
  ctx.fillStyle = '#f0f0f0';
  ctx.fillRect(0, 0, 300, 450);
  
  // Set text properties
  ctx.fillStyle = '#666';
  ctx.font = '16px Arial';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  
  // Draw text
  const words = text.split(' ');
  const lineHeight = 20;
  let y = 225 - (words.length * lineHeight) / 2;
  
  words.forEach((word) => {
    ctx.fillText(word, 150, y);
    y += lineHeight;
  });
  
  return canvas.toDataURL();
};

export default createPlaceholderImage;