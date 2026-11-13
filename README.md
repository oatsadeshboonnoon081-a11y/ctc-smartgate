# 🎓 CTC SmartGate — เว็บประชาสัมพันธ์และรับสมัคร วิทยาลัยเทคนิคชัยภูมิ

เว็บไซต์ประชาสัมพันธ์และรับสมัครนักเรียน นักศึกษา วิทยาลัยเทคนิคชัยภูมิ
พร้อมผู้ช่วย AI **"น้องเทคนิค" 🤖** ที่ตอบคำถามได้ทั้งแบบพิมพ์และคุยด้วยเสียงภาษาไทย

- 🌐 ลิงก์สาธารณะ: <https://ctc-smartgate.tailb04455.ts.net>
- 🏆 ส่งประกวดสิ่งประดิษฐ์ของคนรุ่นใหม่ ปีการศึกษา 2569 ประเภทที่ 7 หุ่นยนต์ประชาสัมพันธ์อัจฉริยะ (เปิดเว็บบนแท็บเล็ต)
- 👨‍💻 พัฒนาโดยแผนกวิชาเทคโนโลยีสารสนเทศ

---

## ✨ เว็บมีอะไรบ้าง

| หน้า | ทำอะไร |
|---|---|
| `/` | หน้าแรก: สไลด์ประชาสัมพันธ์, นับถอยหลังรอบรับสมัคร, ประวัติวิทยาลัย, ผลงานเด่น |
| `/programs`, `/programs/[slug]` | สาขาที่เปิดสอน 16 สาขา และหน้ารายละเอียดแต่ละสาขา (จำนวนรับ, ครู, ผลงาน) |
| `/quiz` | แบบทดสอบ "สาขาไหนเหมาะกับฉัน?" |
| `/executives`, `/teachers` | คณะผู้บริหาร และครูทุกแผนก |
| `/admission` | กำหนดการรับสมัคร จำนวนรับ คุณสมบัติ เอกสาร (ปุ่มสมัครพาไป [admission.vec.go.th](https://admission.vec.go.th/)) |
| `/admission/apply` | ใบสมัครออนไลน์ บันทึกลงฐานข้อมูล แล้วพิมพ์ได้ |
| `/news`, `/achievements` | ข่าวประชาสัมพันธ์ และผลงาน/รางวัล |
| `/contact` | ช่องทางติดต่อและแผนที่ |
| `/voice-chat` | คุยกับน้องเทคนิคด้วยเสียงแบบเต็มจอ (หน้าหุ่นยนต์บนแท็บเล็ต) |
| `/admin` | ต้องใส่รหัสผ่าน: แดชบอร์ดผู้สมัคร, ดูรายคน, พิมพ์, ส่งออก CSV |
| ปุ่มแชทมุมขวาล่าง | แชท AI มีทุกหน้า ตอบแบบ streaming และอ่านออกเสียงได้ |

---

## 🧰 ใช้อะไรทำ

| ส่วน | เทคโนโลยี |
|---|---|
| เว็บ | **Next.js 16** (App Router) + **React 19** + **TypeScript** |
| หน้าตา | **Tailwind CSS v4** |
| AI แชท | **Ollama** รันโมเดล **`qwen3:8b`** บนเครื่องเอง (ไม่มีค่าใช้จ่ายต่อครั้ง) |
| ฐานข้อมูลใบสมัคร | **MariaDB 11** (เชื่อมด้วย `mysql2`) |
| เสียงพูดของบอท | **Microsoft Edge Neural TTS** (`th-TH-PremwadeeNeural`) ผ่านบริการ Python ใน `services/tts/` |
| ฟังเสียงผู้ใช้ | **Web Speech API** ของเบราว์เซอร์ |
| รันทั้งระบบ | **Docker Compose** (เว็บ + Ollama + MariaDB + TTS) |
| เปิดสู่อินเทอร์เน็ต | **Tailscale Funnel** |

---

## 🗂️ โครงสร้างโปรเจกต์

```
ctc-smartgate/
├── app/                  หน้าเว็บทั้งหมด (โฟลเดอร์ = URL) และ API
│   └── api/              chat (AI), tts (เสียง), apply (ใบสมัคร), admin (login/logout/export)
├── components/           ส่วนประกอบหน้าเว็บ (แชท, คุยด้วยเสียง, นับถอยหลัง, แดชบอร์ด ฯลฯ)
├── lib/
│   ├── college-data.ts   ⭐ ข้อมูลหลักของวิทยาลัย — ใช้ทั้งแสดงบนเว็บและให้ AI ตอบ
│   └── ...               ข้อมูลรอบรับสมัคร ผลงาน ผู้บริหาร แบบทดสอบ ฐานข้อมูล ล็อกอิน
├── services/tts/         บริการสร้างเสียงไทย (Python)
├── ai-chat/              เว็บแชท AI แยก (พอร์ต 3001, ไม่บังคับ)
├── public/               รูปทั้งหมด (สไลด์ ครู ผู้บริหาร ไอคอนสาขา ผลงาน)
├── scripts/              สคริปต์อุ่น cache รูป
├── docs/lighthouse/      รายงานความเร็วหน้าแรก
├── Dockerfile
└── docker-compose.yml
```

> 💡 จะแก้ข้อมูลวิทยาลัย (สาขา ข่าว ติดต่อ จำนวนรับ ฯลฯ) ให้แก้ที่ [`lib/college-data.ts`](./lib/college-data.ts)
> ที่เดียว ทั้งหน้าเว็บและคำตอบของ AI จะเปลี่ยนตาม ส่วนวันเปิด-ปิดรอบอยู่ที่ [`lib/admission-rounds.ts`](./lib/admission-rounds.ts)

---

## 🚀 ขั้นตอนการรันเว็บ

### สิ่งที่ต้องมี

- [Docker Desktop](https://www.docker.com/products/docker-desktop/) (Windows ใช้ WSL2)
- การ์ดจอ NVIDIA + ไดรเวอร์ (ถ้าไม่มี ให้ลบ `gpus: all` ใน `docker-compose.yml` ออก — AI จะช้าลงมาก)
- อินเทอร์เน็ต (ครั้งแรกโหลดโมเดลหลาย GB และระบบเสียงต้องใช้เน็ต)
- [Node.js 22](https://nodejs.org/) — ใช้ตอนรันแบบไม่ใช้ Docker หรือรันคำสั่งทดสอบ

### ขั้นที่ 1 — สร้างไฟล์ `.env.local`

ไฟล์นี้มีรหัสผ่าน จึงไม่อยู่ใน git ต้องสร้างเองที่โฟลเดอร์โปรเจกต์:

```bash
ADMIN_PASSWORD=รหัสผ่านหน้าแอดมิน

MARIADB_ROOT_PASSWORD=รหัสผ่าน root ของฐานข้อมูล
MARIADB_DATABASE=ctc_smartgate
MARIADB_USER=ctc
MARIADB_PASSWORD=รหัสผ่านฐานข้อมูล
DB_HOST=localhost
DB_PORT=3306

# ใช้เฉพาะตอนรันแบบ npm (ใน Docker ตั้งให้เองแล้ว)
OLLAMA_BASE_URL=http://localhost:11434
OLLAMA_MODEL=qwen3:8b
TTS_BASE_URL=http://localhost:8081
```

### ขั้นที่ 2 — รันด้วย Docker (แนะนำ)

```bash
docker compose up --build -d
```

- ครั้งแรกรอโหลดโมเดล `qwen3:8b` ดูความคืบหน้าด้วย `docker compose logs -f ollama`
- เสร็จแล้วเปิด <http://localhost:3000>

คำสั่งที่ใช้บ่อย:

```bash
docker compose ps                  # ดูว่าทุก service รันอยู่ไหม
docker compose logs -f web         # ดู log ของเว็บ
docker compose up -d --build web   # build เว็บใหม่หลังแก้โค้ด/ข้อมูล/เพิ่มรูป
docker compose down                # หยุดทั้งหมด (ข้อมูลใบสมัครยังอยู่)
```

### ทางเลือก — โหมดพัฒนา (แก้ไฟล์แล้วหน้าเว็บรีโหลดเอง ไม่ต้อง build ใหม่)

```bash
docker compose stop web
docker compose --profile dev up -d web-dev
```

กลับเป็นโหมดปกติ: `docker compose --profile dev stop web-dev` แล้ว `docker compose up -d web`

### ทางเลือก — รันด้วย npm บนเครื่องโดยตรง

```bash
ollama pull qwen3:8b                 # ต้องติดตั้ง Ollama ก่อน
docker compose up -d mariadb tts     # รันเฉพาะฐานข้อมูลกับบริการเสียง
npm install
npm run dev                          # เปิด http://localhost:3000
```

เว็บแชท AI แยก (ไม่บังคับ): `npm run dev:assistant` แล้วเปิด <http://localhost:3001> (เว็บหลักต้องเปิดอยู่)

### ก่อนวันนำเสนอ

```bash
node scripts/warm-image-cache.mjs http://localhost:3000   # ย่อรูปเก็บไว้ล่วงหน้า หน้าเว็บจะโหลดรูปเร็ว
```

---

## 🧪 วิธีทดสอบ

โปรเจกต์นี้ยังไม่มีชุด unit test อัตโนมัติ ทดสอบด้วยการตรวจโค้ด + เรียก API + ลองใช้จริง

### 1. ตรวจโค้ด

```bash
npm run lint        # ตรวจรูปแบบโค้ด (ESLint)
npx tsc --noEmit    # ตรวจชนิดข้อมูล TypeScript
npm run build       # build จริง — ถ้าผ่าน แปลว่าทุกหน้าสร้างได้
```

### 2. เช็กว่าทุก service ทำงาน

```bash
docker compose ps                        # ทุกตัวต้องเป็น running / healthy
curl http://127.0.0.1:8081/health        # บริการเสียง
curl http://localhost:11434/api/tags     # Ollama — ต้องเห็นโมเดล ctc-chat / qwen3:8b
```

### 3. ทดสอบ API

> บน Windows PowerShell ให้ใช้ `curl.exe` แทน `curl` (หรือรันใน Git Bash)

```bash
# AI แชท — ต้องได้คำตอบไหลออกมาเรื่อย ๆ
curl -N http://localhost:3000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages":[{"role":"user","content":"ตอนนี้เปิดรับสมัครรอบไหน"}]}'

# เสียง — ต้องได้ไฟล์ test.mp3 ที่เปิดฟังได้
curl http://localhost:3000/api/tts \
  -H "Content-Type: application/json" \
  -d '{"text":"สวัสดีครับ"}' -o test.mp3
```

### 4. ลองใช้งานจริงบนเบราว์เซอร์

- [ ] หน้าแรกขึ้นสไลด์ และนาฬิกานับถอยหลังเดิน
- [ ] เมนูทุกหน้าเปิดได้ ไม่มีหน้า error
- [ ] แชทมุมขวาล่าง: ถาม "มีสาขาอะไรบ้าง" ได้คำตอบที่ถูก และกดฟังเสียงได้
- [ ] ถามเรื่องนอกวิทยาลัย (เช่น "สูตรทำต้มยำ") บอทต้องปฏิเสธ
- [ ] `/voice-chat`: อนุญาตไมโครโฟน พูดถาม แล้วบอทตอบเป็นเสียง
- [ ] `/admission/apply`: ส่งใบสมัครทดสอบ แล้วไปดูที่ `/admin` ว่ามีรายชื่อขึ้น และส่งออก CSV ได้
- [ ] ลองบนมือถือ/แท็บเล็ต และเครื่องเก่า (ถ้าเครื่องช้า เว็บจะเปิดโหมด Lite เอง หรือบังคับด้วย `?lite=1`)

### 5. วัดความเร็ว

เปิด Chrome DevTools → แท็บ **Lighthouse** → Analyze ที่หน้าแรก
(ผลครั้งก่อนเก็บไว้ที่ [`docs/lighthouse/`](./docs/lighthouse/))

---

## 🔧 แก้ปัญหาที่เจอบ่อย

| อาการ | วิธีแก้ |
|---|---|
| แชทตอบว่า AI ใช้งานไม่ได้ | ดู `docker compose logs -f ollama` — ครั้งแรกอาจยังโหลดโมเดลไม่เสร็จ |
| AI ตอบช้าผิดปกติ | ปิดโปรแกรมที่ใช้การ์ดจอเยอะ หรือลด `CTC_NUM_GPU` ใน `docker-compose.yml` จาก 35 เป็น 34 / 33 |
| บอทพูดเป็นเสียงเครื่อง ไม่ใช่เสียงผู้หญิงไทย | บริการเสียงของ Microsoft ช้า/ล่ม ระบบใช้เสียงสำรองให้อัตโนมัติ — เช็กอินเทอร์เน็ต |
| ไมโครโฟนไม่ทำงาน | ต้องเปิดผ่าน `localhost` หรือ `https` และกดอนุญาตไมโครโฟน (แนะนำ Chrome / Edge) |
| เพิ่มรูปแล้วไม่ขึ้น | ต้อง build ใหม่: `docker compose up -d --build web` |
| เข้า `/admin` ไม่ได้ | เช็ก `ADMIN_PASSWORD` ใน `.env.local` แล้วรีสตาร์ตเว็บ |

---

## 🔒 ข้อควรระวัง

- ห้ามคอมมิต `.env.local` (อยู่ใน `.gitignore` แล้ว)
- ใบสมัครมีข้อมูลส่วนบุคคล (PDPA) อย่าแชร์รหัสผ่านแอดมิน
- ข้อความคำตอบของบอทถูกส่งไป Microsoft เพื่อสร้างเสียง (ไม่ได้ส่งข้อมูลผู้สมัคร)

---

## 📄 License

[MIT License](./LICENSE)
