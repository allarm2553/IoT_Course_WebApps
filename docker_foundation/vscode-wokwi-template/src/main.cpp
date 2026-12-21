#include <Arduino.h>

void setup() {
  pinMode(2, OUTPUT);
  Serial.begin(115200);
  Serial.println("LAB 15.1: Docker Foundation Ready! Use install_docker_all_in_one.sh on your Linux/RPi host.");
}

void loop() {
  digitalWrite(2, !digitalRead(2));
  delay(1000);
}
