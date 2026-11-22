<?php
declare(strict_types=1);
function validateImage(?array $file): ?array {
    if (!$file || ($file['error']??null)===UPLOAD_ERR_NO_FILE) return null;
    if (!isset($file['error'],$file['size'],$file['tmp_name']) || !is_int($file['error']) || $file['error']!==UPLOAD_ERR_OK || !is_string($file['tmp_name'])) fail('Não foi possível receber a imagem. Limite: 5 MB.');
    if ($file['size']>5*1024*1024 || !is_uploaded_file($file['tmp_name'])) fail('Envie uma imagem de até 5 MB.');
    $mime=(new finfo(FILEINFO_MIME_TYPE))->file($file['tmp_name']);
    $extensions=['image/jpeg'=>'jpg','image/png'=>'png','image/webp'=>'webp'];
    $size=@getimagesize($file['tmp_name']);
    if (!isset($extensions[$mime]) || !$size || $size[0]>12000 || $size[1]>12000 || $size[0]*$size[1]>40000000) fail('Use PNG, JPEG ou WebP válido, até 40 megapixels.');
    return ['tmp'=>$file['tmp_name'],'extension'=>$extensions[$mime]];
}
function storeImage(array $image): string {
    $dir=config()['uploads'];
    if (!is_dir($dir) && !mkdir($dir,0700,true)) throw new RuntimeException('Armazenamento indisponível.');
    $name=bin2hex(random_bytes(20)).'.'.$image['extension'];
    if (!move_uploaded_file($image['tmp'],$dir.'/'.$name)) throw new RuntimeException('Falha ao salvar imagem.');
    return $name;
}
