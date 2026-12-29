<?php
/**
 * REST API Backend — XAMPP (Apache + PHP + MySQL)
 * Portofolio Interaktif AJI SANJAYA S.kom
 *
 * Endpoints:
 * - GET   api.php?action=health            -> Cek koneksi MySQL
 * - GET   api.php?action=comments          -> Ambil komentar terbaru
 * - POST  api.php?action=comments          -> Kirim komentar baru
 * - PATCH api.php?action=like_comment&id=1 -> Like komentar
 * - GET   api.php?action=stats             -> Online count, total_visits, site_likes
 * - POST  api.php?action=visit             -> Catat 1 kunjungan baru + heartbeat
 * - POST  api.php?action=heartbeat         -> Update kehadiran pengunjung online
 * - POST  api.php?action=like_site         -> Tambah 1 like website
 * - POST  api.php?action=like_project      -> Tambah 1 like proyek
 */

declare(strict_types=1);

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PATCH, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');
header('Content-Type: application/json; charset=utf-8');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(204);
    exit;
}

$DB_HOST = getenv('DB_HOST') ?: '127.0.0.1';
$DB_PORT = getenv('DB_PORT') ?: '3306';
$DB_NAME = getenv('DB_NAME') ?: 'aji_portfolio';
$DB_USER = getenv('DB_USER') ?: 'root';
$DB_PASS = getenv('DB_PASS') ?: '';

try {
    $dsn = "mysql:host={$DB_HOST};port={$DB_PORT};dbname={$DB_NAME};charset=utf8mb4";
    $pdo = new PDO($dsn, $DB_USER, $DB_PASS, [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
    ]);
} catch (Throwable $e) {
    http_response_code(503);
    echo json_encode(['ok' => false, 'error' => 'Koneksi MySQL XAMPP gagal.']);
    exit;
}

function readJsonBody(): array {
    $raw = file_get_contents('php://input');
    $decoded = json_decode($raw ?: '{}', true);
    return is_array($decoded) ? $decoded : [];
}

function cleanText(string $val, int $maxLen = 320): string {
    $val = trim(strip_tags($val));
    $blocked = ['anjing', 'babi', 'bangsat', 'kontol', 'memek', 'tolol', 'goblok'];
    foreach ($blocked as $word) {
        $val = preg_replace('/\b' . preg_quote($word, '/') . '\b/iu', '***', $val) ?? $val;
    }
    return mb_substr($val, 0, $maxLen);
}

function readAllSiteStats(PDO $pdo): array {
    // Clean expired presence (> 90 seconds inactive)
    $pdo->exec('DELETE FROM portfolio_presence WHERE last_seen < (NOW() - INTERVAL 90 SECOND)');
    $online = (int)$pdo->query('SELECT COUNT(*) FROM portfolio_presence')->fetchColumn();

    $rows = $pdo->query('SELECT stat_key, stat_value FROM portfolio_stats')->fetchAll();
    $map = ['total_visits' => 0, 'site_likes' => 0, 'total_cat_pets' => 0];
    foreach ($rows as $r) {
        $map[$r['stat_key']] = (int)$r['stat_value'];
    }
    return [
        'online' => max(1, $online),
        'totalVisits' => $map['total_visits'],
        'siteLikes' => $map['site_likes'],
    ];
}

$method = $_SERVER['REQUEST_METHOD'];
$action = $_GET['action'] ?? 'comments';

try {
    if ($action === 'health' && $method === 'GET') {
        echo json_encode(['ok' => true, 'backend' => 'xampp_mysql', 'db' => $DB_NAME]);
        exit;
    }

    if ($action === 'comments' && $method === 'GET') {
        $stmt = $pdo->query(
            'SELECT id, name, role, emoji, rating, message, likes, created_at
             FROM portfolio_comments ORDER BY created_at DESC LIMIT 80'
        );
        echo json_encode(['ok' => true, 'comments' => $stmt->fetchAll()]);
        exit;
    }

    if ($action === 'comments' && $method === 'POST') {
        $body = readJsonBody();
        $name = cleanText((string)($body['name'] ?? ''), 40) ?: 'Anonim';
        $role = cleanText((string)($body['role'] ?? 'Visitor'), 24) ?: 'Visitor';
        $emoji = cleanText((string)($body['emoji'] ?? 'V'), 16) ?: 'V';
        $rating = max(1, min(5, (int)($body['rating'] ?? 5)));
        $message = cleanText((string)($body['message'] ?? ''), 320);

        if (mb_strlen($message) < 2) {
            http_response_code(422);
            echo json_encode(['ok' => false, 'error' => 'Pesan minimal 2 karakter.']);
            exit;
        }

        $stmt = $pdo->prepare(
            'INSERT INTO portfolio_comments (name, role, emoji, rating, message, likes)
             VALUES (:name, :role, :emoji, :rating, :message, 0)'
        );
        $stmt->execute([
            ':name' => $name, ':role' => $role, ':emoji' => $emoji,
            ':rating' => $rating, ':message' => $message,
        ]);
        $id = (int)$pdo->lastInsertId();
        $fetch = $pdo->prepare('SELECT id, name, role, emoji, rating, message, likes, created_at FROM portfolio_comments WHERE id = :id');
        $fetch->execute([':id' => $id]);

        http_response_code(201);
        echo json_encode(['ok' => true, 'comment' => $fetch->fetch()]);
        exit;
    }

    if ($action === 'like_comment' && ($method === 'PATCH' || $method === 'POST')) {
        $id = (int)($_GET['id'] ?? 0);
        if ($id <= 0) {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'ID tidak valid.']);
            exit;
        }
        $pdo->prepare('UPDATE portfolio_comments SET likes = likes + 1 WHERE id = :id')->execute([':id' => $id]);
        echo json_encode(['ok' => true]);
        exit;
    }

    if ($action === 'stats' && $method === 'GET') {
        echo json_encode(['ok' => true] + readAllSiteStats($pdo));
        exit;
    }

    if ($action === 'visit' && $method === 'POST') {
        $body = readJsonBody();
        $sid = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['sessionId'] ?? ''));
        $name = cleanText((string)($body['name'] ?? 'Pengunjung'), 40) ?: 'Pengunjung';

        $pdo->exec("INSERT INTO portfolio_stats (stat_key, stat_value) VALUES ('total_visits', 1)
                    ON DUPLICATE KEY UPDATE stat_value = stat_value + 1");

        if ($sid !== '') {
            $stmt = $pdo->prepare(
                'INSERT INTO portfolio_presence (session_id, display_name, last_seen)
                 VALUES (:sid, :name, NOW())
                 ON DUPLICATE KEY UPDATE display_name = :name2, last_seen = NOW()'
            );
            $stmt->execute([':sid' => $sid, ':name' => $name, ':name2' => $name]);
        }

        echo json_encode(['ok' => true] + readAllSiteStats($pdo));
        exit;
    }

    if ($action === 'heartbeat' && $method === 'POST') {
        $body = readJsonBody();
        $sid = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['sessionId'] ?? ''));
        $name = cleanText((string)($body['name'] ?? 'Pengunjung'), 40) ?: 'Pengunjung';

        if ($sid !== '') {
            $stmt = $pdo->prepare(
                'INSERT INTO portfolio_presence (session_id, display_name, last_seen)
                 VALUES (:sid, :name, NOW())
                 ON DUPLICATE KEY UPDATE display_name = :name2, last_seen = NOW()'
            );
            $stmt->execute([':sid' => $sid, ':name' => $name, ':name2' => $name]);
        }

        echo json_encode(['ok' => true] + readAllSiteStats($pdo));
        exit;
    }

    if ($action === 'like_site' && $method === 'POST') {
        $pdo->exec("INSERT INTO portfolio_stats (stat_key, stat_value) VALUES ('site_likes', 1)
                    ON DUPLICATE KEY UPDATE stat_value = stat_value + 1");
        echo json_encode(['ok' => true] + readAllSiteStats($pdo));
        exit;
    }

    if ($action === 'like_project' && $method === 'POST') {
        $body = readJsonBody();
        $pid = preg_replace('/[^a-zA-Z0-9_-]/', '', (string)($body['projectId'] ?? ''));
        if ($pid === '') {
            http_response_code(400);
            echo json_encode(['ok' => false, 'error' => 'projectId diperlukan.']);
            exit;
        }
        $pdo->prepare(
            'INSERT INTO project_likes (project_id, likes) VALUES (:pid, 1)
             ON DUPLICATE KEY UPDATE likes = likes + 1'
        )->execute([':pid' => $pid]);
        echo json_encode(['ok' => true]);
        exit;
    }

    http_response_code(404);
    echo json_encode(['ok' => false, 'error' => 'Endpoint tidak ditemukan.']);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['ok' => false, 'error' => 'Terjadi kesalahan server.']);
}
