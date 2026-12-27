import { useState } from 'react'
import { removeAll, removeProfile, useProfiles } from './store'

export function Profiles() {
  const profiles = useProfiles()
  const [asking, setAsking] = useState(false)
  return (
    <main className="band narrow">
      <h1>Hồ sơ trên máy này</h1>
      <p>Hồ sơ chỉ nằm trong trình duyệt này. Xóa dữ liệu trình duyệt cũng sẽ xóa hồ sơ.</p>
      {profiles.length === 0 && <p>Chưa có hồ sơ nào.</p>}
      <a className="button" href="#/">Tạo hồ sơ mới</a>
      <ul className="profiles">
        {profiles.map((p) => (
          <li key={p.id}>
            <a href={`#/bai/${p.id}`}>{p.name}</a>
            <span>{p.born.split('-').reverse().join('/')} · {p.journal.length} ghi chép</span>
            <button onClick={() => removeProfile(p.id)} aria-label={`Xóa hồ sơ ${p.name}`}>Xóa</button>
          </li>
        ))}
      </ul>
      {profiles.length > 0 && !asking && <button onClick={() => setAsking(true)}>Xóa toàn bộ dữ liệu</button>}
      {asking && (
        <div className="aside" role="alert">
          <p>Xóa mọi hồ sơ và nhật ký trên máy này? Không thể lấy lại.</p>
          <div className="row">
            <button className="primary" onClick={() => { removeAll(); setAsking(false) }}>Xóa hết</button>
            <button onClick={() => setAsking(false)}>Giữ lại</button>
          </div>
        </div>
      )}
    </main>
  )
}

export function Method() {
  return (
    <main className="band narrow">
      <h1>Phương pháp và giới hạn</h1>
      <h2>Cách tính</h2>
      <p>
        App dùng hệ Hans Decoz cho mọi chỉ số chính. Ngày, tháng, năm sinh và từng từ trong tên được rút gọn riêng, rồi
        cộng lại và rút gọn tiếp. Các số 11, 22, 33 được giữ nguyên.
      </p>
      <p>
        Cầu nối là hiệu của hai chỉ số sau khi rút về một chữ số. Lối tư duy cộng tên gọi với ngày sinh; app coi từ cuối
        của họ tên là tên gọi. Cân bằng cộng các chữ cái đầu. Tháng cá nhân cộng số của năm cá nhân với số của tháng.
      </p>
      <h2>Tên tiếng Việt</h2>
      <p>
        App bỏ dấu và đổi Đ thành D để dùng bảng chữ A–Z. Đây là quy ước của app. Chữ Y là nguyên âm khi không đứng cạnh
        nguyên âm nào, còn lại là phụ âm, theo quy tắc vị trí của Decoz. Khi cách đọc khác cho kết quả khác, app luôn báo.
      </p>
      <h2>Biểu đồ ngày sinh</h2>
      <p>Phần này theo David A. Phillips và được đặt riêng. Quy tắc lấy từ nguồn công khai, chưa đối chiếu với sách.</p>
      <h2>Xem hợp đôi</h2>
      <p>
        Theo Decoz, app so hai người ở cùng một vị trí bằng ba thứ: cặp số, tổng và khoảng cách. App không chấm điểm và
        không nói hai người có nên ở bên nhau hay không, vì cách tính này không cho biết điều đó.
      </p>
      <h2>Lá số tử vi</h2>
      <p>
        Đây là một hệ thống riêng, không trộn với thần số học. Lịch âm tính theo giờ Việt Nam (GMT+7). Vị trí sao được đối
        chiếu với 17 lá số thử lập trên tuvi.vn. Hai chỗ app theo quy tắc cổ điển và khác trang đó: Thiên Hỉ của tuổi Thìn,
        Văn Tinh của tuổi Nhâm. Tháng nhuận tính như tháng thường cùng số; từ 23 giờ tính sang ngày sau. Các trường phái khác
        có thể an vài sao khác đi. Lời bình luận do app soạn, không dùng AI.
      </p>
      <h2>Giới hạn</h2>
      <p>
        Thần số học là một hệ thống diễn giải biểu tượng. Phép tính nhất quán không có nghĩa là lời diễn giải đúng với
        bạn. Đừng dùng app để chẩn đoán sức khỏe, đánh giá người khác hay quyết định tiền bạc.
      </p>
      <h2>Nguồn</h2>
      <ul>
        <li><a href="https://www.worldnumerology.com/numerology-life-path" rel="noreferrer">Decoz: Đường đời</a></li>
        <li><a href="https://worldnumerology.com/numerology-Y-vowel-consonant.htm" rel="noreferrer">Decoz: chữ Y</a></li>
        <li><a href="https://worldnumerology.com/numerology-pinnacles" rel="noreferrer">Decoz: đỉnh cao</a></li>
        <li><a href="https://worldnumerology.com/numerology-challenges" rel="noreferrer">Decoz: thử thách</a></li>
        <li><a href="https://worldnumerology.com/blog/numerology-meaning-balance-number.htm" rel="noreferrer">Decoz: Cân bằng</a></li>
        <li><a href="https://tuvi.vn/lap-la-so-tu-vi" rel="noreferrer">tuvi.vn: lập lá số tử vi</a></li>
        <li><a href="https://www.informatik.uni-leipzig.de/~duc/amlich/" rel="noreferrer">Hồ Ngọc Đức: thuật toán âm lịch</a></li>
        <li><a href="https://www.worldnumerology.com/numerology-about-personal-year-cycles.html" rel="noreferrer">Decoz: năm và tháng cá nhân</a></li>
      </ul>
    </main>
  )
}

export function Privacy() {
  return (
    <main className="band narrow">
      <h1>Quyền riêng tư</h1>
      <p>Họ tên và ngày sinh được gửi tới máy chủ của app để tính, rồi trả kết quả về. App không lưu lại và không ghi chúng vào nhật ký máy chủ.</p>
      <p>Ở trang Xem hợp đôi, tên và ngày sinh của hai người chỉ dùng để tính. App không lưu người thứ hai thành hồ sơ.</p>
      <p>Ở trang Lá số tử vi, app chỉ gửi ngày giờ sinh, giới tính và năm xem. Họ tên ở lại trên máy bạn, và lá số không được lưu.</p>
      <p>Hồ sơ, đánh dấu và nhật ký chỉ nằm trong trình duyệt của bạn. Bạn xóa chúng bất cứ lúc nào ở trang <a href="#/ho-so">Hồ sơ</a>.</p>
      <p>Nếu bạn chọn cho AI viết phần tổng hợp, app gửi các chỉ số và đánh dấu của bạn tới Anthropic, công ty cung cấp AI. Họ có thể lưu dữ liệu này 30 ngày. Tên và ngày sinh đầy đủ không được gửi.</p>
      <p>App không dùng quảng cáo và không theo dõi bạn qua trang khác.</p>
    </main>
  )
}
