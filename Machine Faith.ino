#include <CapacitiveSensor.h>

CapacitiveSensor cs_2_4 = CapacitiveSensor(4, 2); 

const int KNOB_PIN = A0; 
const int LDR_PIN = A1;  

void setup() {
  cs_2_4.set_CS_AutocaL_Millis(0xFFFFFFFF); 
  Serial.begin(9600);
}

void loop() {
  long touchVal = cs_2_4.capacitiveSensor(30);
  int knobVal = analogRead(KNOB_PIN); // 0 - 1023
  int ldrVal = analogRead(LDR_PIN);   // 0 - 1023
  
  Serial.print("{\"touch\":");
  Serial.print(touchVal);
  
  Serial.print(", \"knob\":");
  Serial.print(knobVal);
  
  Serial.print(", \"ldr\":");
  Serial.print(ldrVal);
  
  Serial.println("}");

  delay(50); 
}