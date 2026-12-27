# Tina: giao diện

React, TypeScript, Vite. Chạy trên Cloudflare Pages tại `thansohoc.ose.vn`, gọi API của kho `ose-thansohoc-backend`.

Địa chỉ API nằm trong `.env.production`. Đổi địa chỉ thì sửa cả `connect-src` trong `public/_headers`.

## Phát triển

Windows PowerShell; API chạy ở cổng 8000:

```powershell
npm ci
npm run dev
```

## Kiểm thử

Cần kho `ose-thansohoc-backend` nằm cạnh kho này và đã cài thư viện Python của nó:

```powershell
npx playwright install chromium
$env:PYTHON = "py"
npm run test:e2e
```

Cách triển khai: `docs/TRIEN_KHAI.md` trong kho `ose-thansohoc-backend`.
