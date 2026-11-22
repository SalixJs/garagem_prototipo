<?php
declare(strict_types=1);
$u=requireUser();
$id=positiveId($_POST['workshopId']??'');
$kind=$_POST['kind']??'photo';
if (!in_array($kind,['photo','logo'],true)) fail('Tipo de imagem inválido.');
ownWorkshop($id,$u);
$image=validateImage($_FILES['image']??null);
if (!$image) fail('Selecione uma imagem.');
$dir=config()['uploads'];
$old=null;
db()->beginTransaction();
query('SELECT id_workshop FROM workshops WHERE id_workshop=? AND fk_owner=? FOR UPDATE',[$id,$u['id']]);
ownWorkshop($id,$u);
if ($kind==='photo' && (int)query('SELECT COUNT(*) FROM photos WHERE fk_workshop=?',[$id])->fetchColumn()>=6) fail('Cada oficina pode ter até seis fotos.');
$name=storeImage($image);
try {
    if ($kind==='logo') {
        $old=query('SELECT logo FROM workshops WHERE id_workshop=?',[$id])->fetchColumn();
        query('UPDATE workshops SET logo=? WHERE id_workshop=?',[$name,$id]);
    } else query('INSERT INTO photos(image_path,fk_workshop) VALUES (?,?)',[$name,$id]);
    db()->commit();
} catch (Throwable $e) { if (is_file($dir.'/'.$name)) unlink($dir.'/'.$name); throw $e; }
if (is_string($old) && mediaUrl($old) && is_file($dir.'/'.$old)) unlink($dir.'/'.$old);
response(['url'=>mediaUrl($name)],201);
