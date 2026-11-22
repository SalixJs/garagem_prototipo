<?php
declare(strict_types=1);

function config(): array {
    static $config;
    if ($config === null) {
        $file = getenv('GARAGEM_CONFIG') ?: dirname(__DIR__, 3) . '/garagem-config.php';
        $local = is_file($file) ? require $file : [];
        $config = array_merge([
            'dsn' => getenv('GARAGEM_DSN') ?: 'mysql:host=127.0.0.1;port=3306;dbname=garagem2;charset=utf8mb4',
            'user' => getenv('DB_USER') ?: 'root',
            'password' => getenv('DB_PASSWORD') ?: '',
            'uploads' => dirname($file) . '/garagem-uploads',
        ], $local);
    }
    return $config;
}
function db(): PDO {
    static $pdo;
    if (!$pdo) {
        $c = config();
        $pdo = new PDO($c['dsn'], $c['user'], $c['password'], [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}
function query(string $sql, array $args = []): PDOStatement {
    $stm = db()->prepare($sql); $stm->execute($args); return $stm;
}
function response(array $data, int $status = 200): never {
    http_response_code($status);
    header('Content-Type: application/json; charset=utf-8');
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_THROW_ON_ERROR); exit;
}
function fail(string $message, int $status = 422): never { response(['error'=>$message], $status); }
function text(array $data, string $key, int $max, bool $required = false): string {
    $value = $data[$key] ?? '';
    if (!is_string($value)) fail('Campo inválido: ' . $key);
    $value = trim($value);
    if (($required && $value === '') || mb_strlen($value) > $max) fail('Confira o campo ' . $key . ' (máximo ' . $max . ' caracteres).');
    return $value;
}
function positiveId(mixed $value): string {
    if ((!is_int($value) && !is_string($value)) || !preg_match('/^[1-9][0-9]{0,18}$/D', (string)$value)) fail('Código inválido.');
    return (string)$value;
}
function passwordHash(string $password): string {
    $length = mb_strlen($password);
    if ($length < 8 || $length > 128) fail('A senha deve ter de 8 a 128 caracteres.');
    $salt = random_bytes(16);
    return 'pbkdf2-sha256$600000$' . base64_encode($salt) . '$' . base64_encode(hash_pbkdf2('sha256', $password, $salt, 600000, 32, true));
}
function passwordMatches(string $password, string $encoded): bool {
    if (strlen($password) > 512) return false;
    $parts = explode('$', $encoded);
    if (count($parts) !== 4 || $parts[0] !== 'pbkdf2-sha256' || $parts[1] !== '600000') return false;
    $salt = base64_decode($parts[2], true); $hash = base64_decode($parts[3], true);
    return $salt !== false && strlen($salt) === 16 && $hash !== false && strlen($hash) === 32
        && hash_equals($hash, hash_pbkdf2('sha256', $password, $salt, 600000, 32, true));
}
function currentUser(): ?array {
    if (!isset($_SESSION['user_id'])) return null;
    $u = query('SELECT u.id_user, u.name, u.email, u.city, u.password_hash, o.id_owner, o.phone, e.id_enthusiast FROM users u LEFT JOIN workshop_owners o ON o.id_owner=u.id_user LEFT JOIN enthusiast e ON e.id_enthusiast=u.id_user WHERE u.id_user=?', [$_SESSION['user_id']])->fetch();
    if (!$u) { unset($_SESSION['user_id']); return null; }
    if (!hash_equals(hash('sha256',$u['password_hash']), $_SESSION['auth_version']??'')) { unset($_SESSION['user_id']); return null; }
    return ['id'=>(string)$u['id_user'], 'nome'=>$u['name'], 'email'=>$u['email'], 'cidade'=>$u['city'], 'telefone'=>$u['phone'], 'dono'=>$u['id_owner'] !== null, 'entusiasta'=>$u['id_enthusiast'] !== null];
}
function requireUser(): array {
    $u = currentUser(); if (!$u) fail('Entre na sua conta para continuar.', 401); return $u;
}
function ownWorkshop(string $id, array $u): array {
    $w = query('SELECT * FROM workshops WHERE id_workshop=? AND fk_owner=?', [$id, $u['id']])->fetch();
    if (!$w) fail('Esta oficina não pertence à sua conta.', 403); return $w;
}
function email(array $data): string {
    $email = text($data, 'email', 254, true);
    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) fail('E-mail inválido.');
    return $email;
}
function validCnpj(string $value): bool {
    if (!preg_match('/^[0-9]{14}$/D', $value) || preg_match('/^([0-9])\1{13}$/D', $value)) return false;
    for ($size=12; $size<=13; $size++) {
        $sum=0; $weight=$size-7;
        for ($i=0; $i<$size; $i++) { $sum+=(int)$value[$i]*$weight; if (--$weight<2) $weight=9; }
        $digit=$sum%11<2 ? 0 : 11-$sum%11;
        if ($digit !== (int)$value[$size]) return false;
    }
    return true;
}
function workshopData(array $data): array {
    $cnpj=preg_replace('/[.\/-]/', '', text($data,'cnpj',18,true));
    if (!validCnpj($cnpj)) fail('Confira os dígitos do CNPJ numérico.');
    $cep=str_replace('-', '', text($data,'cep',9,true));
    if (!preg_match('/^[0-9]{8}$/D',$cep)) fail('CEP deve ter oito dígitos.');
    $uf=strtoupper(text($data,'uf',2,true));
    if (!in_array($uf,explode(' ','AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'),true)) fail('UF inválida.');
    $phone=preg_replace('/[\s()+-]/','',text($data,'whatsapp',20));
    if ($phone!=='' && !preg_match('/^[1-9][0-9]{9,14}$/D',$phone)) fail('WhatsApp: informe DDI e DDD, somente números.');
    return [text($data,'nomeFantasia',150,true),text($data,'razaoSocial',150,true),$cnpj,text($data,'descricao',10000),text($data,'horarios',255),$phone,$cep,text($data,'logradouro',150,true),text($data,'numero',10,true),text($data,'complemento',100),text($data,'bairro',100,true),text($data,'cidade',100,true),$uf];
}
function services(array $data): array {
    $values=$data['servicos']??[];
    if (!is_array($values) || count($values)>25) fail('Selecione até 25 serviços.');
    return array_values(array_unique(array_map(fn($v)=>text(['servico'=>$v],'servico',100,true),$values)));
}
function saveServices(string $id, array $names): void {
    query('DELETE FROM workshop_services WHERE fk_workshop=?',[$id]);
    foreach ($names as $name) {
        $service=query('SELECT id_service FROM services WHERE name=? ORDER BY id_service LIMIT 1',[$name])->fetchColumn();
        if (!$service) { query("INSERT INTO services(name,category) VALUES (?, 'Geral')",[$name]); $service=db()->lastInsertId(); }
        query('INSERT INTO workshop_services(fk_workshop,fk_service) VALUES (?,?)',[$id,$service]);
    }
}
