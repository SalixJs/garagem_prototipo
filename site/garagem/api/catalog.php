<?php
declare(strict_types=1);

function catalog(): array {
    $guides=[];
    foreach (query('SELECT g.*, c.slug, c.content FROM guides g LEFT JOIN guide_content c ON c.fk_guide=g.id_guide ORDER BY g.id_guide')->fetchAll() as $g) {
        $content=$g['content'] ? json_decode($g['content'],true,512,JSON_THROW_ON_ERROR) : [];
        $guide=array_merge([
            'art'=>'engine','color'=>'','oQueE'=>$g['description']??'', 'beneficios'=>[], 'pontosAtencao'=>[],
            'perguntasParaOficina'=>[],'errosComuns'=>[],'enquadramento'=>'Confira as exigências aplicáveis com o órgão de trânsito.',
            'custoObservacao'=>'Estimativa cadastrada; confirme valores antes de contratar.',
            'legalizacao'=>['dataAtualizacao'=>'a validar','etapas'=>[]],
            'fonte'=>['orgao'=>'','nome'=>'Fonte ainda não cadastrada','referencia'=>'','dataConsulta'=>'a validar'],
        ],$content);
        $guide['id']=$g['slug'] ?: 'guia-'.$g['id_guide'];
        $guide['code']=(string)$g['id_guide'];
        $guide['titulo']=$g['title']; $guide['descricao']=$g['description']??''; $guide['categoria']=$g['category']??'Geral';
        $guide['exigeRegularizacao']=(bool)$g['requires_regularization'];
        $guide['situacaoLegal']=$g['requires_regularization'] ? 'exige-regularizacao' : ($content['situacaoLegal']??'a-consultar');
        $guide['custoEstimado']=$g['estimated_cost']!==null ? 'R$ '.number_format((float)$g['estimated_cost'],2,',','.') : ($content['custoEstimado']??'A consultar');
        $guides[]=$guide;
    }
    $workshops=[];
    foreach(query('SELECT * FROM workshops ORDER BY trade_name')->fetchAll() as $w) {
        $id=(string)$w['id_workshop'];
        $reviews=[];
        foreach(query('SELECT r.*,u.name FROM reviews r JOIN users u ON u.id_user=r.fk_enthusiast WHERE fk_workshop=? ORDER BY r.created_at DESC,r.id_review DESC',[$id])->fetchAll() as $r) {
            $reviews[]=['id'=>(string)$r['id_review'],'userId'=>(string)$r['fk_enthusiast'],'autor'=>$r['name'],'estrelas'=>(int)$r['stars'],'descricao'=>$r['description']??'','data'=>substr($r['created_at'],0,10)];
        }
        $services=query('SELECT s.name FROM services s JOIN workshop_services ws ON ws.fk_service=s.id_service WHERE ws.fk_workshop=? ORDER BY s.name',[$id])->fetchAll(PDO::FETCH_COLUMN);
        $photos=query('SELECT id_photo,image_path FROM photos WHERE fk_workshop=? ORDER BY id_photo',[$id])->fetchAll();
        $workshops[]=[
            'id'=>$id,'ownerId'=>(string)$w['fk_owner'],'nomeFantasia'=>$w['trade_name'],'razaoSocial'=>$w['legal_name'],'cnpj'=>$w['cnpj'],
            'descricao'=>$w['description']??'','logo'=>mediaUrl($w['logo']),'fotos'=>array_map(fn($p)=>['id'=>(string)$p['id_photo'],'url'=>mediaUrl($p['image_path'])],$photos),
            'horarios'=>$w['opening_hours']??'','whatsapp'=>$w['public_phone']??'','cep'=>$w['postal_code'],'logradouro'=>$w['street'],
            'numero'=>$w['address_number'],'complemento'=>$w['complement']??'','bairro'=>$w['neighborhood'],'cidade'=>$w['city'],'uf'=>$w['state_code'],
            'origem'=>'cadastrada','servicos'=>$services,'especialidade'=>$services[0]??'Oficina', 'avaliacoes'=>$reviews,
            'totalAvaliacoes'=>count($reviews),'notaMedia'=>count($reviews) ? array_sum(array_column($reviews,'estrelas'))/count($reviews) : null,'distanciaKm'=>null,
        ];
    }
    foreach(query('SELECT slug,content FROM workshop_examples ORDER BY slug')->fetchAll() as $row) {
        $example=json_decode($row['content'],true,512,JSON_THROW_ON_ERROR);
        $example['id']=$row['slug']; $example['ownerId']=null;
        $example['exemplo']=true; $example['origem']='prototipo-figma'; $example['whatsapp']='';
        $workshops[]=$example;
    }
    return ['guides'=>$guides,'workshops'=>$workshops];
}
function mediaUrl(?string $path): ?string {
    return $path && preg_match('/^[a-f0-9]{40}\.(jpg|png|webp)$/D',$path) ? 'api/index.php?action=media&file='.$path : null;
}
function state(?array $u): array {
    $empty=['saved'=>[],'checks'=>new stdClass(),'preferences'=>new stdClass()];
    if (!$u) return $empty;
    $row=query('SELECT saved, checks, preferences FROM user_site_state WHERE fk_user=?',[$u['id']])->fetch();
    return $row ? array_map(fn($value)=>json_decode($value,false,512,JSON_THROW_ON_ERROR),$row) : $empty;
}
