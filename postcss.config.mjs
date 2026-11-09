// ลำดับมีผล: Tailwind → ค่าสำรองของ CSS variables → แตก @layer
const config = {
  plugins: {
    "@tailwindcss/postcss": {},
    // Tailwind v4 ใช้ var() กับทุกค่า (สี ระยะห่าง ขนาดตัวอักษร) เบราว์เซอร์ก่อน Chrome 49 / iOS 9.3
    // ไม่รู้จัก var() — เติมค่าคงที่จาก :root ไว้ก่อนหน้าเป็นค่าสำรอง (เบราว์เซอร์ใหม่ยังใช้ var() ตามเดิม)
    "postcss-custom-properties": { preserve: true },
    // Tailwind v4 ห่อ CSS ไว้ใน @layer ซึ่งเบราว์เซอร์ก่อน Chrome 99 / Safari 15.4 ไม่รู้จัก
    // และจะทิ้ง style ทั้งหมด — แตก @layer ออกเป็น CSS ธรรมดาโดยยังคงลำดับความสำคัญเดิม
    "@csstools/postcss-cascade-layers": {},
  },
};

export default config;
