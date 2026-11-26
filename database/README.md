# MySQL do Garagem

`01_banco_principal.sql` reúne as 18 tabelas usadas pelo Java e pelo site, os 11 guias iniciais. É uma instalação para MySQL 8.0.16 ou superior, no banco `garagem2`.

## Instalar pelo Workbench

1. Instale e inicie o **MySQL Server**. O Workbench é o cliente usado para acessar o servidor.
2. Abra uma conexão com uma conta autorizada a criar o banco e suas tabelas.
3. Abra `01_banco_principal.sql` e execute o arquivo inteiro. Não selecione apenas um trecho.
4. Atualize a lista de schemas e abra `garagem2`.
5. Execute `testes/01_conferencia.sql`. Em uma instalação nova haverá 18 tabelas, 11 guias, 11 conteúdos de guias. O resultado do vínculo entre donos e oficinas estará vazio até haver cadastros.

O arquivo pode ser repetido sem duplicar os dados iniciais. Não apaga registros nem atualiza conteúdo que já exista; também não corrige tabelas incompatíveis. Use uma conexão sem transação pendente.

## Conectar as aplicações

Para configurar Java e PHP juntos, use `configurar-garagem.ps1` na raiz do repositório. O instalador também cria uma conta restrita de aplicação e grava as credenciais fora do projeto. O SQL sozinho não cria essa conta nem configura as aplicações.

Para usar apenas Java, configure `DB_URL`, `DB_USER` e `DB_PASSWORD` conforme o README da raiz. A URL é `jdbc:mysql://localhost:3306/garagem2`.

## Origem dos scripts

Este arquivo consolidado corresponde a `java/Garagem/database/schema.sql`, `site/garagem/database/web.sql` e `guides.json`. Ao alterar essas fontes, atualize também a versão consolidada. As consultas de `testes` são somente de leitura; os testes automatizados de CRUD ficam em `java/Garagem/tests` e exigem um banco isolado.

O repositório contém os scripts; o servidor MySQL e o Workbench são instalados separadamente. Não há backup de senhas ou dados pessoais.

Instalações antigas podem conservar `workshop_examples`; a aplicação não consulta mais essa tabela. A atualização não apaga cadastros existentes. Os valores fictícios dos guias não são exibidos; custos sem estimativa cadastrada aparecem como “A consultar”.
