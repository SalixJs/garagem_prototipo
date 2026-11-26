# Garagem — Java/JDBC

Console administrativo local, seguindo os pacotes `Model`, `DAO`, `Controller`, `View` e `Util`. Não depende de Spring, Maven ou Gradle. Requer JDK 17+ e MySQL 8.0.16+; validado com JDK 25.0.4 e MySQL 8.0.46.

## Funcionalidades

- Usuários: cadastrar entusiasta ou dono, listar, consultar, editar e excluir. A edição mantém o perfil existente. Telefone do dono persiste em `workshop_owners`; nome do responsável é o nome em `users`.
- Oficinas: CRUD de nome fantasia, razão social, CNPJ numérico, descrição, endereço e dono.
- Guias: CRUD de título, descrição, categoria, custo opcional e necessidade de regularização.
- Avaliações: CRUD com nota de 1 a 5, uma avaliação por par entusiasta/oficina.
- Transação no cadastro usuário/perfil e na edição de dono. ID atribuído após commit. Queries parametrizadas, recursos fechados e erros tratados.
- Hash de senha PBKDF2-HMAC-SHA256, salt aleatório por senha e 600.000 iterações. O console não lista hashes. Senha vazia na edição mantém o hash atual.

## Preparar o banco

`database/schema.sql` contém as 15 tabelas do esquema em inglês. Este console usa as seis tabelas centrais: `users`, `enthusiast`, `workshop_owners`, `workshops`, `guides` e `reviews`. As demais ficam disponíveis para próximas etapas.

Para uma instalação nova, abra `database/schema.sql` no MySQL Workbench, confira o servidor e execute. O arquivo cria `garagem2` e tabelas ausentes; **não apaga dados e não migra tabelas existentes**. Se já existir `enthusiast(code)` ou outro esquema incompatível, compare com o SQL antes de instalar: `IF NOT EXISTS` não corrige colunas. Não importe o dump histórico vazio esperando que ele crie essas tabelas.

O programa não executa a instalação automaticamente. O console foi inicialmente validado em banco descartável na porta 3308. Na integração posterior, o site e o Java foram conectados ao garagem2 do Workbench; as tabelas existentes foram preservadas e as tabelas web adicionadas.

Configure estas variáveis no terminal ou na configuração de execução do IntelliJ:

```powershell
$env:DB_URL = 'jdbc:mysql://localhost:3306/garagem2'
$env:DB_USER = 'seu_usuario_mysql'
$env:DB_PASSWORD = 'sua_senha_local'
```

Não salve credenciais em arquivos versionados. O código lê o ambiente com `System.getenv`; não carrega `.env`. A URL padrão é `jdbc:mysql://localhost:3306/garagem2` e o usuário padrão é `root`; configure uma conta apropriada ao seu banco.

## Executar

No IntelliJ, abra a pasta `Garagem`, selecione JDK 17+ e execute `src/Main.java`. Mantenha `src` como Sources Root. O `.iml` referencia o MySQL Connector/J fornecido no repositório; na cópia instalada no IdeaProjects, o driver está em `lib`.

No terminal, dentro da pasta `Garagem`, execute:

```powershell
.\executar.ps1
```

O script compila em `out` e inicia o menu. Procura o driver no caminho original `../../dependencias/mysql-connector-j-26.7.0/` e, alternativamente, em `lib/`. `java` e `javac` devem estar no PATH.

Ao cadastrar um dono, o menu continua diretamente para os dados da primeira oficina. Ambos são salvos na mesma transação, com vínculo automático. O menu Oficinas permite cadastrar oficinas adicionais para donos existentes; cadastre um entusiasta antes de uma avaliação. Use os códigos exibidos nas listagens para os vínculos. Guias são independentes.

Na edição, Enter mantém o valor e `-` limpa campos opcionais. Nas confirmações, responda `s` ou `n`. O menu pede confirmação e explica os efeitos antes de excluir. Donos com oficinas não podem ser excluídos; transfira ou exclua a oficina antes. A exclusão de usuário ou oficina remove avaliações vinculadas conforme as FKs do schema.

## Verificação

Em 20/11/2026: compilação com `--release 17`, 44 verificações em `tests/IntegrationTest.java` e 21 em `tests/ConsoleTest.java`, usando MySQL 8.0.46 isolado, porta 3308. Cobertos os quatro CRUDs, IDs maiores que `Integer.MAX_VALUE`, ausência de hash nas consultas, preservação da senha em edição, duplicidade, FKs, cascatas, rollback de ambos os perfis e da edição de dono, cancelamento de exclusão, entradas inválidas e fim da entrada.

Para repetir, crie um banco de teste novo e vazio chamado `garagem_java_test_<número>` na instância isolada 127.0.0.1:3308, substituindo `garagem2` no SQL de instalação por esse nome. Configure `DB_URL`, `DB_USER` e `DB_PASSWORD` para essa instância. Os testes recusam outros nomes/servidores e não devem ser apontados para dados reais.

```powershell
$sources = Get-ChildItem src,tests -Recurse -Filter *.java | ForEach-Object FullName
javac -encoding UTF-8 --release 17 -d out @sources
$driver = '../../dependencias/mysql-connector-j-26.7.0/mysql-connector-j-26.7.0.jar'
# Na instalação local/ZIP, use 'lib/mysql-connector-j-26.7.0.jar'.
java -cp "out;$driver" IntegrationTest
'' | java -cp "out;$driver" ConsoleTest
```

Os testes usam dados fictícios, removem os registros que criam ao passar e deixam o banco de teste disponível para inspeção. Em caso de falha, use outro banco de teste vazio para repetir.

## Limites desta etapa

O console é uma ferramenta administrativa: quem o executa com as credenciais do banco pode administrar todos os registros. O site PHP usa o mesmo banco e aplica autenticação e autorização. O console Java não exige login de usuário final. Não exponha este acesso a usuários finais.

O terminal normal oculta a senha; o console de execução da IDE pode exibi-la e o programa avisa antes da leitura. Nesta etapa a validação aceita apenas CNPJ numérico; ampliar antes de cadastrar inscrições alfanuméricas. O CRUD não inclui serviços/fotos, preferências/histórico nem etapas/fontes de legalização. Excluir uma referência de foto no banco não remove arquivos físicos. Essas funções e a integração web ficam fora do escopo confirmado.

## Integração PHP/MySQL (20/11/2026)

Execute `configurar-garagem.ps1` na raiz do pacote para instalar o schema compartilhado e a configuração local. ConnectionFactory lê `%USERPROFILE%/.garagem/db.properties` (ou `GARAGEM_DB_CONFIG`); variáveis DB_URL/DB_USER/DB_PASSWORD têm prioridade. Não versionar esse arquivo. A conta de aplicação usa permissões de dados, sem DDL.

Usuários criados no console podem entrar no site com a senha cadastrada. O formato PBKDF2-SHA256 é compartilhado. Oficinas, guias e avaliações alterados no Java aparecem no site após atualizar a página. `tests/WebIntegrationTest.java` verifica a leitura dos cadastros PHP, o hash e gravações Java em um banco de teste isolado.

## Integrante e uso de IA

Matheus Otávio Salvador. Implementação e revisão assistidas pelo Codex; consulte a seção de transparência no README da raiz.
