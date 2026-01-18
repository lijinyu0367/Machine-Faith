# Machine-Faith

## Short Description
*Machine Faith is an interactive cyber-theological installation that reimagines the End User License Agreement (EULA) as a sacred ritual of submission. By using a "trinity" of physical sensors, it transforms the passive acceptance of digital terms into a performative engagement with an algorithmic deity.*

## Concept / Intent
*The core concept draws from "Cyber-theology" and the aesthetic of "Glitch Art." I was inspired by the idea that code has become the new "Word of God"—omnipresent, invisible, and governing reality. The text used in the piece is a generated "scripture" blending biblical language with legal terminology (e.g., "Consent is the Sacrament").

Thematically, the work critiques the illusion of informed consent. In the default state, the "Scripture of Disclaimers" is perfectly legible, representing the rigid letter of the law. However, as the user initiates the ritual by touching the "Wordless Book," the particles scatter into a smoke-like blur, symbolizing how our understanding clouds over the moment we agree to terms we don't understand. Sustained or forceful contact—representing total submission—coalesces the particles into a "Cyber-Deity," a visualization of the algorithmic idol we unknowingly worship.

This visual transition references Hito Steyerl’s defense of the "poor image" and Alexander Galloway’s theory of "Protocol" as a system of control. It argues that beneath the interface of user-friendliness lies a structure of absolute command, or as Wendy Hui Kyong Chun suggests, code acts as a mechanism that shapes our habits and beliefs invisibly.*

## Technology Used
*The project is built using p5.js for the visual and auditory generation, and Arduino for the physical interface. The two communicate via serial data transmission using a JSON protocol. Hardware System: The physical interface is deconstructed into three separate elements, creating a "Sensor Trinity":

The Wordless Book (Capacitive Touch): A book with blank pages embedded with conductive sensors. This controls the "Morph Factor." At rest (Morph 0), the particles form clear text. Upon touch, they disperse into noise (Smoke); with sustained contact, they reassemble into the image of the Deity (Morph 1.0).

Potentiometer Knob (The Chaos): A standalone dial controlling "Diffusion." It allows the user to manually increase the turbulence of the smoke, interfering with the particle's ability to find its target.

LDR Sensor (The Environment): A light-dependent resistor that controls global brightness. It gives the system a "breathing" quality, reacting to the shadows of the viewer's hand as they approach the altar.

Software Logic: The visual engine is a custom Particle System in p5.js utilizing approximately 20,000 particles with a sampling density of 1 (scanning every pixel) for high-fidelity text rendering. The particle behaviors are governed by a state machine that interpolates between TextTarget vectors and GodImage vectors based on the filtered sensor data. The audio is generative: a root chord (A2, E3, A3) swells in volume and reverb as the visual transition shifts from text to image, creating a sonic crescendo that mirrors the visual revelation.*

## How to Run / Install
*Hardware Setup:
Connect the Arduino to your computer via USB.
Ensure the "Wordless Book" (Touch) is connected to the capacitive sensor pins.
Connect the Potentiometer to Analog Pin A0.
Connect the LDR to Analog Pin A1.
Upload the corresponding .ino sketch to the Arduino (ensure it outputs JSON: {"touch":val, "knob":val, "ldr":val}).

Software Setup:
Ensure you have the following file structure:
index.html (Libraries: p5.js, p5.sound.js)
sketch.js (Main logic)
ScriptureParticle.js (Particle class)
Serial.js (WebSerial logic)
god5.png (Target image)
MyFont.ttf (Font file)

Important: Due to browser security restrictions on WebSerial, you must run this project on a local server (e.g., VS Code "Live Server" extension, or Python http.server). You cannot run it by simply double-clicking index.html.

Running the Ritual:
Open the hosted URL in a supported browser (Chrome or Edge).
Click the "🔌 CONNECT TRINITY SENSORS" button on the screen.
Select your Arduino port from the popup window.
Touch the book and turn the knob to interact.*

