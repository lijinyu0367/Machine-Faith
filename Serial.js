// Serial.js - Manual WebSerial Class

class Serial {
  constructor() {
    this.port = null;
    this.reader = null;
    this.listeners = {};
    if (!("serial" in navigator)) { console.warn("WebSerial API not supported."); }
  }
  async requestPort() {
    try {
      this.port = await navigator.serial.requestPort();
      await this.port.open({ baudRate: 9600 });
      this.readLoop();
      if(this.listeners["portavailable"]) this.listeners["portavailable"]();
    } catch (error) { console.error("Serial Connection Error:", error); }
  }
  async readLoop() {
    const textDecoder = new TextDecoderStream();
    const inputStream = this.port.readable.pipeThrough(textDecoder);
    this.reader = inputStream.getReader();
    let buffer = "";
    try {
      while (true) {
        const { value, done } = await this.reader.read();
        if (done) break;
        if (value) {
          buffer += value;
          let parts = buffer.split("\n");
          buffer = parts.pop();
          for (let part of parts) {
            if (this.listeners["data"]) this.listeners["data"](part);
          }
        }
      }
    } catch (error) { console.error("Read Error:", error); } 
    finally { this.reader.releaseLock(); }
  }
  on(event, callback) { this.listeners[event] = callback; }
  getPorts() {} open() {}
}