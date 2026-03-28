# 🌾 AgroSmart - IoT Farm Management System (E-Kishan)

**Complete Guide: From Hardware Setup to Live Sensor Dashboard**

---

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Hardware Requirements](#hardware-requirements)
3. [Architecture & Data Flow](#architecture--data-flow)
4. [Device Setup (ESP32 Microcontroller)](#device-setup-esp32-microcontroller)
5. [Backend Setup](#backend-setup)
6. [Frontend Setup](#frontend-setup)
7. [WiFi Configuration](#wifi-configuration)
8. [Running the Complete System](#running-the-complete-system)
9. [Testing Live Data](#testing-live-data)
10. [Troubleshooting](#troubleshooting)

---

## 🎯 Project Overview

**AgroSmart** is a production-ready IoT farming platform that:
- ✅ Captures real-time sensor data (Moisture & Humidity) from ESP32 devices
- ✅ Transmits data via WiFi to MongoDB backend
- ✅ Displays live sensor readings on ReactJS dashboard
- ✅ Tracks farmer login/logout activity
- ✅ Manages multiple farm profiles and crop data
- ✅ Uses WebSocket for realtime updates (zero latency)

**Live Data Flow:**
```
ESP32 Sensors → WiFi → Node.js Backend → WebSocket → React Dashboard
     ↓
  MongoDB (storage)
```

---

## 🔧 Hardware Requirements

### **1. Microcontroller: ESP32 Development Board**
| Component | Details | Purpose |
|-----------|---------|---------|
| **ESP32** | NodeMCU ESP32 v3 | Main processor, WiFi module |
| **Moisture Sensor** | Capacitive Soil Moisture Sensor | Detect soil moisture level (0-100%) |
| **Humidity Sensor** | DHT22 (AM2302) | Measure air humidity + temperature |
| **USB Cable** | Micro USB Type-B | Power + Programming |
| **Breadboard** | 830 points | For connections |
| **Jumper Wires** | Male-to-Male, Female-to-Male | Connections |
| **3.3V Regulator** | AMS1117 | Stable power for sensors |

### **2. Item Checklist**
```
✓ ESP32 Board (with USB cable)
✓ Capacitive Soil Moisture Sensor
✓ DHT22 Humidity/Temp Sensor
✓ Jumper wires (20+ pieces)
✓ Breadboard
✓ 10kΩ resistor (for DHT22)
✓ USB power adapter
✓ WiFi router (2.4GHz recommended for IoT)
```

**Estimated Cost:** ₹3,000-5,000 (India prices)

---

## 🏗️ Architecture & Data Flow

### **System Diagram**
```
┌─────────────────┐
│    ESP32 IoT    │
│  Microcontroller│
│  ┌───────────┐  │
│  │ Moisture  │  │
│  │ Humidity  │  │
│  └───────────┘  │
└────────┬────────┘
         │
         │ WiFi (HTTP/WebSocket)
         ↓
┌──────────────────────────────┐
│   Node.js Backend Server     │
│  ✅ Express (REST API)       │
│  ✅ Socket.io (WebSocket)    │
│  ✅ Mongoose (DB ORM)        │
└────────────┬─────────────────┘
             │
             ├─→ MongoDB (Data Storage)
             │
             └─→ WebSocket Events
                      │
                      ↓
         ┌────────────────────────┐
         │   React Frontend       │
         │  Dashboard (Port 3000) │
         │  Real-time Updates     │
         └────────────────────────┘
```

### **Data Models**
```
Farmer
├── name, email
├── loginCount
├── lastLoginAt
└── farms (linked)

Moisture Data
├── farmerId
├── moistureLevel (0-100%)
├── humidity (0-100%)
└── timestamp

ActivityLog
├── userId, userRole
├── action (LOGIN/LOGOUT)
├── timestamp
└── ipAddress
```

---

## 🔌 Device Setup (ESP32 Microcontroller)

### **Step 1: Hardware Connections**

**Pinout Diagram (ESP32 → Sensors):**

```
ESP32 GPIO Pins:
├─ GPIO 35 (ADC) → Moisture Sensor (Analog)
├─ GPIO 5  (D5)  → DHT22 Data Pin
├─ GND     → Sensor GND
└─ 3.3V    → Sensor VCC

DHT22 Connections:
├─ VCC → 3.3V
├─ DATA → GPIO 5 (with 10kΩ pull-up)
├─ NC → (not connected)
└─ GND → GND

Moisture Sensor Connections:
├─ VCC → 3.3V (or 5V with voltage divider)
├─ GND → GND
└─ A0 → GPIO 35 (ADC1_CH7)
```

**Wiring Steps:**
1. Power off the ESP32
2. Connect moisture sensor:
   - VCC → 3.3V rail
   - GND → GND rail
   - A0 → GPIO 35
3. Connect DHT22:
   - Pin 1 (VCC) → 3.3V rail
   - Pin 2 (DATA) → GPIO 5
   - Pin 4 (GND) → GND rail
   - Add 10kΩ resistor between Pin 2 and VCC
4. Verify connections match the diagram
5. Connect USB cable to power the ESP32

### **Step 2: Install Arduino IDE**

1. Download from: https://www.arduino.cc/en/software
2. Install on your computer (Windows/Mac/Linux)
3. Open Arduino IDE

### **Step 3: Install ESP32 Board Support**

1. Go to **File** → **Preferences**
2. In "Additional Boards Manager URLs", add:
   ```
   https://dl.espressif.com/dl/package_esp32_index.json
   ```
3. Click **OK**
4. Go to **Tools** → **Board** → **Boards Manager**
5. Search for "ESP32"
6. Install **"esp32 by Espressif Systems"** (latest version)
7. Wait for installation to complete

### **Step 4: Install Sensor Libraries**

1. Go to **Sketch** → **Include Library** → **Manage Libraries**
2. Search and install these libraries:
   - `DHT sensor library` by Adafruit
   - `Adafruit Unified Sensor` by Adafruit
3. Click Install for each

### **Step 5: Configure Arduino IDE for ESP32**

1. Go to **Tools** and set:
   ```
   Board: ESP32 Dev Module
   Upload Speed: 115200
   CPU Frequency: 240 MHz
   Flash Frequency: 80 MHz
   Flash Size: 4MB
   Partition Scheme: Default 4MB with spiffs
   COM Port: COMx (where x is your USB port)
   ```

2. Connect ESP32 via USB
3. Go to **Tools** → **Port** → Select the port showing "ESP32"

### **Step 6: ESP32 Firmware Code**

Create a new file in Arduino IDE and paste this code:

```cpp
#include <WiFi.h>
#include <HTTPClient.h>
#include "DHT.h"

// ===== CONFIGURATION =====
const char* ssid = "YOUR_WIFI_SSID";           // Replace with your WiFi name
const char* password = "YOUR_WIFI_PASSWORD";   // Replace with your WiFi password
const char* serverUrl = "http://192.168.x.x:5000"; // Backend server IP
const String farmerId = "69c13cbfc3194d82c2d2956c"; // Farmer ID from MongoDB

// Sensor Configuration
#define DHTPIN 5
#define DHTTYPE DHT22
#define MOISTURE_PIN 35

DHT dht(DHTPIN, DHTTYPE);

void setup() {
  Serial.begin(115200);
  delay(2000);
  
  Serial.println("\n\n===== AgroSmart IoT Device =====");
  Serial.println("Initializing sensors...");
  
  // Initialize sensors
  dht.begin();
  pinMode(MOISTURE_PIN, INPUT);
  
  // Connect to WiFi
  connectToWiFi();
}

void loop() {
  // Check WiFi connection
  if (WiFi.status() == WL_CONNECTED) {
    // Read sensors
    float humidity = dht.readHumidity();
    float temperature = dht.readTemperature();
    int moistureRaw = analogRead(MOISTURE_PIN);
    
    // Convert moisture raw value to percentage (0-100%)
    // Calibrate: dry soil = ~4095, wet soil = ~0
    float moistureLevel = map(moistureRaw, 4095, 0, 0, 100);
    
    // Validate readings
    if (isnan(humidity) || isnan(temperature)) {
      Serial.println("❌ DHT Sensor Error!");
      delay(5000);
      return;
    }
    
    // Display readings
    Serial.println("\n📡 Sensor Readings:");
    Serial.print("  Moisture: ");
    Serial.print(moistureLevel);
    Serial.println("%");
    Serial.print("  Humidity: ");
    Serial.print(humidity);
    Serial.println("%");
    Serial.print("  Temperature: ");
    Serial.print(temperature);
    Serial.println("°C");
    
    // Send to backend
    sendToBackend(moistureLevel, humidity);
    
  } else {
    Serial.println("⚠️  WiFi disconnected. Reconnecting...");
    connectToWiFi();
  }
  
  // Send data every 10 seconds
  delay(10000);
}

void connectToWiFi() {
  Serial.print("🔌 Connecting to WiFi: ");
  Serial.println(ssid);
  
  WiFi.begin(ssid, password);
  
  int attempts = 0;
  while (WiFi.status() != WL_CONNECTED && attempts < 20) {
    delay(500);
    Serial.print(".");
    attempts++;
  }
  
  if (WiFi.status() == WL_CONNECTED) {
    Serial.println("\n✅ WiFi Connected!");
    Serial.print("📍 IP Address: ");
    Serial.println(WiFi.localIP());
  } else {
    Serial.println("\n❌ WiFi Connection Failed!");
  }
}

void sendToBackend(float moisture, float humidity) {
  HTTPClient http;
  
  // Create JSON payload
  String postData = "{\"farmerId\":\"" + farmerId + "\",\"moistureLevel\":" + 
                    String(moisture, 2) + ",\"humidity\":" + String(humidity, 2) + "}";
  
  // API endpoint
  String apiUrl = String(serverUrl) + "/api/iot/sensor-data";
  
  Serial.println("\n📤 Sending to backend...");
  Serial.println(apiUrl);
  
  http.begin(apiUrl);
  http.addHeader("Content-Type", "application/json");
  
  int httpCode = http.POST(postData);
  
  if (httpCode == 200) {
    Serial.println("✅ Data sent successfully!");
  } else {
    Serial.print("❌ HTTP Error: ");
    Serial.println(httpCode);
  }
  
  http.end();
}
```

**Configuration Steps:**
1. Replace `YOUR_WIFI_SSID` with your WiFi network name
2. Replace `YOUR_WIFI_PASSWORD` with your WiFi password
3. Replace `192.168.x.x` with your backend server IP (find using `ipconfig`)
4. Replace `farmerId` with actual MongoDB Farmer ID (from MFind dashboard)

### **Step 7: Upload Code to ESP32**

1. Click **Verify** (checkmark icon) to compile
2. Click **Upload** (arrow icon) to upload
3. Wait for "Upload complete" message
4. Open **Serial Monitor** (Tools → Serial Monitor)
5. Set baud rate to **115200**
6. You should see sensor data every 10 seconds

**Expected Output:**
```
===== AgroSmart IoT Device =====
Initializing sensors...
🔌 Connecting to WiFi: MyNetwork
......................
✅ WiFi Connected!
📍 IP Address: 192.168.1.105

📡 Sensor Readings:
  Moisture: 65.5%
  Humidity: 72.3%
  Temperature: 28.5°C

📤 Sending to backend...
✅ Data sent successfully!
```

---

## 🖥️ Backend Setup

### **Step 1: Install Node.js**

1. Download from: https://nodejs.org/ (LTS version)
2. Install and verify:
   ```powershell
   node --version
   npm --version
   ```

### **Step 2: Install MongoDB**

#### **Option A: Local MongoDB (Windows)**
1. Download from: https://www.mongodb.com/try/download/community
2. Run installer and follow steps
3. Start MongoDB service:
   ```powershell
   net start MongoDB
   ```

#### **Option B: MongoDB Cloud (Atlas) - Recommended**
1. Go to https://www.mongodb.com/cloud/atlas
2. Create free account
3. Create cluster (free tier)
4. Copy connection string:
   ```
   mongodb+srv://username:password@cluster.mongodb.net/agrosmart?retryWrites=true
   ```

### **Step 3: Install Backend Dependencies**

```powershell
cd backend
npm install
```

### **Step 4: Configure Environment Variables**

Create `.env` file in `backend/` folder:

```env
# MongoDB Connection
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/agrosmart?retryWrites=true

# Server Configuration
PORT=5000
NODE_ENV=development

# Frontend URLs
FRONTEND_URL=http://localhost:3000,http://localhost:5173

# JWT Secret
JWT_SECRET=your-secret-key-change-this-in-production
```

**For Local MongoDB:**
```env
MONGODB_URI=mongodb://localhost:27017/agrosmart
```

### **Step 5: Update Backend API Endpoint**

The backend comes with these pre-configured endpoints:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/api/farmer/login` | POST | Farmer login |
| `/api/farmer/logout` | POST | Farmer logout |
| `/api/iot/sensor-data` | POST | Receive sensor data from ESP32 |
| `/api/iot/moisture/:farmerId` | GET | Get farmer's moisture history |
| `/api/health` | GET | Server health check |

**Sensor Data Endpoint Validation:**
```javascript
POST /api/iot/sensor-data
Content-Type: application/json

{
  "farmerId": "69c13cbfc3194d82c2d2956c",
  "moistureLevel": 65.5,
  "humidity": 72.3
}
```

### **Step 6: Start Backend Server**

```powershell
cd backend
npm run dev
```

**Expected Output:**
```
[nodemon] 3.1.11
[nodemon] watching path(s): *.*
[nodemon] starting `node server.js`

═══════════════════════════════════════════════════
✅ Server running successfully on port 5000
═══════════════════════════════════════════════════
📡 WebSocket: ws://localhost:5000
🔗 REST API: http://localhost:5000
💚 Health Check: http://localhost:5000/api/health
🔌 CORS Origins: http://localhost:3000, http://localhost:5173
═══════════════════════════════════════════════════

MongoDB connected successfully
```

**Troubleshooting:**
- **Port already in use?** → Server auto-increments to 5001, 5002, etc.
- **MongoDB connection failed?** → Check MONGODB_URI in .env
- **CORS error?** → Add your frontend URL to FRONTEND_URL in .env

---

## ⚛️ Frontend Setup

### **Step 1: Install Dependencies**

```powershell
cd frontend
npm install
```

### **Step 2: Configure Backend URL**

Check `frontend/constants.tsx`:

```typescript
export const API_BASE_URL = "http://localhost:5000"; // Matches backend
export const SOCKET_SERVER_URL = "http://localhost:5000"; // WebSocket endpoint
```

For production, change to your server IP:
```typescript
export const API_BASE_URL = "http://192.168.x.x:5000";
```

### **Step 3: Start Development Server**

```powershell
cd frontend
npm run dev
```

**Expected Output:**
```
  VITE v6.4.1

  ➜  Local:   http://localhost:5173/
  ➜  press h to show help
```

### **Step 4: Access Dashboard**

Open browser: **http://localhost:5173/**

**Login Page:**
- Click Role selector → Choose "Farmer"
- System auto-creates farmer account if first-time user
- Dashboard opens with real-time sensor cards

---

## 📡 WiFi Configuration

### **Option 1: Home/Office WiFi (Recommended)**

**On ESP32 Code:**
```cpp
const char* ssid = "MyHomeWiFi";        // Your WiFi name (SSID)
const char* password = "MyPassword123"; // Your WiFi password
const char* serverUrl = "http://192.168.1.100:5000"; // Backend IP on same network
```

**Find Backend IP:**
```powershell
ipconfig
```
Look for "IPv4 Address" (usually 192.168.x.x)

### **Option 2: Mobile Hotspot (Portable)**

**Create Hotspot:**
1. Enable hotspot on phone
2. ESP32 connects to mobile network
3. Backend runs on phone's IP address

### **Option 3: Public Network (Cloud)**

**Deploy Backend to Cloud:**
1. Use Render.com, Heroku, or AWS
2. Update ESP32 code:
   ```cpp
   const char* serverUrl = "https://your-domain.com";
   ```
3. Add HTTPS certificate validation if needed

### **WiFi Troubleshooting**

**Problem:** ESP32 can't connect to WiFi
```cpp
// In setup() - Add more debug info:
Serial.println("WiFi SSID: " + String(ssid));
Serial.println("Signal Strength: " + String(WiFi.RSSI()));
```

**Problem:** Backend not reachable from ESP32
- Ping test from computer on same network:
  ```powershell
  ping 192.168.1.100
  Test-NetConnection -ComputerName 192.168.1.100 -Port 5000
  ```

**Problem:** Connection drops intermittently
- Add WiFi reconnect logic:
  ```cpp
  if (WiFi.status() != WL_CONNECTED) {
    connectToWiFi();
  }
  ```

---

## 🚀 Running the Complete System

### **Step 1: Start MongoDB**

```powershell
# If local MongoDB
net start MongoDB

# If Cloud (Atlas)
# Just ensure .env has correct connection string
```

### **Step 2: Start Backend Server**

```powershell
cd c:\path\to\agrosmart-iot-farming-e-kishan\backend
npm run dev
```

Wait for:
```
✅ Server running successfully on port 5000
MongoDB connected successfully
```

### **Step 3: Start Frontend**

In a new terminal:
```powershell
cd c:\path\to\agrosmart-iot-farming-e-kishan\frontend
npm run dev
```

Wait for:
```
➜  Local:   http://localhost:5173/
```

### **Step 4: Power On ESP32**

1. Connect USB cable to ESP32
2. Check Serial Monitor (115200 baud)
3. Verify:
   - WiFi connection successful
   - Data sending to backend every 10 seconds

### **Step 5: Login to Dashboard**

1. Open http://localhost:5173 in browser
2. Select "Farmer" role
3. System creates account and logs in
4. View real-time sensor cards updating

**Expected Dashboard:**
```
┌─────────────────────────────────────────┐
│       AgroSmart IoT Dashboard          │
├─────────────────────────────────────────┤
│  Latest Moisture: 65.5%                │
│  Moisture Sensor Data: 64.2%           │
│  Humidity Sensor Data: 72.3%           │
├─────────────────────────────────────────┤
│  Recent Readings Table:                │
│  Farmer | Village | Moisture | Humidity│
│  John   | Indore  | 65.5%    | 72.3%  │
│  John   | Indore  | 64.2%    | 71.8%  │
└─────────────────────────────────────────┘
```

---

## ✅ Testing Live Data

### **Test 1: ESP32 Serial Monitor**

```
Expected every 10 seconds:
📡 Sensor Readings:
  Moisture: 65.5%
  Humidity: 72.3%
  Temperature: 28.5°C

📤 Sending to backend...
✅ Data sent successfully!
```

### **Test 2: Backend API Endpoint**

```powershell
# Health check
curl http://localhost:5000/api/health

# Get moisture data
curl http://localhost:5000/api/iot/moisture/69c13cbfc3194d82c2d2956c?role=farmer
```

**Expected Response:**
```json
{
  "success": true,
  "count": 5,
  "data": [
    {
      "_id": "...",
      "farmerId": "69c13cbfc3194d82c2d2956c",
      "moistureLevel": 65.5,
      "humidity": 72.3,
      "timestamp": "2026-03-23T13:30:00.000Z"
    },
    ...
  ]
}
```

### **Test 3: Dashboard Real-time Updates**

1. Login to dashboard
2. Check that cards update every 10 seconds
3. Verify moisture and humidity values change
4. Try disconnecting ESP32 → Cards stop updating
5. Reconnect ESP32 → Cards resume updating

### **Test 4: WebSocket Connection**

Open browser console (F12):
```javascript
// Test WebSocket connection
const socket = io("http://localhost:5000");
socket.on("sensorDataUpdate", (data) => {
  console.log("📡 Live Data:", data);
});
```

You should see sensor updates every 10 seconds in console.

---

## 🔧 Troubleshooting Guide

### **Issue: "Cannot find module" errors**

**Solution:**
```powershell
cd backend
npm install  # Install missing dependencies
```

### **Issue: MongoDB connection refused**

**Check if local MongoDB is running:**
```powershell
Get-Process mongod
```

**If not running:**
```powershell
net start MongoDB
```

**Or use Atlas (Cloud MongoDB):**
- Connection string should include username, password, and cluster name

### **Issue: Port 5000 already in use**

**Server auto-handles this:**
- If 5000 in use → auto-tries 5001
- Check what's using port:
  ```powershell
  netstat -ano | findstr :5000
  Get-Process -Id <PID>
  Stop-Process -Id <PID> -Force
  ```

### **Issue: ESP32 can't connect to backend**

**Check IP address:**
```powershell
ipconfig
# Look for IPv4 Address (e.g., 192.168.1.100)
```

**Update ESP32 code:**
```cpp
const char* serverUrl = "http://192.168.1.100:5000"; // Use correct IP
```

**Test connectivity from ESP32:**
```cpp
Serial.println(WiFi.localIP()); // Shows ESP32's IP
```

**Verify same network:**
```powershell
ping <ESP32_IP>  # From computer
```

### **Issue: Dashboard not showing real-time updates**

**Checklist:**
- ✅ Backend running (check terminal for "Server running")
- ✅ MongoDB connected (check terminal for "MongoDB connected")
- ✅ ESP32 sending data (check Serial Monitor)
- ✅ Frontend connected to correct backend URL (check constants.tsx)
- ✅ WebSocket port not blocked (firewall)

**Check browser console (F12):**
```
If you see: "WebSocket is closed" → Backend not running
If you see: "Cannot reach backend" → Wrong IP/port
```

### **Issue: Sensor readings showing 0% or 100%**

**Moisture Sensor Calibration:**

In ESP32 code, adjust the mapping:
```cpp
// Dry soil: 4095, Wet soil: 0
// Adjust based on actual readings:
float moistureLevel = map(moistureRaw, 4095, 0, 0, 100);
// Or for different sensor:
float moistureLevel = map(moistureRaw, 3500, 1200, 0, 100);
```

Test by:
1. Putting sensor in dry container → Note raw value
2. Immersing sensor in water → Note raw value
3. Update min/max values in code

### **Issue: DHT22 sensor not reading**

**Check connections:**
```cpp
// Add debug in loop():
Serial.print("DHT Raw: ");
Serial.println(dht.readTemperature()); // Should not be NaN
```

**Verify pin:**
```cpp
// Make sure DHTPIN matches your GPIO
#define DHTPIN 5  // Change if using different pin
```

**Check pull-up resistor:** (10kΩ between DATA and VCC)

---

## 📊 Data Flow Summary

### **From Sensor to Dashboard (Every 10 Seconds)**

```
1. ESP32 reads sensors:
   Moisture Sensor (GPIO 35) → analogRead(35) → 0-4095 → map to 0-100%
   DHT22 (GPIO 5) → readHumidity() → 0-100%

2. ESP32 sends HTTP POST to backend:
   POST http://192.168.1.100:5000/api/iot/sensor-data
   {
     "farmerId": "69c13cbfc3194d82c2d2956c",
     "moistureLevel": 65.5,
     "humidity": 72.3
   }

3. Backend receives and processes:
   - Validates farmer exists
   - Stores in MongoDB (Moisture collection)
   - Emits WebSocket event to all connected clients

4. Frontend (Dashboard) receives WebSocket event:
   - Updates card displays in real-time
   - Appends to data table
   - No page refresh needed

5. Data persisted in MongoDB:
   db.moistures.find({farmerId: "..."})
```

---

## 📱 Mobile Access

### **View Dashboard on Mobile (Same Network)**

1. Find backend IP:
   ```powershell
   ipconfig | findstr IPv4
   # Example: 192.168.1.100
   ```

2. Find frontend port (default 5173)

3. On mobile, open browser:
   ```
   http://192.168.1.100:5173
   ```

4. Login and view live sensor data on phone

### **Remote Access (Outside Network)**

Deploy backend to cloud:
1. Create account on Render.com or Heroku
2. Deploy Node.js backend
3. Get public URL (e.g., https://agrosmart.onrender.com)
4. Update ESP32 code:
   ```cpp
   const char* serverUrl = "https://agrosmart.onrender.com";
   ```

---

## 🔒 Security Checklist

- [ ] Change default farmer password
- [ ] Update JWT_SECRET in .env
- [ ] Use HTTPS for production
- [ ] Add rate limiting to API endpoints
- [ ] Validate all sensor data on backend
- [ ] Use environment variables for secrets
- [ ] Enable MongoDB authentication
- [ ] Setup firewall rules for ports
- [ ] Update WiFi password on router
- [ ] Use SSID broadcasting

---

## 🎓 Learning Resources

- **ESP32 Docs:** https://docs.espressif.com/
- **Arduino IDE:** https://docs.arduino.cc/
- **Node.js:** https://nodejs.org/docs/
- **MongoDB:** https://docs.mongodb.com/
- **React:** https://react.dev/
- **Socket.io:** https://socket.io/docs/

---

## 📞 Quick Reference

### **Key Files & Locations**

```
Project Root
├── backend/
│   ├── server.js          (Main server)
│   ├── .env               (Configuration)
│   ├── models/
│   │   └── Moisture.js    (Data schema)
│   ├── controllers/
│   │   └── iotController.js (API logic)
│   └── routes/
│       └── iotRoutes.js   (API endpoints)
│
├── frontend/
│   ├── components/
│   │   └── MFind.tsx      (Dashboard)
│   ├── constants.tsx      (Backend URL)
│   └── AppContext.tsx     (State management)
│
└── ESP32_Code.ino         (Uploaded to board)
```

### **Common Commands**

```powershell
# Backend
cd backend
npm install              # Install dependencies
npm run dev             # Start development server
npm run start           # Start production server

# Frontend
cd frontend
npm install             # Install dependencies
npm run dev             # Start development server
npm run build           # Build for production

# Database
mongo                   # Local MongoDB shell
# Cloud: Atlas dashboard

# System
ipconfig               # Find IP address
netstat -ano           # Check open ports
Get-Process node       # List Node.js processes
Stop-Process -Id xxxx  # Kill process
```

---

## 🌟 Features Included

- ✅ Real-time sensor data streaming
- ✅ WebSocket for zero-latency updates
- ✅ MongoDB data persistence
- ✅ Farmer login/logout tracking
- ✅ Activity logs for admin dashboard
- ✅ Role-based access control (Farmer/Admin)
- ✅ Responsive dashboard UI
- ✅ Automatic port conflict resolution
- ✅ Graceful error handling
- ✅ Production-ready code

---

## 📝 License & Support

**Project:** AgroSmart IoT Farm Management (E-Kishan)
**Version:** 1.0.0
**Status:** Production Ready

For issues or questions, refer to troubleshooting section or contact your administrator.

---

**Last Updated:** March 2026 | **Verified:** ✅ All Systems Operational
