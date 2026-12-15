# User Manual: SmartGate Reception Robot and Chaiyaphum Technical College Website

---

## Part 1 — ThinkBot (SmartGate) Reception Robot

### 1.1 Controls and Components

- **Top panel:**
  - **USB-C port (left):** Used for charging the battery *(no charging/full-charge indicator LED on the unit)*.
  - **Red rocker switch (center):** Powers the robot on and off.
  - **Small black push button (right):** Press to make the robot start listening (`Listening...`).
- **Front panel:** Color LCD screen, camera, microphone, and speaker.

### 1.2 Powering On and Connecting to Wi-Fi

1. **Turn on the red switch** on top — the screen lights up and automatically connects to Wi-Fi (`Connect to CTC-WIFI...` or an open Wi-Fi network without a password).
2. **Wait for the Wi-Fi connection to complete** — once connected, the screen shows the Wi-Fi signal icon and current time.
   - *(If no saved network is found, the screen enters `Wi-Fi Config` mode and displays the `Xiaozhi-SKR-8F21` hotspot and `http://192.168.4.1` for Wi-Fi setup.)*

### 1.3 Talking with the Robot

1. **Press the small black button on top** once — the screen switches to `Listening...`.
2. **Speak your question**, for example: "What programs are available?" or "How do I apply?".
3. The robot **responds with voice** and displays the answer text on screen (`Speaking...`), supporting interactive conversation.
4. While the robot is speaking (`Speaking...`), you can **press the small black button** to interrupt and ask a new question right away.

### 1.4 Powering Off and Precautions

- **Powering off:** Flip the red switch on top back to the off position.
- **Precautions:** **Keep away from water and moisture.** Do not let water contact the body, speaker, microphone, screen, or USB-C charging port.
- *Note:* This robot unit is for voice Q&A only and does not include relay-based electrical device switching.

### 1.5 Basic Troubleshooting

| Symptom | Solution |
|---------|----------|
| Robot not responding / screen frozen | Check the Wi-Fi connection, or toggle the red power switch off and on |
| No audio output | Verify the screen shows `Speaking...` and try asking again |
| Battery drained / will not power on | Charge via the top-left USB-C port (there is no charging indicator light) |
| Cannot connect to Wi-Fi | Check Wi-Fi availability, or connect to the hotspot shown on screen and open `http://192.168.4.1` |

### 1.6 Hardware Information

- **Control board:** ESP32-S3
- **Body:** ThinkBot
- **Developed by:** Electronics and Mechatronics Department, Chaiyaphum Technical College

---

## Part 2 — College Website

The website is accessible via the screen on the robot, or by scanning the QR Code displayed on the robot.

---

### 2.1 Home Page (`/`)

Provides an overview of the college, including:
- College introduction video
- Number of seats available for the current academic year
- Programs offered (Vocational Certificate / Higher Vocational Certificate)
- Social media links (Facebook, LINE, YouTube, TikTok)

---

### 2.2 Programs Page (`/programs`)

Lists all programs offered by the college. Tap any program to view details such as photos, subjects covered, and career paths.

---

### 2.3 "Which Program Suits Me?" Quiz (`/quiz`)

Answer **7 questions** to receive a personalized program recommendation.

**How to use:**
1. Select an answer for each question.
2. Press **Submit**.
3. The system displays the best-matching programs with descriptions.
4. Press **Apply Now** to proceed with enrollment.

---

### 2.4 Admission Page (`/admission`)

Displays enrollment information for the current academic year, including:
- Number of seats for Vocational and Higher Vocational levels
- Application rounds and schedule
- Eligibility requirements
- Required documents

**Online Application:**
Press the **"Apply Online"** button to be directed to the Office of the Vocational Education Commission (OVEC) application portal. Select Chaiyaphum Technical College from the list.

---

### 2.5 Application Form (`/admission/apply`)

Fill in personal details to express interest. Staff will follow up by contact.

---

### 2.6 Voice Chat (`/voice-chat`)

Chat with the AI assistant using your voice directly from the browser.

**How to use:**
1. Press the microphone button (or the button on the robot).
2. Ask your question.
3. The AI responds with both text and voice.

> Works on browsers that support the Web Speech API (Chrome / Edge recommended).

---

### 2.7 Teachers and Staff Page (`/teachers`)

Lists teachers and staff organized by department.

---

### 2.8 Achievements Page (`/achievements`)

Showcases awards, achievements, and notable accomplishments of students and staff.

---

### 2.9 News Page (`/news`)

Latest news and events from the college.

---

### 2.10 Contact Page (`/contact`)

| Channel | Details |
|---------|---------|
| Phone | See website |
| Email | See website |
| Facebook | Chaiyaphum Technical College |
| LINE OA | See website |
| YouTube | See website |
| Official Website | ccollege.ac.th |

---

### 2.11 Admin System (`/admin`) — Staff Only

**How to log in:**
1. Open `/admin/login` in a browser.
2. Enter the password provided by the system administrator.
3. Press **Login**.

**Features:**
- View all applicant records with statistics
- Export data as **PDF** (🖨️ Export PDF button)
- Export data as **Excel/CSV** (Download Excel button)
- Log out when finished

---

## Part 3 — Additional Information

### Technologies Used

| Component | Technology |
|-----------|-----------|
| Website | Next.js + Tailwind CSS |
| AI Chatbot | Ollama + Qwen3:8b |
| Database | MariaDB |
| Text-to-Speech | Python TTS Service |
| Tunnel | Tailscale |

### Developed By

Student project, Computer and Digital Technology Department  
Chaiyaphum Technical College, Academic Year 2025–2026
