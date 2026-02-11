const imageInput = document.getElementById('imageInput');
const brightness = document.getElementById('brightness');
const contrast = document.getElementById('contrast');
const saturation = document.getElementById('saturation');
const blur = document.getElementById('blur');
const rotateLeft = document.getElementById('rotateLeft');
const rotateRight = document.getElementById('rotateRight');
const flipHorizontal = document.getElementById('flipHorizontal');
const flipVertical = document.getElementById('flipVertical');
const resetBtn = document.getElementById('reset');
const downloadBtn = document.getElementById('download');
const canvas = document.getElementById('editorCanvas');
const hint = document.getElementById('hint');
const ctx = canvas.getContext('2d');

const state = {
  image: null,
  rotation: 0,
  scaleX: 1,
  scaleY: 1,
};

const sliders = [brightness, contrast, saturation, blur];

function resetFilters() {
  brightness.value = 100;
  contrast.value = 100;
  saturation.value = 100;
  blur.value = 0;
}

function resetTransforms() {
  state.rotation = 0;
  state.scaleX = 1;
  state.scaleY = 1;
}

function clearCanvas() {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function draw() {
  clearCanvas();

  if (!state.image) {
    hint.textContent = 'Select an image to get started.';
    return;
  }

  hint.textContent = 'Tip: tweak sliders and use transform buttons.';

  const image = state.image;
  const { width, height } = image;
  const angle = (state.rotation * Math.PI) / 180;

  const fitRatio = Math.min(canvas.width / width, canvas.height / height, 1);
  const drawWidth = width * fitRatio;
  const drawHeight = height * fitRatio;

  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.rotate(angle);
  ctx.scale(state.scaleX, state.scaleY);
  ctx.filter = `brightness(${brightness.value}%) contrast(${contrast.value}%) saturate(${saturation.value}%) blur(${blur.value}px)`;
  ctx.drawImage(image, -drawWidth / 2, -drawHeight / 2, drawWidth, drawHeight);
  ctx.restore();
}

function loadImage(file) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      state.image = img;
      draw();
    };
    img.src = reader.result;
  };
  reader.readAsDataURL(file);
}

imageInput.addEventListener('change', (event) => {
  const [file] = event.target.files;
  if (file) {
    loadImage(file);
  }
});

sliders.forEach((slider) => slider.addEventListener('input', draw));

rotateLeft.addEventListener('click', () => {
  state.rotation -= 90;
  draw();
});

rotateRight.addEventListener('click', () => {
  state.rotation += 90;
  draw();
});

flipHorizontal.addEventListener('click', () => {
  state.scaleX *= -1;
  draw();
});

flipVertical.addEventListener('click', () => {
  state.scaleY *= -1;
  draw();
});

resetBtn.addEventListener('click', () => {
  resetFilters();
  resetTransforms();
  draw();
});

downloadBtn.addEventListener('click', () => {
  if (!state.image) {
    hint.textContent = 'Upload an image before downloading.';
    return;
  }

  const link = document.createElement('a');
  link.download = 'edited-image.png';
  link.href = canvas.toDataURL('image/png');
  link.click();
});

resetFilters();
draw();
