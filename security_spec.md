# CC Akıllı Stok — Firestore Güvenlik Spesifikasyonu (Phase 0)

## 1. Veri Değişmezleri (Data Invariants)
1. **Kiracı İzolasyonu (Tenant Isolation)**: `/tenants/{tenantId}/...` altındaki her belge yalnızca o tenant'ın `/tenants/{tenantId}/members/{request.auth.uid}` belgesine sahip doğrulanmış kullanıcıları tarafından okunabilir ve yazılabilir.
2. **Belge İçi `tenantId` Bütünlüğü**: Her alt koleksiyon belgesinde `tenantId == tenantId` (path parametresiyle birebir eşleşme) zorunludur ve güncelleme sırasında değiştirilemez.
3. **PII İzolasyonu**: `/users/{userId}` belgesi (e-posta ve hesap bilgisi içerir) yalnızca `request.auth.uid == userId` tarafından okunabilir/yazılabilir.
4. **Değişmez Alanlar (Immortal Fields)**: `createdAt` ve `ownerId` oluşturma sonrası değiştirilemez; zaman damgaları `request.time` ile doğrulanır.
5. **Terminal Durum Kilidi**: `recommendations.status` alanı `approved` veya `rejected` olduğunda standart kullanıcı tarafından tekrar değiştirilemez; `transfers.status` alanı `completed` veya `cancelled` olduğunda kilitlenir.
6. **Sıkı Şema & Gölge Alan Engeli**: Her yazma işlemi `isValid[Entity]` yardımcı fonksiyonundan geçer; `keys().hasAll(...)` ve `keys().hasOnly(...)` ile gölge alanlar reddedilir, tüm ID'ler `^[a-zA-Z0-9_\-]+$` desenine ve uzunluk sınırlarına uyar.

## 2. "Dirty Dozen" Saldırı Yükleri (Red Team Test Senaryoları)
1. **Cross-Tenant Read**: Tenant A kullanıcısı `/tenants/tenant-b/products/p1` belgesini okumaya çalışır -> `PERMISSION_DENIED`.
2. **Cross-Tenant Write**: Tenant A kullanıcısı `/tenants/tenant-b/orders/o1` belgesine yazmaya çalışır -> `PERMISSION_DENIED`.
3. **TenantId Mismatch Injection**: Tenant A kullanıcısı `/tenants/tenant-a/products/p1` yoluna `tenantId: "tenant-b"` yazar -> `PERMISSION_DENIED`.
4. **Shadow Field Injection**: Tenant sahibi `products/p1` içine `isVerified: true` veya `discountOverride: 99` gölge alanı ekler -> `PERMISSION_DENIED`.
5. **Self-Role Escalation**: Üye `role: "owner"` alanı göndererek `/tenants/tenant-a/members/{uid}` üzerinde kendi yetkisini yükseltmeye çalışır -> `PERMISSION_DENIED`.
6. **Email Spoofing (Unverified)**: `email_verified: false` olan oturumla kiracı verisi yazmaya çalışır -> `PERMISSION_DENIED`.
7. **PII Scraping**: Kullanıcı B `/users/user-a` belgesini `get` veya `list` ile okumaya çalışır -> `PERMISSION_DENIED`.
8. **ID Poisoning (1.5KB ID)**: `productId` yol parametresine 500 karakterlik veya geçersiz karakterli ID gönderilir -> `PERMISSION_DENIED`.
9. **Client Timestamp Tampering**: `createdAt` alanına geçmiş/gelecek bir tarih (`2020-01-01`) yazılmaya çalışılır -> `PERMISSION_DENIED`.
10. **Terminal State Bypass**: `approved` durumundaki bir `recommendation` tekrar `pending` yapılmaya çalışılır -> `PERMISSION_DENIED`.
11. **Unbounded Array Attack**: `recommendations.shapFactors` dizisine 25 elemanlı sahte yük gönderilir (`.size() <= 5` ihlali) -> `PERMISSION_DENIED`.
12. **Blanket List Query**: Yetkisiz kullanıcı `/tenants/tenant-a/products` koleksiyonunu `list` ile sorgular -> `PERMISSION_DENIED`.
