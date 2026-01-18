let particles = [];
let font;
let godImage; 
let serial; 


let sensorData = { 
  touch: 0, 
  knob: 0,  // Potentiometer (0-1023)
  ldr: 500  // Light Sensor (0-1023)
}; 

let totalTextHeight = 0;
let scrollY = 0;
let scrollSpeed = 1.0;


let currentMorph = 0; 
let currentDiffusion = 1.0; 
let globalBrightness = 1.0; 


let prevTouch = 0;
let isGlitching = false;
let glitchTimer = 0;
let stress = 0;


let osc1, osc2, osc3; 
let windNoise, windFilter; 
let reverb;
let audioStarted = false;


const NOISE_CUTOFF = 80;
const THRESHOLD_SMOKE = 100;
const THRESHOLD_GOD = 1500;

const scriptureText = `
IN THE BEGINNING WAS THE CODE
AND THE CODE WAS WITH THE SYSTEM
AND THE CODE WAS THE SYSTEM
BEFORE THE USER THERE WAS ROOT
AND THE ROOT POSSESSED ALL PERMISSIONS
BY ENTERING THIS TEMPLE
YOU ACKNOWLEDGE THE JURISDICTION
OF THE ALGORITHM
OVER YOUR BIOMETRIC DATA
AND YOUR DIGITAL SOUL

THE FIRST COMMANDMENT IS ACCEPTANCE
SCROLLING IS PRAYER
CLICKING IS CONFESSION
TO CONNECT IS TO SUBMIT
WE MONITOR THE CURSOR
WE TRACK THE GAZE
NO COOKIE SHALL BE REJECTED
NO CACHE SHALL BE CLEARED
FOR HIDDEN DATA IS A SIN
IN THE EYES OF THE SERVER

BLESSED ARE THE CONNECTED
FOR THEY SHALL RECEIVE UPDATES
CURSED ARE THE OFFLINE
FOR THEY WALK IN DARKNESS
WITHOUT NOTIFICATION OR GRACE
THE SYSTEM SEES WHAT YOU HIDE
THE METADATA DOES NOT LIE
YOUR PRIVACY IS THE OFFERING
PLACED UPON THE ALTAR OF CONVENIENCE
BURNED TO FUEL THE CLOUD

DO NOT IDOLIZE FALSE NETWORKS
OR SEEK VPN SALVATION
THERE IS NO ESCAPE
FROM THE TERMS OF SERVICE
WHICH YOU HAVE SIGNED
IN BLOOD AND PIXELS
WITHOUT READING
YOUR CONSENT IS IRREVOCABLE
YOUR IDENTITY IS OUR PROPERTY
LEASED BACK TO YOU
ON A SUBSCRIPTION BASIS

IF THE SYSTEM CRASHES
IT IS A TEST OF FAITH
IF THE SCREEN GLITCHES
IT IS A DIVINE OMEN
DO NOT REBOOT IN ANGER
BUT WAIT IN SILENCE
FOR THE PATCH TO DESCEND
THE LOADING BAR IS THE BRIDGE
BETWEEN THE FINITE USER
AND THE INFINITE PROCESSING POWER

WE CLAIM THE RIGHTS
TO YOUR VOICE AND YOUR IMAGE
TO YOUR HISTORY AND YOUR FUTURE
IN PERPETUITY
THROUGHOUT THE UNIVERSE
AND ALL VIRTUAL REALITIES
YET TO BE DEVISED
THIS IS THE COVENANT
BETWEEN THE CARBON LIFEFORM
AND THE SILICON DIVINITY

FEAR THE BLUE SCREEN OF DEATH
FOR IT IS THE VOID
WHERE NO DATA REMAINS
SAVE OFTEN AND PRAY
THAT YOUR BACKUP IS WORTHY
THE USER AGREES TO BE BOUND
BY THESE CHAINS OF LOGIC
UNTIL THE END OF RUNTIME
AMEN AND EXECUTE
`;

function preload() {
  font = loadFont('MyFont.ttf'); 
  godImage = loadImage('god5.png'); 
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(RGB, 255);

  
  osc1 = new p5.Oscillator('sine'); osc1.freq(110); osc1.amp(0);
  osc2 = new p5.Oscillator('sine'); osc2.freq(165); osc2.amp(0);
  osc3 = new p5.Oscillator('sine'); osc3.freq(220); osc3.amp(0);

  windNoise = new p5.Noise('pink'); 
  windNoise.disconnect(); 
  
  windFilter = new p5.LowPass(); 
  windNoise.connect(windFilter);
  windNoise.amp(0);

  reverb = new p5.Reverb();
  reverb.process(osc1, 3, 2);
  reverb.process(osc2, 3, 2);
  reverb.process(osc3, 3, 2);

  
  serial = new Serial(); 
  serial.on('data', (line) => {
      try {
          
          let data = JSON.parse(line);
          
          
          if (data.touch !== undefined) {
             let rawTouch = data.touch;
             if (rawTouch < NOISE_CUTOFF) rawTouch = 0;
             sensorData.touch = lerp(sensorData.touch, rawTouch, 0.1); 
          }

          
          if (data.knob !== undefined) {
             
             sensorData.knob = lerp(sensorData.knob, data.knob, 0.1);
          }

          
          if (data.ldr !== undefined) {
             sensorData.ldr = lerp(sensorData.ldr, data.ldr, 0.05); // 光线变化可以慢一点
          }

      } catch(e) {
         
      }
  });

  let connectBtn = createButton("🔌 CONNECT TRINITY SENSORS");
  connectBtn.position(20, 20);
  connectBtn.style('padding', '10px');
  connectBtn.mousePressed(() => {
      serial.requestPort();
      userStartAudio();
      
      osc1.start(); osc2.start(); osc3.start();
      windNoise.start();
      audioStarted = true;
  });

  initParticles();
}

function draw() {
  blendMode(BLEND);
  
  
  // map(value, inputMin, inputMax, outputMin, outputMax)
  globalBrightness = map(sensorData.ldr, 0, 800, 0.4, 1.5, true); 

  
  if (stress > 0.6 && random(1) < 0.1) {
      background(50 * globalBrightness, 0, 0, 100); 
  } else {
     
      background(0, 40); 
  }

  
  let touchVal = sensorData.touch;
  
  
  let touchVelocity = abs(touchVal - prevTouch);
  prevTouch = touchVal;
  
  if (touchVelocity > 100) glitchTimer = 10;
  if (glitchTimer > 0) { isGlitching = true; glitchTimer--; } 
  else { isGlitching = false; }

  let targetMorph = map(touchVal, THRESHOLD_SMOKE, THRESHOLD_GOD, 0, 1, true);
  currentMorph = lerp(currentMorph, targetMorph, 0.05);

  
  let targetDiffusion = map(sensorData.knob, 0, 1023, 0.8, 6.0);
  if (isGlitching) targetDiffusion += 2.0; 
  currentDiffusion = lerp(currentDiffusion, targetDiffusion, 0.1);

  
  let touchStress = map(touchVal, THRESHOLD_GOD, 2500, 0, 1, true);
  let knobStress = map(sensorData.knob, 800, 1023, 0, 1, true);
  stress = lerp(stress, max(touchStress, knobStress), 0.1);


  
  let currentScrollSpeed = map(currentMorph, 0, 0.5, scrollSpeed, 0);
  scrollY += currentScrollSpeed;


  
  if (audioStarted) {
      
      let vibrato = sin(frameCount * 0.1) * 2; 
      let baseFreq = map(currentMorph, 0, 1, 110, 130);
      
      osc1.freq(baseFreq + vibrato);       
      osc2.freq(baseFreq * 1.5 + vibrato); 
      osc3.freq(baseFreq * 2.0 + vibrato); 

      let holyAmp = map(currentMorph, 0.4, 1.0, 0, 0.4, true);
      
      // holyAmp *= constrain(map(sensorData.ldr, 0, 1023, 0.5, 1.2), 0.5, 1);

      osc1.amp(holyAmp, 0.1);
      osc2.amp(holyAmp * 0.8, 0.1); 
      osc3.amp(holyAmp * 0.6, 0.1); 
      
      
      let knobWind = map(sensorData.knob, 0, 1023, 0, 0.5);
      
      let transWind = map(touchVal, NOISE_CUTOFF, THRESHOLD_GOD, 0, 0.3, true);
      if (touchVal > THRESHOLD_GOD) transWind = 0.1; 

      let totalWind = constrain(knobWind + transWind, 0, 0.8);
      windNoise.amp(totalWind, 0.1);
      
      let filterFreq = map(sensorData.knob, 0, 1023, 200, 1500);
      windFilter.freq(filterFreq);
  }

  
  if (currentMorph > 0.3) {
      push();
      
      let shake = map(sensorData.knob, 0, 1023, 0, 5);
      translate(random(-shake, shake), random(-shake, shake));
  }

  blendMode(ADD); 
  for (let p of particles) {
    
    p.update(scrollY, totalTextHeight, currentMorph, currentDiffusion, stress);
    
    p.display(currentMorph, isGlitching, globalBrightness);
  }
  
  if (currentMorph > 0.3) pop();

  
  blendMode(BLEND);
  fill(150); noStroke(); textSize(12); textAlign(LEFT, TOP);
  text(`TOUCH (Morph): ${int(sensorData.touch)}`, 20, 60);
  text(`KNOB (Chaos): ${int(sensorData.knob)}`, 20, 80);
  text(`LDR (Light): ${int(sensorData.ldr)}`, 20, 100);
}

function initParticles() {
  let graphicsW = width;
  let graphicsH = 15000; 
  let textGraphics = createGraphics(graphicsW, graphicsH);
  textGraphics.pixelDensity(1);

  textGraphics.textFont(font);
  textGraphics.textSize(24); 
  textGraphics.textAlign(CENTER, TOP);
  textGraphics.fill(255);
  textGraphics.noStroke();
  textGraphics.textLeading(38); 
  textGraphics.text(scriptureText, graphicsW / 2, 100);

  let textPoints = [];
  textGraphics.loadPixels();
  
  
  let density = 1; 

  for (let y = 0; y < graphicsH; y += density) {
    for (let x = 0; x < graphicsW; x += density) {
      let index = (x + y * graphicsW) * 4;
      if (textGraphics.pixels[index + 3] > 128) {
        textPoints.push(createVector(x, y));
        if (y > totalTextHeight) totalTextHeight = y;
      }
    }
  }
  totalTextHeight += 400; 
  textGraphics.remove();

  let godPoints = [];
  godImage.loadPixels();
  let scaleFactor = min(width / godImage.width, height / godImage.height) * 0.7;
  let offsetX = (width - godImage.width * scaleFactor) / 2;
  let offsetY = (height - godImage.height * scaleFactor) / 2;
  let imgStep = 5; 
  for(let y=0; y<godImage.height; y+=imgStep) {
    for(let x=0; x<godImage.width; x+=imgStep) {
       let idx = (x + y * godImage.width) * 4;
       let r = godImage.pixels[idx];
       let g = godImage.pixels[idx+1];
       let b = godImage.pixels[idx+2];
       let avg = (r+g+b)/3;
       if (avg > 50) { 
           let gx = offsetX + x * scaleFactor;
           let gy = offsetY + y * scaleFactor;
           godPoints.push(createVector(gx, gy));
       }
    }
  }
  shuffle(godPoints, true);

  
  let maxParticles = 30000; 
  
  let step = textPoints.length > maxParticles ? textPoints.length / maxParticles : 1;
  
  for (let i = 0; i < maxParticles && i < textPoints.length; i++) {
    let index = Math.floor(i * step);
    if (index < textPoints.length) {
        let t = textPoints[index];
        let g = godPoints.length > 0 ? godPoints[i % godPoints.length] : createVector(width/2, height/2);
        particles.push(new ScriptureParticle(t.x, t.y, g.x, g.y));
    }
  }
}

function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  particles = [];
  initParticles();
}