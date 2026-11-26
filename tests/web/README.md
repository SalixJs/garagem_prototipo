Testes de integração

Execute somente contra um banco isolado vazio com os 11 guias instalados, sem oficinas de exemplo. Nunca aponte estes testes para dados reais.
Requisitos: Node, Playwright e Microsoft Edge. Servidor PHP em http://127.0.0.1:8098/garagem/, upload_max_filesize=5M, post_max_size=36M e diretórios de sessão/upload graváveis.

node tests/web/signup.cjs
node tests/web/integration.cjs

Use um banco isolado limpo para cada execução; os testes criam contas, oficinas e imagens. Exclua os dados e arquivos desse banco de testes após executar. Evidências ficam em .test-results.
Validação em 21/11/2026: 44 verificações de cadastro e 77 de regressão passaram; dados temporários removidos.

Validação em 26/11/2026: 44 verificações de cadastro e 77 de integração passaram com catálogo real. Testado também Java → PHP e PHP → Java.

Após integration.cjs, execute WebIntegrationTest.java com o e-mail do dono e o ID da oficina em .test-results/site-integration-fixture.json, apontando GARAGEM_DB_CONFIG para o banco isolado. Então execute node tests/web/java-bridge.cjs; essa etapa verifica login com conta Java, leitura da edição e do guia, troca de senha e revogação de sessão.
