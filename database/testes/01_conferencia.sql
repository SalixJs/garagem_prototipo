-- Consultas de conferência; não inserem nem removem dados.
USE garagem2;
SELECT TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=DATABASE() ORDER BY TABLE_NAME;
SELECT 'guias' AS conjunto,COUNT(*) AS quantidade FROM guides
UNION ALL SELECT 'conteudo_guias',COUNT(*) FROM guide_content
UNION ALL SELECT 'oficinas_exemplo',COUNT(*) FROM workshop_examples;
SELECT u.id_user,u.name,w.id_workshop,w.trade_name
FROM users u JOIN workshop_owners o ON o.id_owner=u.id_user
JOIN workshops w ON w.fk_owner=o.id_owner;
SELECT TABLE_NAME,COLUMN_NAME,REFERENCED_TABLE_NAME,REFERENCED_COLUMN_NAME
FROM information_schema.KEY_COLUMN_USAGE
WHERE TABLE_SCHEMA=DATABASE() AND REFERENCED_TABLE_NAME IS NOT NULL;
