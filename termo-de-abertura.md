# Termo de Abertura do Projeto — Garagem

| | |
|---|---|
| **Projeto** | Garagem |
| **Disciplina** | Projeto Integrador II — Análise e Desenvolvimento de Sistemas, Faculdade Senac |
| **Gerente / autor** | Matheus Otávio Salvador |
| **Equipe** | Eu Mesmo |
| **Professor / patrocinador** |  |
| **Data** | 30/11/2026 |

## 1. Descrição do projeto

O Garagem é um aplicativo voltado a pessoas que modificam (ou querem modificar) carros e a oficinas especializadas. Ele reúne guias sobre modificações veiculares e explica, em linguagem simples, como cada modificação pode ser legalizada no Brasil. Também permite encontrar e contatar oficinas.

## 2. Justificativa

As leis brasileiras sobre modificações veiculares são difíceis de entender. Quem quer modificar o carro muitas vezes não sabe se a alteração é permitida, quais documentos e etapas são exigidos ou quanto custa regularizar. O Garagem centraliza essa informação e liga o usuário a oficinas que fazem o serviço.

## 3. Objetivos

**Objetivo geral:** facilitar o acesso à informação sobre legalização de modificações veiculares e aproximar entusiastas de oficinas.

**Objetivos específicos:**

- Disponibilizar guias de legalização com situação legal, processo de regularização, fonte e data da última revisão.
- Permitir a busca e o filtro de oficinas por especialidade, avaliação mínima e distância.
- Oferecer perfil da oficina com serviços e contato direto (WhatsApp).
- Modelar e implementar o banco de dados e o back-end que sustentam essas funções.

## 4. Escopo preliminar

**Dentro do escopo (MVP):**

- Guias de legalização.
- Busca e visualização de oficinas.
- Login e cadastro de usuário, com separação entre entusiasta e dono de oficina.

**Fora do escopo desta fase (fase 2):**

- Avaliações das oficinas.
- Cadastro autônomo de oficinas.
- Guias técnicos detalhados (como funciona, o que melhora e o que piora).
- Monetização.

### 4.1 Evolução futura (pós-MVP)

Funcionalidades previstas para versões posteriores, sem compromisso de entrega nesta fase:

- **Agente de IA para transcrição e atualização das leis:** monitora fontes oficiais (resoluções do CONTRAN, portarias do DENATRAN, normas do INMETRO e dos DETRANs estaduais), lê os textos e transcreve para linguagem simples. Também resume as exigências de cada modificação e sinaliza quando uma norma muda.
- **Revisão humana antes da publicação:** todo conteúdo gerado pelo agente passa por aprovação de uma pessoa antes de aparecer ao usuário, sempre com fonte, órgão responsável e data da revisão.
- **Alertas de mudança na legislação** para quem já consultou um guia afetado.
- **Assistente de dúvidas por chat**, que responde com base apenas nos guias já validados.
- **Diferenças por estado**, já que as regras e os valores podem variar entre os DETRANs.
- **Monetização:** mensalidade das oficinas, com possibilidade de planos e destaque nas buscas.
- **Avaliações de oficinas** e **cadastro autônomo de oficinas**, já previstos para a fase 2.
- **Guias técnicos detalhados** de cada modificação (como funciona, o que melhora e o que piora).
- **Aplicativo mobile nativo** e notificações.

## 5. Entregas principais

- Protótipo das telas (Figma) e site/protótipo (`garagem_prototipo`).
- Documentação do projeto (requisitos funcionais e não funcionais).
- Diagrama de classes.
- Diagrama de casos de uso.
- Modelo conceitual (DER) e banco de dados MySQL (`garagem2`, 15 tabelas).
- Back-end em Java (JDBC + MySQL).
- Termo de abertura (este documento).

## 6. Requisitos de alto nível

**Funcionais:** consultar guias de legalização; informar a situação legal da modificação (permitida, exige regularização ou com restrição relevante); exibir o processo de regularização; exibir fonte e atualização; buscar, filtrar e visualizar oficinas; contatar oficina; gerenciar guias e oficinas.

**Não funcionais:** usabilidade (linguagem simples), uso em dispositivos móveis, compatibilidade, rastreabilidade das informações, manutenibilidade, segurança e privacidade, desempenho, confiabilidade informativa e acessibilidade visual.

## 7. Partes interessadas (stakeholders)

| Parte | Interesse |
|---|---|
| Entusiastas / modificadores de carros | Entender o que é permitido e como legalizar |
| Oficinas | Divulgar serviços e receber clientes; principais interessadas, com previsão de pagar uma pequena mensalidade fixa |
| Equipe do projeto | Desenvolver e entregar o projeto |
| Professor / faculdade | Avaliar o projeto integrador |

## 8. Premissas

- Os dados dos guias de legalização serão obtidos de fontes oficiais, identificando o órgão responsável e a data da revisão.
- Há interesse do público, indicado pelo questionário aplicado (6 respostas).
- A equipe tem acesso às ferramentas necessárias (Figma, MySQL, IntelliJ IDEA, GitHub).

## 9. Restrições

- Prazo definido pelo calendário da disciplina.
- Escopo limitado ao MVP nesta fase.
- Back-end em Java puro com JDBC e MySQL, sem framework.
- Projeto acadêmico, sem orçamento financeiro definido.

## 10. Riscos iniciais

| Risco | Impacto | Resposta sugerida |
|---|---|---|
| Legislação mudar ou ser mal interpretada | Informação desatualizada ou incorreta | Citar a fonte e a data de revisão em cada guia |
| Prazo curto para front, banco e back | Entregas incompletas | Manter o escopo no MVP e priorizar o essencial |
| Poucas oficinas cadastradas no início | Busca com pouco conteúdo | Usar oficinas reais como exemplos iniciais |
| Agente de IA transcrever uma lei de forma errada (futuro) | Informação legal incorreta chegando ao usuário | Revisão humana obrigatória antes de publicar e exibição da fonte original |
| Pouca validação com o público | Produto distante da necessidade real | Ampliar o questionário e coletar feedback |

## 11. Cronograma e marcos

| Marco | Data |
|---|---|
| Documentação e requisitos | 30/11/2026 |
| Modelagem (DER, classes, casos de uso) | 30/11/2026 |
| Banco de dados | Em construção |
| Front-end / protótipo | Sem confirmação |
| Back-end | Sem confirmação |
| Apresentação final | |

## 12. Orçamento

Projeto acadêmico, sem orçamento financeiro previsto. Os custos se limitam ao tempo da equipe e a ferramentas gratuitas.

## 13. Aprovação

| Nome | Papel | Assinatura | Data |
|---|---|---|---|
| Matheus Otávio Salvador | Gerente do projeto | | |
| | Professor / patrocinador | | |
