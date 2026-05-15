<?php
// React app POSTs current emotional state here
// ESP32 GETs this to update its LEDs + OLED

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

$dataFile = __DIR__ . '/../data/state.json';

if (!file_exists(dirname($dataFile))) {
    mkdir(dirname($dataFile), 0755, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body = file_get_contents('php://input');
    $data = json_decode($body, true);

    if (!$data || !is_array($data)) {
        http_response_code(400);
        echo json_encode(['error' => 'Invalid JSON']);
        exit;
    }

    $data['updated_at'] = time();

    $fp = fopen($dataFile, 'c');
    if ($fp && flock($fp, LOCK_EX)) {
        ftruncate($fp, 0);
        rewind($fp);
        fwrite($fp, json_encode($data, JSON_PRETTY_PRINT));
        fflush($fp);
        flock($fp, LOCK_UN);
        fclose($fp);
    }

    echo json_encode(['ok' => true]);

} else {
    // GET — ESP32 reads this
    if (!file_exists($dataFile)) {
        echo json_encode([
            'r'         => 77,
            'g'         => 139,
            'b'         => 110,
            'line1'     => 'CarePal',
            'line2'     => 'Ready',
            'session'   => false,
            'time'      => '',
            'buzzer'    => 'none',
            'breathing' => false,
            'updated_at'=> 0,
        ]);
    } else {
        echo file_get_contents($dataFile);
    }
}
