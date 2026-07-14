# Lista de Tarefas (To-Do List)

## 1. Introdução

Este projeto consiste em uma aplicação web de **gerenciamento de tarefas** (To-Do List), desenvolvida com o objetivo de permitir que usuários organizem suas atividades diárias por meio de categorização, filtragem e persistência local de dados. A aplicação foi construída com foco em simplicidade, usabilidade e boas práticas de desenvolvimento front-end.

## 2. Objetivo

Fornecer uma ferramenta funcional e intuitiva para criação, edição, organização e acompanhamento de tarefas, com suporte a categorias (tags), múltiplos modos de visualização e persistência de dados no navegador, sem necessidade de backend ou banco de dados externo.

## 3. Funcionalidades Principais

- **Cadastro de tarefas**: adição de novas tarefas com texto descritivo e categoria (tag) opcional.
- **Edição inline**: edição do texto da tarefa por meio de duplo clique, sem necessidade de formulários adicionais.
- **Marcação de status**: alternância entre tarefa "pendente" e "completa" via clique simples.
- **Remoção de tarefas**: exclusão individual de itens da lista.
- **Filtros de status**: exibição de tarefas "todas", "pendentes" ou "completas".
- **Filtros por categoria**: filtragem de tarefas por tag (Trabalho, Pessoal, Urgente, Estudo, Sem categoria).
- **Agrupamento por categoria**: alternância entre lista simples e lista agrupada por categoria, com contadores por grupo.
- **Reordenação via Drag & Drop**: reorganização manual da ordem das tarefas na lista normal.
- **Modo escuro (Dark Mode)**: alternância de tema visual, com preferência salva localmente.
- **Contador dinâmico**: exibição da quantidade de tarefas pendentes em relação ao total.
- **Persistência de dados**: armazenamento das tarefas e do tema utilizando `localStorage`, garantindo que os dados sejam mantidos entre sessões.

## 4. Tecnologias Utilizadas

| Tecnologia | Finalidade |
|---|---|
| **HTML5** | Estruturação da interface |
| **CSS3** | Estilização e temas (claro/escuro) |
| **JavaScript (Vanilla)** | Lógica de negócio, manipulação do DOM e eventos |
| **LocalStorage (Web API)** | Persistência de dados no navegador |

Não foram utilizadas bibliotecas ou frameworks externos, priorizando a compreensão e o domínio dos fundamentos de JavaScript puro (DOM, eventos, arrays e armazenamento local).

## 5. Arquitetura e Organização do Código

O arquivo `app.js` é organizado em seções bem definidas, facilitando manutenção e leitura:

1. **Elementos** — Referências aos componentes do DOM.
2. **Estado** — Variáveis de controle (filtros ativos, modo de visualização).
3. **Persistência** — Funções de leitura e escrita no `localStorage`.
4. **Filtros** — Lógica de filtragem por status e categoria.
5. **Renderização** — Funções responsáveis por construir a lista normal e a lista agrupada.
6. **Eventos** — Manipuladores de clique, duplo clique, drag & drop e submissão de formulário.
7. **Inicialização** — Aplicação do tema salvo e renderização inicial.

## 6. Contexto de Desenvolvimento

O projeto foi desenvolvido de forma incremental, com identificação e correção de bugs durante o processo, entre eles:

- Falha na exibição de tarefas no modo agrupado, causada pela ausência de remoção da classe de animação de entrada.
- Conflito entre os eventos de `click` e `dblclick`, que impedia a edição de tarefas via duplo clique, corrigido por meio da implementação de um mecanismo de *debounce* com `setTimeout`/`clearTimeout`.

## 7. Resultados Esperados

Ao final do desenvolvimento, espera-se uma aplicação estável, responsiva a interações do usuário e capaz de:

- Manter a integridade dos dados entre sessões de uso.
- Oferecer experiência de uso fluida, sem conflitos entre eventos de interface.
- Servir como base de estudo e referência para práticas de manipulação de DOM, gerenciamento de estado local e persistência de dados no navegador.

## 8. Possíveis Melhorias Futuras

- Implementação de sincronização com backend/banco de dados.
- Adição de datas de vencimento e notificações.
- Suporte a múltiplas listas/projetos.
- Testes automatizados (unitários e de integração).
