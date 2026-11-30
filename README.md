# Garagem — documentação técnica

Projeto de consulta a guias de modificações automotivas, oficinas e avaliações. O site PHP e o console Java compartilham o banco MySQL `garagem2`.

**Integrante:** Matheus Otávio Salvador.

## Aplicação em funcionamento

<img src="docs/imagens/site-demonstracao.png" alt="Site Garagem durante a demonstração" width="900">

## Funcionalidades

- Cadastro de entusiastas e donos de oficina.
- Ao cadastrar um dono no Java, o menu continua com os dados da primeira oficina. O responsável e a oficina são salvos na mesma transação, com vínculo automático; um erro desfaz o cadastro.
- CRUD de usuários, oficinas, guias e avaliações no console.
- Site com cadastro, login, guias, oficinas, avaliações e preferências por usuário.
- O catálogo exibe somente oficinas cadastradas e avaliações gravadas por usuários.

## Organização e arquitetura

| Pasta | Conteúdo |
|---|---|
| `java/Garagem/src/Model` | Entidades, construtores, atributos e métodos de acesso |
| `java/Garagem/src/View` | Menu e entrada de dados no console |
| `java/Garagem/src/Controller` | Coordenação das operações entre View e Model |
| `java/Garagem/src/DAO` | Persistência com JDBC, PreparedStatement e transações |
| `java/Garagem/src/Util` | Conexão, validações e proteção das senhas |
| `java/Garagem/database/schema.sql` | Estrutura do banco para o console Java |
| `java/Garagem/tests` | Testes de integração e do console |
| `site/garagem` | Site PHP, CSS, JavaScript e imagens |
| `site/garagem/database` | Estrutura e dados iniciais usados pelo site |
| `diagramas` | Modelos de referência do projeto |

A View recebe os dados e mostra os resultados. O Controller coordena o fluxo, e os DAOs executam as operações no banco. A herança aparece nos perfis `Enthusiast` e `WorkshopOwner`, derivados de `User`.

## Fluxo entre as aplicações

```text
Navegador (HTML, CSS e JavaScript)
    → requisições HTTP para a API PHP
    → PDO / MySQL garagem2

Console Java
    → View → Controller → DAO
    → JDBC / MySQL garagem2
```

O PHP atende as requisições do site. O Java é um console administrativo independente: o compartilhamento ocorre pelos registros do MySQL, sem chamadas HTTP do navegador para o Java.

### Interface web e API PHP

- [`js/conta.js`](site/garagem/js/conta.js) centraliza as chamadas com `fetch`, trata respostas JSON e envia o token CSRF nas operações de escrita.
- [`api/index.php`](site/garagem/api/index.php) seleciona a operação pelo parâmetro `action`, controla a sessão e executa os fluxos de cadastro, autenticação e edição.
- [`api/bootstrap.php`](site/garagem/api/bootstrap.php) concentra a conexão PDO, consultas parametrizadas, validações, identificação do usuário e verificação de propriedade da oficina.
- [`api/catalog.php`](site/garagem/api/catalog.php) consulta guias, oficinas e avaliações para montar o catálogo retornado ao navegador.
- [`api/upload.php`](site/garagem/api/upload.php) trata o envio de imagens; os caminhos são associados aos registros no banco.

`GET api/index.php?action=bootstrap` retorna catálogo, usuário autenticado, estado salvo e token CSRF. As operações de escrita usam POST. Os dados seguem em JSON, exceto os fluxos com arquivos, que usam `FormData`. Erros da API retornam um campo `error` e um status HTTP; o JavaScript apresenta a mensagem correspondente.

### Persistência e autenticação

O PHP usa PDO com prepared statements nativos e exceções. O Java utiliza JDBC e `PreparedStatement`. O cadastro conjunto de responsável e oficina usa transação para evitar que apenas parte dos registros seja salva.

PHP e Java gravam senhas no formato `pbkdf2-sha256$600000$salt$hash`: PBKDF2-HMAC-SHA256, 600.000 iterações, salt aleatório de 16 bytes e hash de 32 bytes, com salt e hash em Base64. As implementações estão em `api/bootstrap.php` e `java/Garagem/src/Util/PasswordHasher.java`.

No site, a autenticação usa sessão PHP. O cookie é HttpOnly e SameSite=Lax; o atributo Secure depende de HTTPS. As alterações exigem token CSRF, e as operações sobre oficinas conferem o vínculo com o usuário autenticado. O console usa diretamente as permissões da conta MySQL configurada.

## Relacionamento entre tabelas

`users.id_user` identifica o usuário. `workshop_owners.id_owner` referencia esse usuário e identifica seu perfil de dono. `workshops.fk_owner` referencia o dono da oficina. Um dono pode ter várias oficinas.

O cadastro inicial do dono e da oficina ocorre em um único fluxo. O menu Oficinas permite incluir outras oficinas para um dono existente. A exclusão do responsável é bloqueada enquanto houver oficinas vinculadas. Avaliações relacionam entusiastas e oficinas.

### Compatibilidade com o banco alterado manualmente

O PHP, os DAOs Java e os scripts de instalação usam `users` para usuários comuns e `workshop_owners` para identificar os donos. As avaliações referenciam `users` por `reviews.fk_user`, conforme o export fornecido em 28/11/2026. A tabela `enthusiast` não é utilizada.

A atualização do código não executa alterações no banco existente. Instalações antigas que ainda utilizem `enthusiast` e `reviews.fk_enthusiast` precisam da migração previamente conferida; os scripts de instalação não são scripts de migração.

## Tecnologias

Java 17+, JDBC, MySQL 8.0.16+, MySQL Connector/J, PHP 8, HTML, CSS e JavaScript. O console usa apenas Java e o driver JDBC, sem framework.

## Banco MySQL

O [SQL completo](database/01_banco_principal.sql) contém as 17 tabelas e os guias iniciais. Veja [como instalar pelo Workbench e conferir os dados](database/README.md). As consultas de teste ficam separadas em `database/testes`.

### Configuração das conexões

| Aplicação | Configuração existente |
|---|---|
| Java | `DB_URL`, `DB_USER` e `DB_PASSWORD`; alternativamente, arquivo indicado por `GARAGEM_DB_CONFIG` ou `.garagem/db.properties` na pasta do usuário |
| PHP | Arquivo indicado por `GARAGEM_CONFIG`; na instalação XAMPP descrita abaixo, `C:/xampp/garagem-config.php`. Na ausência de valores locais, utiliza `GARAGEM_DSN`, `DB_USER` e `DB_PASSWORD` |

No Java, variáveis de ambiente têm prioridade sobre o arquivo. No PHP, os valores do arquivo local têm prioridade sobre os padrões obtidos do ambiente. As credenciais ficam fora do repositório. Para compartilhar os dados, as duas conexões precisam apontar para o mesmo servidor e schema.

## Executar o Java

1. Instale JDK 17 ou superior e MySQL 8. Configure `java` e `javac` no PATH.
2. Para uma instalação nova, execute `java/Garagem/database/schema.sql` no MySQL Workbench. O script cria tabelas ausentes; não migra estruturas antigas incompatíveis.
3. Configure `DB_URL`, `DB_USER` e `DB_PASSWORD` no ambiente do processo. A URL padrão é `jdbc:mysql://localhost:3306/garagem2`. Também é possível usar `%USERPROFILE%/.garagem/db.properties`, com essas mesmas chaves. Não publique esse arquivo.
4. Abra `java/Garagem/abrir.cmd` no Windows. Ele compila e executa o programa.

No IntelliJ, abra `java/Garagem`, selecione o JDK e marque `src` como Sources Root. Adicione `lib/mysql-connector-j-26.7.0.jar` em **Project Structure → Modules → Dependencies** e execute `Main`.

## Executar o site e integrar ao Java

1. Instale PHP com PDO MySQL (por exemplo, XAMPP) e mantenha o MySQL 8 em execução.
2. Na raiz deste repositório, execute pelo PowerShell: `powershell -ExecutionPolicy Bypass -File .\configurar-garagem.ps1`.
3. Informe o usuário administrador do MySQL e a senha na solicitação oculta. O instalador cria as tabelas ausentes, os dados iniciais e a configuração local, sem apagar dados existentes.
4. Copie `site/garagem` para `C:/xampp/htdocs/garagem`, inicie o Apache e abra `http://localhost/garagem/`.
5. Execute o Java para acessar o mesmo banco.

GitHub Pages não executa PHP/MySQL. Consulte também [instalação do site](site/garagem/LEIA-ME.txt).

## Testes

Em 30/11/2026, com o esquema sem `enthusiast`, passaram 44 verificações web de cadastro/layout, 77 de API/permissões/persistência, 46 de integração Java e 25 do console. Também foi verificada a integração PHP/Java: leitura dos cadastros, hash de senha compartilhado, gravações Java refletidas no site e revogação de sessões após troca de senha. Os testes de escrita usaram a instância isolada na porta 3308; no site local foi feita uma conferência de leitura do catálogo e de erros JavaScript.

Em 25/11/2026, passaram 44 verificações de integração e 25 de console em MySQL isolado na porta 3308. Foram verificados CRUD, validações, transações, cadastro conjunto de dono/oficina, interrupção do preenchimento e reversão quando os dados da oficina são inválidos. Os registros dos testes foram removidos.

Os testes Java recusam a execução fora de um banco de teste com nome `garagem_java_test_<número>` na porta 3308. Veja os comandos no [README do Java](java/Garagem/README.md). Não use o banco real para testes destrutivos.

Os resultados acima são históricos e não comprovam compatibilidade com as alterações manuais posteriores no banco. Há também testes web em [`tests/web`](tests/web), separados dos testes Java e das consultas de conferência do SQL.

## Possibilidade futura: agente de IA para legislação de trânsito

Uma possibilidade futura é utilizar um agente de IA treinado especificamente para apoiar a transcrição das leis e normas de trânsito usadas nos guias, incluindo os materiais do Detran.

A ideia ainda não foi implementada nem estudada em profundidade. Não há definição de modelo, dados de treinamento, processo de revisão ou integração com o sistema. Ela não faz parte das funcionalidades atuais do Garagem.

## Transparência de IA

O desenvolvimento contou com auxílio do Codex na implementação e revisão do site e do Java, incluindo DAOs, Controller, menu, validações, integração com MySQL, testes e documentação. A versão inicial do projeto foi fornecida pelo aluno, que definiu os requisitos e solicitou os ajustes. Não se atribui ao aluno autoria exclusiva dos trechos produzidos com esse auxílio.

## Limites

O console Java é administrativo e utiliza as permissões da conta MySQL configurada. Alterações feitas nele afetam o banco compartilhado com o site. Os diagramas são referências acadêmicas e podem não representar todas as extensões do site. O cadastro de CNPJ aceita apenas o formato numérico nesta versão.
