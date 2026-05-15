/*
 * CarePal — ESP32 Firmware
 *
 * Libraries to install via Arduino IDE Library Manager:
 *   - ArduinoJson       by Benoit Blanchon   (v6.x)
 *   - Adafruit NeoPixel by Adafruit
 *   - Adafruit SSD1306  by Adafruit
 *   - Adafruit GFX      by Adafruit
 *   - DHT sensor library by Adafruit
 *
 * Board: "ESP32 Dev Module" (install via Boards Manager: esp32 by Espressif)
 */

#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>
#include <Adafruit_NeoPixel.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_GFX.h>
#include <DHT.h>
#include <Wire.h>

// ── USER CONFIG — edit these before uploading ──────────────────────
const char* WIFI_SSID  = "YOUR_WIFI_SSID";
const char* WIFI_PASS  = "YOUR_WIFI_PASSWORD";
const char* PC_IP      = "192.168.1.100";  // Run ipconfig in CMD to find your PC's IPv4
// ──────────────────────────────────────────────────────────────────

// ── Pin map ────────────────────────────────────────────────────────
#define PIN_DHT        4
#define PIN_LED        5
#define PIN_SDA        21
#define PIN_SCL        22
#define PIN_PIR        27
#define PIN_LDR        34   // analog
#define PIN_SOUND      35   // analog
#define PIN_BUZZER     18
#define PIN_BTN1       14   // session start/stop
#define PIN_BTN2       12   // break / breathing / long-press = overwhelmed

// ── Hardware constants ─────────────────────────────────────────────
#define LED_COUNT      8
#define OLED_W         128
#define OLED_H         64
#define OLED_ADDR      0x3C
#define DHT_TYPE       DHT11

// ── Timing ────────────────────────────────────────────────────────
#define SENSOR_POST_MS  5000
#define STATE_POLL_MS   3000
#define BREATHE_STEP_MS 25
#define LONG_PRESS_MS   3000

// ── Objects ───────────────────────────────────────────────────────
Adafruit_NeoPixel strip(LED_COUNT, PIN_LED, NEO_GRB + NEO_KHZ800);
Adafruit_SSD1306  display(OLED_W, OLED_H, &Wire, -1);
DHT               dht(PIN_DHT, DHT_TYPE);

// ── Sensor snapshot ───────────────────────────────────────────────
struct Sensors {
  float   temp      = 0;
  float   humidity  = 0;
  int     light     = 0;
  int     noise     = 0;
  bool    presence  = false;
  bool    btn1      = false;
  bool    btn2      = false;
  bool    btn2Long  = false;
};

// ── Device state (received from React app) ────────────────────────
struct DevState {
  uint8_t r         = 77;
  uint8_t g         = 139;
  uint8_t b         = 110;
  char    line1[20] = "CarePal";
  char    line2[20] = "Ready";
  char    buzzer[12]= "none";
  char    prevBuzzer[12] = "none";
  bool    breathing = false;
  bool    session   = false;
  char    time[10]  = "";
};

Sensors  s;
DevState d;

// ── Button state ──────────────────────────────────────────────────
bool     btn1Down      = false;
bool     btn2Down      = false;
bool     btn2LongFired = false;
uint32_t btn1PressAt   = 0;
uint32_t btn2PressAt   = 0;

// ── Breathing animation ───────────────────────────────────────────
float    breatheVal  = 0.0;
bool     breatheUp   = true;
uint32_t lastBreathe = 0;

// ── Timing trackers ───────────────────────────────────────────────
uint32_t lastPost    = 0;
uint32_t lastPoll    = 0;

// ─────────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);

  pinMode(PIN_PIR,    INPUT);
  pinMode(PIN_BTN1,   INPUT_PULLUP);
  pinMode(PIN_BTN2,   INPUT_PULLUP);
  pinMode(PIN_BUZZER, OUTPUT);

  strip.begin();
  strip.setBrightness(100);
  setAllLEDs(77, 139, 110);

  Wire.begin(PIN_SDA, PIN_SCL);
  if (!display.begin(SSD1306_SWITCHCAPVCC, OLED_ADDR)) {
    Serial.println("OLED not found — check wiring");
  }
  oledSplash();
  dht.begin();

  connectWiFi();
}

void loop() {
  uint32_t now = millis();

  readButtons(now);
  readSensors();

  if (now - lastPost >= SENSOR_POST_MS) {
    postSensors();
    lastPost = now;
    // Clear one-shot button events after posting
    s.btn1     = false;
    s.btn2     = false;
    s.btn2Long = false;
  }

  if (now - lastPoll >= STATE_POLL_MS) {
    pollState();
    lastPoll = now;
    applyState();
  }

  if (d.breathing) animateBreathe(now);

  delay(15);
}

// ── WiFi ──────────────────────────────────────────────────────────
void connectWiFi() {
  oledMsg("Connecting...", WIFI_SSID);
  WiFi.begin(WIFI_SSID, WIFI_PASS);

  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 40) {
    delay(500);
    Serial.print(".");
    attempts++;
  }

  if (WiFi.status() == WL_CONNECTED) {
    Serial.printf("\nWiFi connected: %s\n", WiFi.localIP().toString().c_str());
    oledMsg("Connected", WiFi.localIP().toString().c_str());
    tone(PIN_BUZZER, 1047, 120); delay(160);
    tone(PIN_BUZZER, 1319, 120); delay(160);
    noTone(PIN_BUZZER);
    delay(1200);
  } else {
    Serial.println("\nWiFi failed — running offline");
    oledMsg("No WiFi", "Offline mode");
    tone(PIN_BUZZER, 300, 500);
    delay(600);
    noTone(PIN_BUZZER);
  }
}

// ── Sensor reading ────────────────────────────────────────────────
void readSensors() {
  float t = dht.readTemperature();
  float h = dht.readHumidity();
  if (!isnan(t)) s.temp     = t;
  if (!isnan(h)) s.humidity = h;

  // LDR: high raw = dark → invert to 0–100 (100 = bright)
  int rawLight = analogRead(PIN_LDR);
  s.light = constrain(map(rawLight, 0, 4095, 100, 0), 0, 100);

  // Sound: map to 0–100
  int rawSound = analogRead(PIN_SOUND);
  s.noise = constrain(map(rawSound, 0, 4095, 0, 100), 0, 100);

  s.presence = (digitalRead(PIN_PIR) == HIGH);
}

// ── Button debounce + long press ──────────────────────────────────
void readButtons(uint32_t now) {
  bool b1 = (digitalRead(PIN_BTN1) == LOW);
  bool b2 = (digitalRead(PIN_BTN2) == LOW);

  // Button 1 — single press rising edge
  if (b1 && !btn1Down) {
    btn1Down    = true;
    btn1PressAt = now;
  }
  if (!b1 && btn1Down) {
    s.btn1  = true;
    btn1Down = false;
  }

  // Button 2 — rising edge for single, long press detection
  if (b2 && !btn2Down) {
    btn2Down      = true;
    btn2PressAt   = now;
    btn2LongFired = false;
  }
  if (b2 && btn2Down && !btn2LongFired) {
    if (now - btn2PressAt >= LONG_PRESS_MS) {
      btn2LongFired = true;
      s.btn2Long    = true;
      // Visual feedback: flash red
      for (int i = 0; i < 3; i++) {
        setAllLEDs(168, 84, 112); delay(80);
        setAllLEDs(0, 0, 0);     delay(80);
      }
      tone(PIN_BUZZER, 440, 300); delay(350); noTone(PIN_BUZZER);
    }
  }
  if (!b2 && btn2Down) {
    if (!btn2LongFired) s.btn2 = true;
    btn2Down = false;
  }
}

// ── HTTP POST sensor data ─────────────────────────────────────────
void postSensors() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  String url = String("http://") + PC_IP + "/CareBot/api/sensor.php";
  http.begin(url);
  http.addHeader("Content-Type", "application/json");
  http.setTimeout(3000);

  StaticJsonDocument<256> doc;
  doc["temp"]     = s.temp;
  doc["humidity"] = s.humidity;
  doc["light"]    = s.light;
  doc["noise"]    = s.noise;
  doc["presence"] = s.presence;
  doc["btn1"]     = s.btn1;
  doc["btn2"]     = s.btn2;
  doc["btn2_long"]= s.btn2Long;

  String body;
  serializeJson(doc, body);

  int code = http.POST(body);
  if (code != 200) Serial.printf("POST failed: %d\n", code);
  http.end();
}

// ── HTTP GET state ────────────────────────────────────────────────
void pollState() {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  String url = String("http://") + PC_IP + "/CareBot/api/state.php";
  http.begin(url);
  http.setTimeout(3000);

  int code = http.GET();
  if (code == 200) {
    String payload = http.getString();
    StaticJsonDocument<384> doc;
    if (!deserializeJson(doc, payload)) {
      d.r        = doc["r"] | 77;
      d.g        = doc["g"] | 139;
      d.b        = doc["b"] | 110;
      d.breathing= doc["breathing"] | false;
      d.session  = doc["session"]   | false;
      strlcpy(d.line1,  doc["line1"]  | "CarePal", sizeof(d.line1));
      strlcpy(d.line2,  doc["line2"]  | "Ready",   sizeof(d.line2));
      strlcpy(d.time,   doc["time"]   | "",         sizeof(d.time));

      // Only fire buzzer on transition (command must change)
      const char* newBuzzer = doc["buzzer"] | "none";
      if (strcmp(newBuzzer, d.prevBuzzer) != 0) {
        strlcpy(d.buzzer, newBuzzer, sizeof(d.buzzer));
        strlcpy(d.prevBuzzer, newBuzzer, sizeof(d.prevBuzzer));
      } else {
        strlcpy(d.buzzer, "none", sizeof(d.buzzer));
      }
    }
  }
  http.end();
}

// ── Apply state to hardware ───────────────────────────────────────
void applyState() {
  if (!d.breathing) {
    setAllLEDs(d.r, d.g, d.b);
  }

  updateOLED();

  // Buzzer — fire once on command change
  if      (strcmp(d.buzzer, "break")    == 0) buzzerBreak();
  else if (strcmp(d.buzzer, "pomodoro") == 0) buzzerPomodoro();
  else if (strcmp(d.buzzer, "alert")    == 0) buzzerAlert();
}

// ── LED helpers ───────────────────────────────────────────────────
void setAllLEDs(uint8_t r, uint8_t g, uint8_t b) {
  strip.fill(strip.Color(r, g, b));
  strip.show();
}

// ── Breathing animation ───────────────────────────────────────────
void animateBreathe(uint32_t now) {
  if (now - lastBreathe < BREATHE_STEP_MS) return;
  lastBreathe = now;

  breatheVal += breatheUp ? 0.012 : -0.012;
  if (breatheVal >= 1.0) { breatheVal = 1.0; breatheUp = false; }
  if (breatheVal <= 0.0) { breatheVal = 0.0; breatheUp = true;  }

  // Soft blue-white breath
  uint8_t r = (uint8_t)(35  * breatheVal);
  uint8_t g = (uint8_t)(55  * breatheVal);
  uint8_t b = (uint8_t)(160 * (0.25 + 0.75 * breatheVal));
  setAllLEDs(r, g, b);
}

// ── OLED ──────────────────────────────────────────────────────────
void oledSplash() {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(12, 10);
  display.println("CarePal");
  display.setTextSize(1);
  display.setCursor(28, 40);
  display.println("Starting...");
  display.display();
}

void oledMsg(const char* top, const char* bottom) {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 8);
  display.println(top);
  display.setCursor(0, 28);
  display.println(bottom);
  display.display();
}

void updateOLED() {
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  // Line 1 — emotion label (larger)
  display.setTextSize(2);
  display.setCursor(0, 2);
  display.println(d.line1);

  // Divider
  display.drawFastHLine(0, 26, OLED_W, SSD1306_WHITE);

  // Line 2 — context
  display.setTextSize(1);
  display.setCursor(0, 32);
  display.println(d.line2);

  // Session timer (bottom row)
  if (d.session && strlen(d.time) > 0) {
    display.setCursor(0, 52);
    display.println(d.time);
  }

  // Presence dot (top-right corner)
  if (s.presence) {
    display.fillCircle(122, 5, 4, SSD1306_WHITE);
  }

  display.display();
}

// ── Buzzer patterns ───────────────────────────────────────────────
void buzzerBreak() {
  // 3 short ascending beeps
  for (int i = 0; i < 3; i++) {
    tone(PIN_BUZZER, 700 + i * 150, 100);
    delay(160);
  }
  noTone(PIN_BUZZER);
}

void buzzerPomodoro() {
  // 3-note ascending chime
  int notes[] = { 523, 659, 784 };
  int durs[]  = { 150, 150, 250 };
  for (int i = 0; i < 3; i++) {
    tone(PIN_BUZZER, notes[i], durs[i]);
    delay(durs[i] + 50);
  }
  noTone(PIN_BUZZER);
}

void buzzerAlert() {
  // Double low pulse (overwhelmed / emergency)
  tone(PIN_BUZZER, 350, 350); delay(420);
  tone(PIN_BUZZER, 350, 350); delay(420);
  noTone(PIN_BUZZER);
}
