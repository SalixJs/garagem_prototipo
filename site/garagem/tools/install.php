<?php
declare(strict_types=1);
if (PHP_SAPI!=='cli') { http_response_code(404); exit; }
// Credenciais chegam por stdin, nunca pela linha de comando ou pelos logs.
try {
    $settings=json_decode(stream_get_contents(STDIN),true,32,JSON_THROW_ON_ERROR);
    $host=$settings['host']??'127.0.0.1'; $port=(int)($settings['port']??3306); $database=$settings['database']??'garagem2';
    if (!preg_match('/^[a-zA-Z0-9_]+$/D',$database) || !in_array($host,['127.0.0.1','localhost'],true) || $port<1 || $port>65535) throw new RuntimeException('Destino inválido.');
    $pdo=new PDO("mysql:host=$host;port=$port;charset=utf8mb4",$settings['adminUser'],$settings['adminPassword'],[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $schema=file_get_contents(dirname(__DIR__,3).'/java/Garagem/database/schema.sql');
    // Não tenta converter um esquema diferente: detecta antes de criar tabelas.
    preg_match_all('/CREATE TABLE IF NOT EXISTS (\w+) \((.*?)\) ENGINE=/s',$schema,$tables,PREG_SET_ORDER);
    foreach($tables as $table) {
        $stmt=$pdo->prepare('SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME=?');
        $stmt->execute([$database,$table[1]]); $existing=$stmt->fetchAll(PDO::FETCH_COLUMN);
        if (!$existing) continue;
        preg_match_all('/^\s*`?(\w+)`?\s+(?:BIGINT|VARCHAR|CHAR|TEXT|DATETIME|DATE|SMALLINT|TINYINT|BOOLEAN|DECIMAL)\b/m',$table[2],$columns);
        $missing=array_diff($columns[1],$existing);
        if ($missing) throw new RuntimeException('Esquema existente diferente em '.$table[1].': faltam '.implode(', ',$missing).'. Nenhuma migração destrutiva foi aplicada.');
    }
    $schema=str_replace('garagem2',$database,$schema);
    $pdo->exec($schema);
    $pdo->exec(file_get_contents(dirname(__DIR__).'/database/web.sql'));
    $guides=json_decode(file_get_contents(dirname(__DIR__).'/database/guides.json'),true,512,JSON_THROW_ON_ERROR);
    $pdo->beginTransaction();
    foreach($guides as $guide) {
        $stmt=$pdo->prepare('SELECT fk_guide FROM guide_content WHERE slug=?'); $stmt->execute([$guide['id']]);
        if($stmt->fetchColumn()) continue;
        $stmt=$pdo->prepare('SELECT id_guide FROM guides WHERE title=? ORDER BY id_guide LIMIT 1'); $stmt->execute([$guide['titulo']]); $id=$stmt->fetchColumn();
        if(!$id) {
            $stmt=$pdo->prepare('INSERT INTO guides(title,description,category,requires_regularization) VALUES (?,?,?,?)');
            $stmt->execute([$guide['titulo'],$guide['descricao'],$guide['categoria'],(int)$guide['exigeRegularizacao']]); $id=$pdo->lastInsertId();
        }
        $stmt=$pdo->prepare('INSERT IGNORE INTO guide_content(fk_guide,slug,content) VALUES (?,?,?)'); $stmt->execute([$id,$guide['id'],json_encode($guide,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR)]);
    }
    foreach(json_decode(file_get_contents(dirname(__DIR__).'/database/workshop-examples.json'),true,512,JSON_THROW_ON_ERROR) as $example) {
        $stmt=$pdo->prepare('INSERT IGNORE INTO workshop_examples(slug,content) VALUES (?,?)');
        $stmt->execute([$example['id'],json_encode($example,JSON_UNESCAPED_UNICODE|JSON_THROW_ON_ERROR)]);
    }
    $pdo->commit();
    $appUser=$settings['adminUser']; $appPassword=$settings['adminPassword'];
    if ($settings['createAppUser']??true) {
        $appUser='garagem_'.bin2hex(random_bytes(4)); $appPassword=bin2hex(random_bytes(24));
        $account=$pdo->quote($appUser)."@'localhost'";
        $pdo->exec('CREATE USER '.$account.' IDENTIFIED BY '.$pdo->quote($appPassword));
        $pdo->exec('GRANT SELECT,INSERT,UPDATE,DELETE ON `'.$database.'`.* TO '.$account);
    }
    $config=['dsn'=>"mysql:host=$host;port=$port;dbname=$database;charset=utf8mb4",'user'=>$appUser,'password'=>$appPassword,'uploads'=>$settings['uploads']];
    // Confirma a conta de aplicação antes de gravar a configuração.
    new PDO($config['dsn'],$appUser,$appPassword,[PDO::ATTR_ERRMODE=>PDO::ERRMODE_EXCEPTION]);
    $file=$settings['configFile'];
    if(!is_dir(dirname($file))) mkdir(dirname($file),0700,true);
    if (file_put_contents($file,"<?php\nreturn ".var_export($config,true).";\n",LOCK_EX)===false) throw new RuntimeException('Não foi possível gravar a configuração.');
    if(isset($settings['javaConfig'])) {
        $javaFile=$settings['javaConfig'];
        if(!is_dir(dirname($javaFile))) mkdir(dirname($javaFile),0700,true);
        $escape=fn($s)=>str_replace(["\\","\n","\r"],["\\\\","\\n","\\r"],$s);
        $properties="DB_URL=jdbc:mysql://$host:$port/$database\nDB_USER=".$escape($appUser)."\nDB_PASSWORD=".$escape($appPassword)."\n";
        if(file_put_contents($javaFile,$properties,LOCK_EX)===false) throw new RuntimeException('Não foi possível gravar a configuração Java.');
    }
    echo "Instalação concluída. Schema e guias preparados sem apagar registros.\n";
    echo "Configuração PHP: $file\n";
} catch (Throwable $e) {
    if(isset($pdo)&&$pdo->inTransaction()) $pdo->rollBack();
    if($e instanceof PDOException) fwrite(STDERR,"Não foi possível conectar/instalar. Confira a senha do Workbench e o serviço MySQL. Código: ".$e->getCode()."\n");
    else fwrite(STDERR,$e->getMessage()."\n");
    exit(1);
}
