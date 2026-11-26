# Garagem

Projeto de consulta a guias de modificações automotivas, oficinas e avaliações. O site PHP e o console Java compartilham o banco MySQL `garagem2`.

**Integrante:** Matheus Otávio Salvador.

## Aplicação em funcionamento

<img src="docs/imagens/site-demonstracao.png" alt="Site Garagem durante a demonstração" width="900">

## Funcionalidades

- Cadastro de entusiastas e donos de oficina.
- Ao cadastrar um dono no Java, o menu continua com os dados da primeira oficina. O responsável e a oficina são salvos na mesma transação, com vínculo automático; um erro desfaz o cadastro.
- CRUD de usuários, oficinas, guias e avaliações no console.
- Site com cadastro, login, guias, oficinas, avaliações e preferências por usuário.
- ACF Performance e Patrick Suspensões aparecem como exemplos no site.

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

## Relacionamento entre tabelas

`users.id_user` identifica o usuário. `workshop_owners.id_owner` referencia esse usuário e identifica seu perfil de dono. `workshops.fk_owner` referencia o dono da oficina. Um dono pode ter várias oficinas.

O cadastro inicial do dono e da oficina ocorre em um único fluxo. O menu Oficinas permite incluir outras oficinas para um dono existente. A exclusão do responsável é bloqueada enquanto houver oficinas vinculadas. Avaliações relacionam entusiastas e oficinas.

## Tecnologias

Java 17+, JDBC, MySQL 8.0.16+, MySQL Connector/J, PHP 8, HTML, CSS e JavaScript. O console usa apenas Java e o driver JDBC, sem framework.

## Banco MySQL

O [SQL completo](database/01_banco_principal.sql) contém as 19 tabelas, os guias e as oficinas de exemplo. Veja [como instalar pelo Workbench e conferir os dados](database/README.md). As consultas de teste ficam separadas em `database/testes`.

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

Em 25/11/2026, passaram 44 verificações de integração e 25 de console em MySQL isolado na porta 3308. Foram verificados CRUD, validações, transações, cadastro conjunto de dono/oficina, interrupção do preenchimento e reversão quando os dados da oficina são inválidos. Os registros dos testes foram removidos.

Os testes Java recusam a execução fora de um banco de teste com nome `garagem_java_test_<número>` na porta 3308. Veja os comandos no [README do Java](java/Garagem/README.md). Não use o banco real para testes destrutivos.

## Transparência de IA

O desenvolvimento contou com auxílio do Codex na implementação e revisão do site e do Java, incluindo DAOs, Controller, menu, validações, integração com MySQL, testes e documentação. A versão inicial do projeto foi fornecida pelo aluno, que definiu os requisitos e solicitou os ajustes. Não se atribui ao aluno autoria exclusiva dos trechos produzidos com esse auxílio.

## Limites

O console Java é administrativo e utiliza as permissões da conta MySQL configurada. Alterações feitas nele afetam o banco compartilhado com o site. Os diagramas são referências acadêmicas e podem não representar todas as extensões do site. O cadastro de CNPJ aceita apenas o formato numérico nesta versão.
