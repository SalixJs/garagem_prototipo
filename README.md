# Garagem â€” documentaÃ§Ã£o tÃ©cnica

Projeto de consulta a guias de modificaÃ§Ãµes automotivas, oficinas e avaliaÃ§Ãµes. O site PHP e o console Java compartilham o banco MySQL `garagem2`.

**Integrante:** Matheus OtÃ¡vio Salvador.

## AplicaÃ§Ã£o em funcionamento

<img src="docs/imagens/site-demonstracao.png" alt="Site Garagem durante a demonstraÃ§Ã£o" width="900">

## Funcionalidades

- Cadastro de entusiastas e donos de oficina.
- Ao cadastrar um dono no Java, o menu continua com os dados da primeira oficina. O responsÃ¡vel e a oficina sÃ£o salvos na mesma transaÃ§Ã£o, com vÃ­nculo automÃ¡tico; um erro desfaz o cadastro.
- CRUD de usuÃ¡rios, oficinas, guias e avaliaÃ§Ãµes no console.
- Site com cadastro, login, guias, oficinas, avaliaÃ§Ãµes e preferÃªncias por usuÃ¡rio.
- O catÃ¡logo exibe somente oficinas cadastradas e avaliaÃ§Ãµes gravadas por usuÃ¡rios.

## OrganizaÃ§Ã£o e arquitetura

| Pasta | ConteÃºdo |
|---|---|
| `java/Garagem/src/Model` | Entidades, construtores, atributos e mÃ©todos de acesso |
| `java/Garagem/src/View` | Menu e entrada de dados no console |
| `java/Garagem/src/Controller` | CoordenaÃ§Ã£o das operaÃ§Ãµes entre View e Model |
| `java/Garagem/src/DAO` | PersistÃªncia com JDBC, PreparedStatement e transaÃ§Ãµes |
| `java/Garagem/src/Util` | ConexÃ£o, validaÃ§Ãµes e proteÃ§Ã£o das senhas |
| `java/Garagem/database/schema.sql` | Estrutura do banco para o console Java |
| `java/Garagem/tests` | Testes de integraÃ§Ã£o e do console |
| `site/garagem` | Site PHP, CSS, JavaScript e imagens |
| `site/garagem/database` | Estrutura e dados iniciais usados pelo site |
| `diagramas` | Modelos de referÃªncia do projeto |

A View recebe os dados e mostra os resultados. O Controller coordena o fluxo, e os DAOs executam as operaÃ§Ãµes no banco. A heranÃ§a aparece nos perfis `Enthusiast` e `WorkshopOwner`, derivados de `User`.

## Fluxo entre as aplicaÃ§Ãµes

```text
Navegador (HTML, CSS e JavaScript)
    â†’ requisiÃ§Ãµes HTTP para a API PHP
    â†’ PDO / MySQL garagem2

Console Java
    â†’ View â†’ Controller â†’ DAO
    â†’ JDBC / MySQL garagem2
```

O PHP atende as requisiÃ§Ãµes do site. O Java Ã© um console administrativo independente: o compartilhamento ocorre pelos registros do MySQL, sem chamadas HTTP do navegador para o Java.

### Interface web e API PHP

- [`js/conta.js`](site/garagem/js/conta.js) centraliza as chamadas com `fetch`, trata respostas JSON e envia o token CSRF nas operaÃ§Ãµes de escrita.
- [`api/index.php`](site/garagem/api/index.php) seleciona a operaÃ§Ã£o pelo parÃ¢metro `action`, controla a sessÃ£o e executa os fluxos de cadastro, autenticaÃ§Ã£o e ediÃ§Ã£o.
- [`api/bootstrap.php`](site/garagem/api/bootstrap.php) concentra a conexÃ£o PDO, consultas parametrizadas, validaÃ§Ãµes, identificaÃ§Ã£o do usuÃ¡rio e verificaÃ§Ã£o de propriedade da oficina.
- [`api/catalog.php`](site/garagem/api/catalog.php) consulta guias, oficinas e avaliaÃ§Ãµes para montar o catÃ¡logo retornado ao navegador.
- [`api/upload.php`](site/garagem/api/upload.php) trata o envio de imagens; os caminhos sÃ£o associados aos registros no banco.

`GET api/index.php?action=bootstrap` retorna catÃ¡logo, usuÃ¡rio autenticado, estado salvo e token CSRF. As operaÃ§Ãµes de escrita usam POST. Os dados seguem em JSON, exceto os fluxos com arquivos, que usam `FormData`. Erros da API retornam um campo `error` e um status HTTP; o JavaScript apresenta a mensagem correspondente.

### PersistÃªncia e autenticaÃ§Ã£o

O PHP usa PDO com prepared statements nativos e exceÃ§Ãµes. O Java utiliza JDBC e `PreparedStatement`. O cadastro conjunto de responsÃ¡vel e oficina usa transaÃ§Ã£o para evitar que apenas parte dos registros seja salva.

PHP e Java gravam senhas no formato `pbkdf2-sha256$600000$salt$hash`: PBKDF2-HMAC-SHA256, 600.000 iteraÃ§Ãµes, salt aleatÃ³rio de 16 bytes e hash de 32 bytes, com salt e hash em Base64. As implementaÃ§Ãµes estÃ£o em `api/bootstrap.php` e `java/Garagem/src/Util/PasswordHasher.java`.

No site, a autenticaÃ§Ã£o usa sessÃ£o PHP. O cookie Ã© HttpOnly e SameSite=Lax; o atributo Secure depende de HTTPS. As alteraÃ§Ãµes exigem token CSRF, e as operaÃ§Ãµes sobre oficinas conferem o vÃ­nculo com o usuÃ¡rio autenticado. O console usa diretamente as permissÃµes da conta MySQL configurada.

## Relacionamento entre tabelas

`users.id_user` identifica o usuÃ¡rio. `workshop_owners.id_owner` referencia esse usuÃ¡rio e identifica seu perfil de dono. `workshops.fk_owner` referencia o dono da oficina. Um dono pode ter vÃ¡rias oficinas.

O cadastro inicial do dono e da oficina ocorre em um Ãºnico fluxo. O menu Oficinas permite incluir outras oficinas para um dono existente. A exclusÃ£o do responsÃ¡vel Ã© bloqueada enquanto houver oficinas vinculadas. AvaliaÃ§Ãµes relacionam entusiastas e oficinas.

### Compatibilidade com o banco alterado manualmente

O PHP, os DAOs Java e os scripts de instalaÃ§Ã£o usam `users` para usuÃ¡rios comuns e `workshop_owners` para identificar os donos. As avaliaÃ§Ãµes referenciam `users` por `reviews.fk_user`, conforme o export fornecido em 28/11/2026. A tabela `enthusiast` nÃ£o Ã© utilizada.

A atualizaÃ§Ã£o do cÃ³digo nÃ£o executa alteraÃ§Ãµes no banco existente. InstalaÃ§Ãµes antigas que ainda utilizem `enthusiast` e `reviews.fk_enthusiast` precisam da migraÃ§Ã£o previamente conferida; os scripts de instalaÃ§Ã£o nÃ£o sÃ£o scripts de migraÃ§Ã£o.

## Tecnologias

Java 17+, JDBC, MySQL 8.0.16+, MySQL Connector/J, PHP 8, HTML, CSS e JavaScript. O console usa apenas Java e o driver JDBC, sem framework.

## Banco MySQL

O [SQL completo](database/01_banco_principal.sql) contÃ©m as 17 tabelas e os guias iniciais. Veja [como instalar pelo Workbench e conferir os dados](database/README.md). As consultas de teste ficam separadas em `database/testes`.

### ConfiguraÃ§Ã£o das conexÃµes

| AplicaÃ§Ã£o | ConfiguraÃ§Ã£o existente |
|---|---|
| Java | `DB_URL`, `DB_USER` e `DB_PASSWORD`; alternativamente, arquivo indicado por `GARAGEM_DB_CONFIG` ou `.garagem/db.properties` na pasta do usuÃ¡rio |
| PHP | Arquivo indicado por `GARAGEM_CONFIG`; na instalaÃ§Ã£o XAMPP descrita abaixo, `C:/xampp/garagem-config.php`. Na ausÃªncia de valores locais, utiliza `GARAGEM_DSN`, `DB_USER` e `DB_PASSWORD` |

No Java, variÃ¡veis de ambiente tÃªm prioridade sobre o arquivo. No PHP, os valores do arquivo local tÃªm prioridade sobre os padrÃµes obtidos do ambiente. As credenciais ficam fora do repositÃ³rio. Para compartilhar os dados, as duas conexÃµes precisam apontar para o mesmo servidor e schema.

## Executar o Java

1. Instale JDK 17 ou superior e MySQL 8. Configure `java` e `javac` no PATH.
2. Para uma instalaÃ§Ã£o nova, execute `java/Garagem/database/schema.sql` no MySQL Workbench. O script cria tabelas ausentes; nÃ£o migra estruturas antigas incompatÃ­veis.
3. Configure `DB_URL`, `DB_USER` e `DB_PASSWORD` no ambiente do processo. A URL padrÃ£o Ã© `jdbc:mysql://localhost:3306/garagem2`. TambÃ©m Ã© possÃ­vel usar `%USERPROFILE%/.garagem/db.properties`, com essas mesmas chaves. NÃ£o publique esse arquivo.
4. Abra `java/Garagem/abrir.cmd` no Windows. Ele compila e executa o programa.

No IntelliJ, abra `java/Garagem`, selecione o JDK e marque `src` como Sources Root. Adicione `lib/mysql-connector-j-26.7.0.jar` em **Project Structure â†’ Modules â†’ Dependencies** e execute `Main`.

## Executar o site e integrar ao Java

1. Instale PHP com PDO MySQL (por exemplo, XAMPP) e mantenha o MySQL 8 em execuÃ§Ã£o.
2. Na raiz deste repositÃ³rio, execute pelo PowerShell: `powershell -ExecutionPolicy Bypass -File .\configurar-garagem.ps1`.
3. Informe o usuÃ¡rio administrador do MySQL e a senha na solicitaÃ§Ã£o oculta. O instalador cria as tabelas ausentes, os dados iniciais e a configuraÃ§Ã£o local, sem apagar dados existentes.
4. Copie `site/garagem` para `C:/xampp/htdocs/garagem`, inicie o Apache e abra `http://localhost/garagem/`.
5. Execute o Java para acessar o mesmo banco.

GitHub Pages nÃ£o executa PHP/MySQL. Consulte tambÃ©m [instalaÃ§Ã£o do site](site/garagem/LEIA-ME.txt).

## Testes

Em 30/11/2026, com o esquema sem `enthusiast`, passaram 44 verificações web de cadastro/layout, 77 de API/permissões/persistência, 46 de integração Java e 25 do console. Também foi verificada a integração PHP/Java: leitura dos cadastros, hash de senha compartilhado, gravações Java refletidas no site e revogação de sessões após troca de senha. Os testes de escrita usaram a instância isolada na porta 3308; no site local foi feita uma conferência de leitura do catálogo e de erros JavaScript.

Em 25/11/2026, passaram 44 verificaÃ§Ãµes de integraÃ§Ã£o e 25 de console em MySQL isolado na porta 3308. Foram verificados CRUD, validaÃ§Ãµes, transaÃ§Ãµes, cadastro conjunto de dono/oficina, interrupÃ§Ã£o do preenchimento e reversÃ£o quando os dados da oficina sÃ£o invÃ¡lidos. Os registros dos testes foram removidos.

Os testes Java recusam a execuÃ§Ã£o fora de um banco de teste com nome `garagem_java_test_<nÃºmero>` na porta 3308. Veja os comandos no [README do Java](java/Garagem/README.md). NÃ£o use o banco real para testes destrutivos.

Os resultados acima sÃ£o histÃ³ricos e nÃ£o comprovam compatibilidade com as alteraÃ§Ãµes manuais posteriores no banco. HÃ¡ tambÃ©m testes web em [`tests/web`](tests/web), separados dos testes Java e das consultas de conferÃªncia do SQL.

## Possibilidade futura: agente de IA para legislaÃ§Ã£o de trÃ¢nsito

Uma possibilidade futura Ã© utilizar um agente de IA treinado especificamente para apoiar a transcriÃ§Ã£o das leis e normas de trÃ¢nsito usadas nos guias, incluindo os materiais do Detran.

A ideia ainda nÃ£o foi implementada nem estudada em profundidade. NÃ£o hÃ¡ definiÃ§Ã£o de modelo, dados de treinamento, processo de revisÃ£o ou integraÃ§Ã£o com o sistema. Ela nÃ£o faz parte das funcionalidades atuais do Garagem.

## TransparÃªncia de IA

O desenvolvimento contou com auxÃ­lio do Codex na implementaÃ§Ã£o e revisÃ£o do site e do Java, incluindo DAOs, Controller, menu, validaÃ§Ãµes, integraÃ§Ã£o com MySQL, testes e documentaÃ§Ã£o. A versÃ£o inicial do projeto foi fornecida pelo aluno, que definiu os requisitos e solicitou os ajustes. NÃ£o se atribui ao aluno autoria exclusiva dos trechos produzidos com esse auxÃ­lio.

## Limites

O console Java Ã© administrativo e utiliza as permissÃµes da conta MySQL configurada. AlteraÃ§Ãµes feitas nele afetam o banco compartilhado com o site. Os diagramas sÃ£o referÃªncias acadÃªmicas e podem nÃ£o representar todas as extensÃµes do site. O cadastro de CNPJ aceita apenas o formato numÃ©rico nesta versÃ£o.
