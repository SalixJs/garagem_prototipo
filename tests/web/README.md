Testes de integração

Execute somente contra um banco isolado vazio com os 11 guias e os dois exemplos instalados. Nunca aponte estes testes para dados reais.
Requisitos: Node, Playwright e Microsoft Edge. Servidor PHP em http://127.0.0.1:8098/garagem/, upload_max_filesize=5M, post_max_size=36M e diretórios de sessão/upload graváveis.

node tests/web/signup.cjs
node tests/web/integration.cjs

Use um banco isolado limpo para cada execução; os testes criam contas, oficinas e imagens. Exclua os dados e arquivos desse banco de testes após executar. Evidências ficam em .test-results.
Validação em 21/11/2026: 44 verificações de cadastro e 77 de regressão passaram; dados temporários removidos.
