class ScriptureParticle {
  constructor(x, y, godX, godY) {
    this.textTarget = createVector(x, y);
    this.originalTextY = y;
    let center = createVector(width/2, height/2);
    this.godOffset = createVector(godX - center.x, godY - center.y);
    this.godTargetAbsolute = createVector(godX, godY);

    this.pos = createVector(random(width), random(height));
    this.vel = p5.Vector.random2D();
    this.acc = createVector(0, 0);

    this.size = random(1.5, 2.5); 
    
    
    this.baseAlpha = random(220, 255);
    
    this.noiseOffset = random(1000); 
  
  }

  
  update(scrollY, totalHeight, morphFactor, diffusion, stress) {
    // 1. Scroll
    let topBuffer = 200; 
    let relativeY = this.originalTextY - scrollY;
    let shiftedY = relativeY + topBuffer;
    let visualY = shiftedY % totalHeight;
    if (visualY < 0) visualY += totalHeight;
    visualY -= topBuffer;

    let currentTextTarget = createVector(this.textTarget.x, visualY);
    let distY = abs(this.pos.y - currentTextTarget.y);
    
    
    if (morphFactor < 0.1 && distY > totalHeight * 0.5) {
        this.pos.y = currentTextTarget.y;
        this.pos.x = currentTextTarget.x;
        this.vel.mult(0);
    }

    // 2. Target Calculation
    let center = createVector(width/2, height/2);
    let offset = p5.Vector.sub(this.godTargetAbsolute, center);
    
    
    offset.mult(diffusion); 
    let currentGodTarget = p5.Vector.add(center, offset);
    
    if (stress > 0.8) {
        currentGodTarget.add(p5.Vector.random2D().mult(10 * stress));
    }

    let finalTarget = p5.Vector.lerp(currentTextTarget, currentGodTarget, morphFactor);

    // 3. Physics
    let arriveForce = this.arrive(finalTarget);
    
    let n = noise(this.pos.x * 0.005, this.pos.y * 0.005, frameCount * 0.01 + this.noiseOffset);
    
    let flowForce = p5.Vector.fromAngle(n * TWO_PI * 4);
    
    if (morphFactor < 0.1) {
        // [Text State]
        arriveForce.mult(1.5); 
        flowForce.mult(0.1 * diffusion); 
        this.vel.mult(0.85);
    } else if (morphFactor >= 0.1 && morphFactor < 0.9) {
        // [Smoke/Transition State]
        arriveForce.mult(0.2); 
        flowForce.mult(3.0 * diffusion); 
        this.vel.mult(0.96); 
    } else {
        // [God Image State]
        arriveForce.mult(2.5); 
        flowForce.mult(0.2 * diffusion); 
        this.vel.mult(0.7);    
    }
    
    if (stress > 0.5) flowForce.mult(1 + stress * 2);

    this.applyForce(arriveForce);
    this.applyForce(flowForce);
    this.vel.add(this.acc);
    this.pos.add(this.vel);
    this.acc.mult(0);
  }

  
  display(morphFactor, isGlitching, brightness) {
    noStroke();
    let r, g, b;
    if (morphFactor < 0.5) {
       r = map(morphFactor, 0, 0.5, 200, 100);
       g = map(morphFactor, 0, 0.5, 220, 50);
       b = 255;
    } else {
       r = 255;
       g = map(morphFactor, 0.5, 1.0, 50, 200);
       b = map(morphFactor, 0.5, 1.0, 255, 50);
    }

    
    r = constrain(r * brightness, 0, 255);
    g = constrain(g * brightness, 0, 255);
    b = constrain(b * brightness, 0, 255);
    
    
    let finalAlpha = constrain(this.baseAlpha * brightness, 0, 255);

    if (isGlitching && random(1) < 0.3) {
        let offset = 10; 
        fill(255, 0, 0, finalAlpha);
        ellipse(this.pos.x - offset, this.pos.y, this.size);
        fill(0, 255, 255, finalAlpha);
        ellipse(this.pos.x + offset, this.pos.y, this.size);
    } else {
        fill(r, g, b, finalAlpha);
        ellipse(this.pos.x, this.pos.y, this.size);
    }
  }

  applyForce(force) { this.acc.add(force); }
  
  arrive(target) {
    let desired = p5.Vector.sub(target, this.pos);
    let d = desired.mag();
    let speed = 15; 
    if (d < 100) speed = map(d, 0, 100, 0, 15);
    desired.setMag(speed);
    let steer = p5.Vector.sub(desired, this.vel);
    steer.limit(1.5); 
    return steer;
  }
}