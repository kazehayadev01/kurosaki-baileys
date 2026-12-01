# Changelog

## [1.0.0]
- Rilis pertama.
- WAProto diperbarui ke WhatsApp Web `2.3000.1056643362` (sumber: wppconnect-team/wa-proto): `WAProto.proto`, `index.js` dan `index.d.ts` dibangkitkan ulang. Package proto memakai namespace `proto`, dan field `required` diubah menjadi `optional`.
- `LIDMigrationMapping` dan `LIDMigrationMappingSyncPayload` dipertahankan (dipakai `process-message`) walaupun sudah tidak ada di proto terbaru.
- Versi WhatsApp Web bawaan (fallback) disamakan ke build `1056643362`.
- `fetchLatestBaileysVersion` memakai versi bawaan paket bila versi di repo upstream lebih lama. Versi usang menyebabkan error 405 dan pairing code gagal.
