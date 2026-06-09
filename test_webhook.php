<?php
// Set zona waktu (opsional)
date_default_timezone_set('Asia/Jakarta');

// 1. Ambil data mentah (raw payload) yang biasanya dikirim dalam format JSON
$payload = file_get_contents('php://input');

// 2. Ambil semua header request (berguna untuk melihat signature/otentikasi)
$headers = function_exists('getallheaders') ? getallheaders() : [];

// 3. Format teks yang akan di-print dan disimpan
$logEntry  = "=== WEBHOOK MASUK: " . date('Y-m-d H:i:s') . " ===\n";
$logEntry .= "HEADERS:\n" . print_r($headers, true) . "\n";
$logEntry .= "PAYLOAD:\n" . $payload . "\n";
$logEntry .= "========================================\n\n";

// 4. Print langsung (Teks ini akan diterima oleh server yang mengirim webhook)
echo "Webhook diterima dengan baik.\n";
echo $logEntry;

// 5. Simpan (print) ke file agar bisa Anda buka dan baca
// Pastikan folder tempat file PHP ini berada memiliki izin tulis (write permission)
file_put_contents('webhook_log.txt', $logEntry, FILE_APPEND);

// 6. Kembalikan status HTTP 200 OK (Wajib agar server pengirim tahu webhook sukses)
http_response_code(200);
?>