export default function NewYearBanner() {
  return (
    <aside className="new-year-banner print:hidden" aria-label="ต้อนรับเทศกาลปีใหม่ 2570">
      <div className="new-year-banner__lights" aria-hidden="true">
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <span className="new-year-banner__sparkle" aria-hidden="true">✦</span>
      <span className="new-year-banner__year" aria-hidden="true">2027</span>
      <p>
        <span className="font-bold">เตรียมก้าวสู่ปีใหม่ 2570</span>
        <span className="new-year-banner__separator" aria-hidden="true">✦</span>
        ขอให้เป็นปีแห่งการเรียนรู้และความสำเร็จ
      </p>
      <span className="new-year-banner__sparkle" aria-hidden="true">✧</span>
    </aside>
  );
}
