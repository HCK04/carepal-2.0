<?php
// Receives sensor data from ESP32 (POST)
// Returns latest sensor data to React app (GET)

header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

$dataFile = __DIR__ . '/../data/sensor.json';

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
    // GET — return latest sensor data
    if (!file_exists($dataFile)) {
        echo json_encode([
            'temp'       => null,
            'humidity'   => null,
            'light'      => null,
            'noise'      => null,
            'presence'   => false,
            'btn1'       => false,
            'btn2'       => false,
            'btn2_long'  => false,
            'updated_at' => 0,
        ]);
    } else {
        echo file_get_contents($dataFile);
    }
}
