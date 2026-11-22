# Garagem protótipo

Pacote de continuidade do projeto, reunido em **12/11/2026** para trabalhar em outro computador.

**Para continuar com outro Codex, comece por [RESUMO_PARA_CODEX.md](RESUMO_PARA_CODEX.md).**

## Organização

| Caminho | Conteúdo |
|---|---|
| `bancos/garagem.sql` | Exportação do MySQL 8.0.46: 15 tabelas, todas sem registros |
| `bancos/garagem2.sql` | Exportação do banco existente, ainda sem tabelas |
| `bancos/garagem2-rascunho-nao-executado.sql` | SQL em construção que estava aberto no Workbench; não confundir com o banco exportado |
| `bancos/inventario.json` | Contagem das tabelas e registros no momento da exportação |
| `diagramas/` | Imagens originais GaragemBDLogico e GaragemBDConceitual, dos Downloads |
| `java/Garagem/` | Projeto Java em desenvolvimento |
| `java/clinicaVeterinaria2/` | Projeto de estudo usado como referência de JDBC, DAO e herança |
| `dependencias/` | MySQL Connector/J local, com sua licença |
| `site/garagem/` | Cópia do site em `C:\xampp\htdocs\garagem` |
| `docs/chat-relacoes-mysql.md` | 15 interações do chat “Criar relação entre tabelas no MySQL” |
| `docs/anexos/` | Diagrama anexado ao chat |
| `docs/TRANSFERENCIA.md` | Ajustes feitos nas cópias, limitações e verificações |
| `MANIFESTO.sha256` | Hash SHA-256 dos arquivos entregues, exceto o próprio manifesto |

## Executar o conjunto integrado

1. Inicie o MySQL usado no Workbench.
2. Execute `configurar-garagem.ps1` pelo PowerShell e digite a senha apenas na solicitação oculta.
3. Copie `site/garagem` para `C:/xampp/htdocs/garagem`, inicie o Apache e abra <http://localhost/garagem/>.
4. Abra `java/Garagem` no IntelliJ e execute `Main.java`.

PHP e Java usam o mesmo `garagem2`, incluindo hashes de senha compatíveis. O instalador cria tabelas ausentes, guias editoriais e um usuário de banco restrito ao aplicativo; não apaga dados nem converte silenciosamente um schema diferente. As credenciais ficam fora do projeto: `C:/xampp/garagem-config.php` e `%USERPROFILE%/.garagem/db.properties`.

O site oferece contas reais, sessões, favoritos/checklists por conta, oficinas com serviços/fotos e avaliações. O console Java permanece administrativo. Leia [instalação e limites](site/garagem/LEIA-ME.txt) e [validação da integração](site/garagem/VALIDACAO-E-MAPEAMENTO.md). PHP/MySQL requer servidor próprio; GitHub Pages não executa esta aplicação.

## Restaurar os bancos

Use **MySQL 8.0**, preferencialmente uma versão compatível com a 8.0.46 da origem. O banco incluído no XAMPP pode ser MariaDB; não presuma compatibilidade com os dumps MySQL, principalmente com a collation `utf8mb4_0900_ai_ci` de `garagem2`.

No MySQL Workbench, abra cada dump com **File → Open SQL Script**, conecte ao servidor de destino e execute. Os dumps já contêm `CREATE DATABASE` e `USE`.

**Importe em uma instalação de destino sem dados importantes nesses nomes:** o dump de `garagem` contém `DROP TABLE IF EXISTS` para restaurar as tabelas. Não execute o rascunho automaticamente.

## Abrir os projetos Java

Abra separadamente `java/Garagem` e `java/clinicaVeterinaria2` no IntelliJ. Selecione o JDK (a origem usava OpenJDK 26) e mantenha `src` como pasta de fontes. O driver JDBC está em `dependencias/mysql-connector-j-26.7.0/`, referenciado por caminho relativo nos arquivos `.iml`.

Configure no ambiente de execução do IntelliJ:

| Variável | Garagem | Clínica |
|---|---|---|
| `DB_URL` | `jdbc:mysql://localhost:3306/garagem2` | `jdbc:mysql://localhost:3306/clinica_veterinaria` |
| `DB_USER` | Usuário MySQL do computador de destino | Usuário MySQL do computador de destino |
| `DB_PASSWORD` | Senha local, não versionada | Senha local, não versionada |

Não basta criar um arquivo `.env`: estes projetos leem variáveis de ambiente com `System.getenv`.

Atualização Java de 20/11/2026: console com CRUD de usuários, oficinas, guias e avaliações, mantendo Model/DAO/Controller/View/Util. Senhas com hash, IDs long, FKs alinhadas e transações verificadas. Veja [como preparar o banco e executar](java/Garagem/README.md). O schema de instalação está em `java/Garagem/database/schema.sql`; a integração foi instalada no MySQL do Workbench, preservando as tabelas existentes. O PHP agora oferece autenticação e acessa o mesmo banco do Java. A clínica permanece apenas como referência.

## Origem

Documentação inicial do produto: [SalixJs/Projeto_garagem](https://github.com/SalixJs/Projeto_garagem). Este repositório reúne o protótipo e o material de estudo, sem substituir aquele repositório.
