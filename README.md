# Amazon Product Scanner v1.8.2

Source **JavaScript được khôi phục từ bản phát hành v1.8.1** (không phải TypeScript gốc). Giữ nguyên kiến trúc Chrome Manifest V3 và các chức năng Scan/Search, Best Sellers, Filters, IndexedDB, Export.

## Cập nhật v1.8.2

Xuất Excel **5 cột** theo thứ tự: `Product Link | Product Name | Product Image URL | Product Image | Current Price`. Product Name lấy từ tiêu đề sản phẩm đã quét; công thức ảnh tự tham chiếu cột C.

## Chỉnh sửa / build (Node.js >= 18)

```bash
npm test
npm run build       # dist/extension/ - cài thử bằng Load unpacked
npm run package     # release/amazon-product-scanner-v1.8.2-store.zip
```

- `src/modules/`: 73 module JavaScript có thể chỉnh sửa; **chỉnh ở đây**, không chỉnh bundle trong `dist/`.
- `src/bundles.json`: danh sách module theo từng entrypoint.
- `src/public/`: manifest, HTML/CSS, icons, locales, SheetJS và license.
- `scripts/`: build và đóng ZIP không cần cài dependencies.

**Cập nhật Store:** Upload file `*-store.zip` vào listing Chrome Web Store **hiện có** bằng tài khoản nhà phát hành. Không upload source ZIP hay `_metadata`. Nên sao lưu dữ liệu và thử thực tế trên Amazon trước khi Submit for Review.
