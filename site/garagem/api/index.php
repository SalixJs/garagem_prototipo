<?php
declare(strict_types=1);
ini_set('display_errors','0');
require __DIR__.'/bootstrap.php';
require __DIR__.'/catalog.php';
require __DIR__.'/images.php';
$movedFiles=[];
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');
header('Referrer-Policy: same-origin');
session_name('garagem_session');
ini_set('session.use_strict_mode','1');
session_set_cookie_params(['httponly'=>true,'secure'=>!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS']!=='off','samesite'=>'Lax','path'=>'/']);
if (!session_start()) fail('Não foi possível iniciar a sessão. Confira a configuração do servidor.',503);
if (isset($_SESSION['last_seen']) && time()-$_SESSION['last_seen']>7200) { $_SESSION=[]; session_regenerate_id(true); }
$_SESSION['last_seen']=time();
$_SESSION['csrf']??=bin2hex(random_bytes(32));

try {
    $action=$_GET['action']??'bootstrap';
    if (!is_string($action)) fail('Ação inválida.',400);
    $method=$_SERVER['REQUEST_METHOD'];
    if ($action==='media' && $method==='GET') {
        $file=$_GET['file']??'';
        if (!is_string($file) || !mediaUrl($file)) fail('Imagem não encontrada.',404);
        $exists=query('SELECT 1 FROM photos WHERE image_path=? UNION SELECT 1 FROM workshops WHERE logo=? LIMIT 1',[$file,$file])->fetchColumn();
        $path=config()['uploads'].'/'.$file;
        if (!$exists || !is_file($path)) fail('Imagem não encontrada.',404);
        header('Content-Type: '.(['jpg'=>'image/jpeg','png'=>'image/png','webp'=>'image/webp'][pathinfo($file,PATHINFO_EXTENSION)]));
        header("Content-Security-Policy: default-src 'none'; sandbox");
        header('Content-Length: '.filesize($path)); session_write_close(); readfile($path); exit;
    }
    if ($action==='bootstrap' && $method==='GET') {
        $u=currentUser(); response(array_merge(catalog(),['user'=>$u,'state'=>state($u),'csrf'=>$_SESSION['csrf']]));
    }
    if ($method!=='POST') fail('Método não permitido.',405);
    if (!hash_equals($_SESSION['csrf'],$_SERVER['HTTP_X_CSRF_TOKEN']??'')) fail('Sua sessão expirou. Recarregue a página.',403);
    if ($action==='upload') { require __DIR__.'/upload.php'; exit; }
    $multipart=$action==='register' && str_starts_with($_SERVER['CONTENT_TYPE']??'','multipart/form-data');
    if ($multipart) {
        if ((int)($_SERVER['CONTENT_LENGTH']??0)>36*1024*1024) fail('Imagens excedem o limite total de 36 MB.',413);
        $raw=$_POST['data']??'';
        if (!is_string($raw)||strlen($raw)>100000) fail('Dados inválidos.',400);
        $data=json_decode($raw,true,64,JSON_THROW_ON_ERROR);
    } else {
        if (!str_starts_with($_SERVER['CONTENT_TYPE']??'','application/json')) fail('Envie JSON.',415);
        if ((int)($_SERVER['CONTENT_LENGTH']??0)>100000) fail('Solicitação muito grande.',413);
        $raw=file_get_contents('php://input',false,null,0,100001);
        if (strlen($raw)>100000) fail('Solicitação muito grande.',413);
        $data=json_decode($raw,true,64,JSON_THROW_ON_ERROR);
    }
    if (!is_array($data)) fail('Dados inválidos.',400);
    if (in_array($action,['login','register','password'],true)) {
        $ip=$_SERVER['REMOTE_ADDR']??'local';
        $keys=[hash('sha256','ip:'.$ip)];
        if ($action==='login') $keys[]=hash('sha256','email:'.mb_strtolower(text($data,'email',254,true)));
        foreach($keys as $key) {
            query('INSERT INTO web_login_attempts(attempt_key,attempts,window_start) VALUES (?,1,NOW()) ON DUPLICATE KEY UPDATE attempts=IF(window_start < NOW()-INTERVAL 15 MINUTE,1,attempts+1),window_start=IF(window_start < NOW()-INTERVAL 15 MINUTE,NOW(),window_start)',[$key]);
            if ((int)query('SELECT attempts FROM web_login_attempts WHERE attempt_key=?',[$key])->fetchColumn()>30) fail('Muitas tentativas. Aguarde 15 minutos.',429);
        }
        query('DELETE FROM web_login_attempts WHERE window_start < NOW()-INTERVAL 1 DAY');
    }
    if ($action==='register') {
        if (currentUser()) fail('Saia da conta atual antes de criar outra.',409);
        $role=text($data,'tipo',20,true);
        if (!in_array($role,['entusiasta','dono'],true)) fail('Perfil inválido.');
        $name=text($data,'nome',150,true); $email=email($data);
        $password=$data['senha']??null; if (!is_string($password)) fail('Informe uma senha.');
        $hash=passwordHash($password); $workshop=null; $serviceNames=[]; $logo=null; $photos=[];
        if ($role==='dono') {
            $phone=text($data,'telefone',20,true);
            if (strlen(preg_replace('/[^0-9]/','',$phone))<10) fail('Informe o telefone do responsável com DDD.');
            if (!isset($data['oficina']) || !is_array($data['oficina'])) fail('Preencha os dados da oficina para concluir o cadastro.');
            $workshop=workshopData($data['oficina']); $city=$workshop[11];
            $serviceNames=services($data['oficina']);
            if (!$serviceNames) fail('Selecione ao menos um serviço.');
            if ($workshop[4]==='') fail('Informe os horários da oficina.');
            if (($data['publicationConfirmed']??false)!==true) fail('Confirme a autorização para divulgar os dados e imagens da oficina.');
            $logo=validateImage($_FILES['logo']??null);
            if(isset($_FILES['photos'])) {
                $files=$_FILES['photos'];
                if(!is_array($files['error']??null)||count($files['error'])>6) fail('Envie até seis fotos.');
                foreach($files['error'] as $i=>$error) {
                    $photo=validateImage(['error'=>$error,'size'=>$files['size'][$i]??0,'tmp_name'=>$files['tmp_name'][$i]??'']);
                    if($photo)$photos[]=$photo;
                }
            }
        } else { $city=text($data,'cidade',100,true); $phone=''; }
        db()->beginTransaction();
        query('INSERT INTO users(name,email,password_hash,city) VALUES (?,?,?,?)',[$name,$email,$hash,$city]);
        $id=db()->lastInsertId(); $workshopId=null;
        if ($role==='dono') {
            query('INSERT INTO workshop_owners(id_owner,phone) VALUES (?,?)',[$id,$phone]);
            query('INSERT INTO workshops(trade_name,legal_name,cnpj,description,opening_hours,public_phone,postal_code,street,address_number,complement,neighborhood,city,state_code,fk_owner) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',array_merge($workshop,[$id]));
            $workshopId=db()->lastInsertId(); saveServices($workshopId,$serviceNames);
            if($logo) {
                $file=storeImage($logo); $movedFiles[]=$file;
                query('UPDATE workshops SET logo=? WHERE id_workshop=?',[$file,$workshopId]);
            }
            foreach($photos as $photo) {
                $file=storeImage($photo); $movedFiles[]=$file;
                query('INSERT INTO photos(image_path,fk_workshop) VALUES (?,?)',[$file,$workshopId]);
            }
        } else query('INSERT INTO enthusiast(id_enthusiast) VALUES (?)',[$id]);
        db()->commit(); $movedFiles=[];
        session_regenerate_id(true); $_SESSION['user_id']=$id; $_SESSION['auth_version']=hash('sha256',$hash); $_SESSION['csrf']=bin2hex(random_bytes(32));
        response(['user'=>currentUser(),'csrf'=>$_SESSION['csrf'],'workshopId'=>$workshopId],201);
    }
    if ($action==='login') {
        $email=email($data); $password=$data['senha']??'';
        if (!is_string($password)) fail('E-mail ou senha incorretos.',401);
        $u=query('SELECT id_user,password_hash FROM users WHERE email=?',[$email])->fetch();
        $dummy='pbkdf2-sha256$600000$AAAAAAAAAAAAAAAAAAAAAA==$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=';
        $valid=passwordMatches($password,$u['password_hash']??$dummy);
        if (!$u || !$valid) fail('E-mail ou senha incorretos.',401);
        session_regenerate_id(true); $_SESSION['user_id']=(string)$u['id_user']; $_SESSION['auth_version']=hash('sha256',$u['password_hash']); $_SESSION['csrf']=bin2hex(random_bytes(32));
        query('DELETE FROM web_login_attempts WHERE attempt_key=?',[hash('sha256','email:'.mb_strtolower($email))]);
        response(['user'=>currentUser(),'csrf'=>$_SESSION['csrf']]);
    }
    $u=requireUser();
    if ($action==='logout') { $_SESSION=[]; session_regenerate_id(true); response(['ok'=>true]); }
    if ($action==='profile') {
        $name=text($data,'nome',150,true); $city=text($data,'cidade',100); $phone=text($data,'telefone',20);
        db()->beginTransaction();
        query('UPDATE users SET name=?,city=? WHERE id_user=?',[$name,$city,$u['id']]);
        if ($u['dono']) query('UPDATE workshop_owners SET phone=? WHERE id_owner=?',[$phone,$u['id']]);
        db()->commit(); response(['user'=>currentUser()]);
    }
    if ($action==='password') {
        $old=$data['senhaAtual']??''; $new=$data['senha']??'';
        if (!is_string($old)||!is_string($new)) fail('Senha inválida.');
        $stored=query('SELECT password_hash FROM users WHERE id_user=?',[$u['id']])->fetchColumn();
        if (!passwordMatches($old,$stored)) fail('Senha atual incorreta.',403);
        $hash=passwordHash($new);
        query('UPDATE users SET password_hash=? WHERE id_user=?',[$hash,$u['id']]);
        $_SESSION['auth_version']=hash('sha256',$hash);
        session_regenerate_id(true); response(['ok'=>true]);
    }
    if ($action==='state') {
        $key=$data['key']??''; $value=$data['value']??null;
        if (!in_array($key,['saved','checks','preferences'],true)) fail('Preferência inválida.');
        if (!is_array($value) || count($value)>1000) fail('Dados inválidos.');
        if ($key==='saved') {
            if (!array_is_list($value)) fail('Favoritos inválidos.');
            $available=array_column(catalog()['guides'],'id');
            foreach($value as $id) if (!is_string($id)||!in_array($id,$available,true)) fail('Guia não encontrado.');
            $value=array_values(array_unique($value));
        } elseif ($key==='checks') {
            foreach($value as $id=>$checked) if (!is_string($id)||strlen($id)>1000||!is_bool($checked)) fail('Checklist inválido.');
            $value=(object)$value;
        } else {
            $names=$value['especialidades']??[];
            if (!is_array($names)||count($names)>25) fail('Preferências inválidas.');
            $value=['cidade'=>text($value,'cidade',100),'especialidades'=>array_map(fn($v)=>text(['item'=>$v],'item',100,true),$names)];
        }
        query("INSERT IGNORE INTO user_site_state(fk_user,saved,checks,preferences) VALUES (?,JSON_ARRAY(),JSON_OBJECT(),JSON_OBJECT())",[$u['id']]);
        // A coluna vem exclusivamente da lista fixa acima.
        query("UPDATE user_site_state SET `$key`=? WHERE fk_user=?",[json_encode($value,JSON_THROW_ON_ERROR),$u['id']]);
        response(['ok'=>true]);
    }
    if ($action==='workshop-save') {
        if (!$u['dono']) fail('Apenas donos podem cadastrar oficinas.',403);
        $values=workshopData($data); $services=services($data);
        $id=isset($data['id']) && $data['id']!=='' ? positiveId($data['id']) : null;
        db()->beginTransaction();
        if ($id) {
            ownWorkshop($id,$u);
            query('UPDATE workshops SET trade_name=?,legal_name=?,cnpj=?,description=?,opening_hours=?,public_phone=?,postal_code=?,street=?,address_number=?,complement=?,neighborhood=?,city=?,state_code=? WHERE id_workshop=? AND fk_owner=?',array_merge($values,[$id,$u['id']]));
        } else {
            query('INSERT INTO workshops(trade_name,legal_name,cnpj,description,opening_hours,public_phone,postal_code,street,address_number,complement,neighborhood,city,state_code,fk_owner) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)',array_merge($values,[$u['id']]));
            $id=db()->lastInsertId();
        }
        saveServices($id,$services); db()->commit(); response(['id'=>$id]);
    }
    if ($action==='workshop-delete') {
        $id=positiveId($data['id']??''); ownWorkshop($id,$u);
        $files=query('SELECT image_path FROM photos WHERE fk_workshop=?',[$id])->fetchAll(PDO::FETCH_COLUMN);
        $files[]=query('SELECT logo FROM workshops WHERE id_workshop=?',[$id])->fetchColumn();
        query('DELETE FROM workshops WHERE id_workshop=? AND fk_owner=?',[$id,$u['id']]);
        foreach($files as $file) if (is_string($file)&&mediaUrl($file)) { $path=config()['uploads'].'/'.$file; if(is_file($path)) unlink($path); }
        response(['ok'=>true]);
    }
    if ($action==='review-save') {
        if (!$u['entusiasta']) fail('Apenas entusiastas podem avaliar oficinas.',403);
        $id=positiveId($data['workshopId']??''); $stars=$data['estrelas']??null;
        if (!is_int($stars)||$stars<1||$stars>5) fail('Escolha de 1 a 5 estrelas.');
        $description=text($data,'descricao',3000,true);
        $w=query('SELECT fk_owner FROM workshops WHERE id_workshop=?',[$id])->fetch();
        if (!$w) fail('Oficina não encontrada.',404);
        if ((string)$w['fk_owner']===$u['id']) fail('Você não pode avaliar sua própria oficina.',403);
        query('INSERT INTO reviews(stars,description,fk_enthusiast,fk_workshop) VALUES (?,?,?,?) ON DUPLICATE KEY UPDATE stars=VALUES(stars),description=VALUES(description)',[$stars,$description,$u['id'],$id]);
        response(['ok'=>true]);
    }
    if ($action==='review-delete') {
        $id=positiveId($data['id']??'');
        if (!query('DELETE FROM reviews WHERE id_review=? AND fk_enthusiast=?',[$id,$u['id']])->rowCount()) fail('Avaliação não encontrada na sua conta.',404);
        response(['ok'=>true]);
    }
    if ($action==='photo-delete') {
        $id=positiveId($data['id']??'');
        $photo=query('SELECT p.* FROM photos p JOIN workshops w ON w.id_workshop=p.fk_workshop WHERE p.id_photo=? AND w.fk_owner=?',[$id,$u['id']])->fetch();
        if (!$photo) fail('Foto não encontrada na sua oficina.',404);
        query('DELETE FROM photos WHERE id_photo=?',[$id]);
        if (mediaUrl($photo['image_path']) && is_file(config()['uploads'].'/'.$photo['image_path'])) unlink(config()['uploads'].'/'.$photo['image_path']);
        response(['ok'=>true]);
    }
    fail('Ação não encontrada.',404);
} catch (PDOException $e) {
    foreach($movedFiles as $file) { $path=config()['uploads'].'/'.$file; if(is_file($path)) unlink($path); }
    if (isset($pdo) && $pdo->inTransaction()) $pdo->rollBack();
    // db() pode ter sido aberto em outra função; não reconecta quando a conexão falhou.
    try { if (db()->inTransaction()) db()->rollBack(); } catch (Throwable $ignored) {}
    $code=$e->errorInfo[1]??0;
    if ($code===1062) fail('Este e-mail ou CNPJ já está cadastrado.',409);
    if ($code===1451 || $code===1452) fail('Não foi possível concluir: confira os registros vinculados.',409);
    error_log('Garagem database error: '.$e->getCode());
    fail('Não foi possível acessar o banco. Confira a instalação e a configuração local.',503);
} catch (JsonException $e) { fail('Dados JSON inválidos.',400); }
catch (Throwable $e) {
    foreach($movedFiles as $file) { $path=config()['uploads'].'/'.$file; if(is_file($path)) unlink($path); }
    try { if (db()->inTransaction()) db()->rollBack(); } catch (Throwable $ignored) {}
    error_log('Garagem server error: '.get_class($e)); fail('Não foi possível concluir a operação.',500);
}
