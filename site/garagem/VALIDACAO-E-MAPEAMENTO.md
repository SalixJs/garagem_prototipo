# Estado atual — 26/11/2026

## Atualização de 30/11/2026

O site e os DAOs Java usam users para os usuários comuns, workshop_owners para os donos e reviews.fk_user para as avaliações. Nenhuma migração foi executada no banco real. A instalação nova passa a ter 17 tabelas; a contagem de 18 nas verificações anteriores é histórica.

Verificação: 44 testes web de cadastro/layout, 77 de API/permissões/persistência, 46 de integração Java e 25 do console passaram na instância isolada. A integração PHP/Java e a leitura do catálogo no site local também foram verificadas.


Front-end → API PHP/PDO → MySQL garagem2. O console Java/JDBC acessa o mesmo banco e utiliza o mesmo formato de senha; não é um servidor HTTP adicional.

O catálogo usa apenas oficinas cadastradas e avaliações reais do banco. Os exemplos antigos não são consultados. As faixas fictícias de preços não são exibidas. Instalações novas criam 18 tabelas; instalações anteriores podem preservar a tabela histórica workshop_examples, sem uso.

Validados em banco isolado: 44 testes de cadastro e 77 de integração, incluindo cadastro com imagens, rollback, login, permissões, favoritos, avaliações, persistência e layout de 320 a 1440 px. A interoperabilidade PHP/Java e a troca de senha também passaram. A interface de avaliação foi corrigida para não ultrapassar a tela de 320 px.

Os guias continuam sendo conteúdo editorial a validar; retirar os exemplos não representa revisão jurídica das orientações. Hospedagem pública, e-mail de recuperação e moderação não foram implementados nesta etapa.

## Registro das validações anteriores

# Integração Garagem — 20/11/2026

O site usa PHP/PDO com o mesmo `garagem2` do console Java/JDBC. Não há processo Java HTTP: o ponto de integração é o banco e o formato compatível de senha.

| Função | Tabelas |
|---|---|
| Contas e perfis | users, enthusiast, workshop_owners |
| Catálogo, serviços e imagens | workshops, services, workshop_services, photos |
| Avaliações e médias | reviews |
| Guias do Java e conteúdo editorial | guides, guide_content |
| Favoritos, checklist e preferências por conta | user_site_state |
| Limitação de tentativas | web_login_attempts |

77 verificações automatizadas de API e navegador em MySQL 8.0.46 isolado na porta 3308: cadastro/login/logout, favoritos entre sessões, isolamento de contas, CSRF, propriedade de oficinas, avaliações sem duplicidade, upload real, rejeição de arquivo falso, proteção contra injeção HTML e layout de 320 a 1440 pixels. Inspeção visual por screenshots em celular emulado.

Interoperabilidade adicional: Java leu usuário/oficina criados no PHP e conferiu o hash; conta criada no Java entrou no site; guia e descrição gravados pelo Java apareceram na interface. Troca de senha conferida, incluindo rejeição da senha atual incorreta e encerramento de outra sessão da conta.

Testes usam dados fictícios e bancos `garagem_site_test_*`, separados do banco de uso. Arquivos de configuração e uploads de teste não fazem parte do pacote. Java compila com `--release 17`; PHP 8.2.12; navegador Edge headless/Playwright.

Limites: não testado em aparelho físico/Safari ou hospedagem pública. Não há reset por e-mail, moderação nem confirmação por e-mail. Os textos legais originais não foram revisados. Veja LEIA-ME.txt para instalação, credenciais e limites.

## Instalação local concluída

A conexão salva do Workbench foi usada sem recuperar a senha administrativa. O banco garagem2 em localhost:3306 já tinha as 15 tabelas centrais, sem registros. Foram adicionadas três tabelas web e importados os 11 guias. Uma conta de aplicação com permissões apenas de dados foi criada; credenciais permanecem fora do repositório. Site e Java leram os mesmos 11 guias. O Apache foi iniciado e seis páginas foram conferidas em 390px, sem erros JS/HTTP ou overflow; SQL e instalador retornam 403 no acesso web.


ATUALIZAÇÃO 21/11/2026 — CATÁLOGO E CADASTROS
Os 11 guias e seus conteúdos vêm do MySQL (guides/guide_content).
Patrick Suspensões e ACF Performance ficam em workshop_examples, marcados como exemplos, sem contato nem avaliações reais.
Entusiasta: nome, e-mail, senha e cidade. Dono: responsável, oficina, endereço, serviços/horários e imagens em cinco etapas.
Conta, oficina e imagens são gravadas juntas; falhas desfazem o cadastro. Logo opcional e até seis fotos, 5 MB cada.
Validação: 44 verificações do novo cadastro e 77 de regressão em banco isolado. Dados de testes removidos.
