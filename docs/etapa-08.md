# Etapa 08 — Aplicação com framework front-end

## 1. O que foi feito

O front-end em HTML + JavaScript puro (Etapas 03 a 07) foi reescrito em **React 19**, mantendo a mesma API REST, o mesmo banco SQLite e a mesma identidade visual. Além disso, foi criada uma tela nova de **Anotações**, em que o usuário escreve textos e listas vinculados a um dia do calendário, inclusive dias futuros (por exemplo, no dia 10, anotar a "lista de afazeres do dia 12").

A aplicação continua sendo iniciada com `iniciar.bat` ou `npm start`. O código React é compilado para a pasta `public/`, então **não é preciso executar `npm install` para usar o sistema**.

## 2. Por que React

- Biblioteca muito usada no mercado, com ampla documentação.
- A interface é descrita como funções (componentes) que recebem dados e devolvem o que deve aparecer na tela. Quando o dado muda, o React redesenha apenas o necessário. Isso elimina o trabalho manual de `document.getElementById(...)` e `innerHTML` que existia em `app.js`.
- Permite reaproveitar os mesmos componentes em várias telas (formulários, botões, avisos).

## 3. Como o React organiza componentes

Um **componente** é uma função que devolve JSX (HTML dentro do JavaScript). Componentes podem conter outros componentes, formando uma árvore:

```text
App
├── AvisosProvider ─ AgendaProvider        (estado compartilhado)
│   ├── Cabecalho
│   ├── <Página atual>                     (escolhida pela rota)
│   │   ├── PaginaCalendario
│   │   │   ├── Calendario ── DiaCalendario (x dias do mês)
│   │   │   └── PainelDia
│   │   ├── PaginaTarefaForm ── FormularioTarefa ── Campo, Botao, Alerta
│   │   ├── PaginaTarefaDetalhes ── SeloCategoria, Botao, Confirmacao
│   │   └── PaginaAnotacoes
│   │       ├── CartaoNota ── FormularioNota ── Campo, Botao, Alerta
│   │       ├── FormularioNota
│   │       └── ListaDias
│   ├── Rodape
│   └── Avisos
```

### Componentes reutilizados

| Componente | Onde é reutilizado |
|---|---|
| `Botao` | Todas as telas (variantes primário, neutro, perigo, sucesso; também vira link; mostra "carregando") |
| `Campo` | Todos os formulários (rótulo + controle + mensagem de erro, com acessibilidade) |
| `Alerta` | Erros de carregamento e de envio em todas as telas |
| `Carregando` | Estado de carregamento de calendário, detalhes, edição e anotações |
| `Confirmacao` | Exclusão de tarefa e exclusão de anotação |
| `SeloCategoria` | Calendário, painel do dia e detalhes |
| `EstadoVazio` | Dias sem tarefas, dias sem anotações, página inexistente |
| `FormularioTarefa` | Criar **e** editar tarefa (mesmo componente) |
| `FormularioNota` | Criar anotação **e** editar anotação dentro do `CartaoNota` |

### Comunicação entre componentes

- **Pai → filho: props.** Exemplo: `PaginaCalendario` passa `tarefas`, `anotacoes` e `diaSelecionado` para `Calendario`, que repassa a cada `DiaCalendario`.
- **Filho → pai: funções recebidas por props (callbacks).** Exemplo: ao clicar em um dia, `DiaCalendario` chama `onSelecionar(data)`, e quem decide o que fazer é a página. Do mesmo modo, `FormularioNota` chama `onSalvar(dados)` e a página decide se vai criar ou editar.
- **Componentes distantes: Context.** Páginas diferentes precisam das mesmas listas e dos mesmos avisos; para isso existem `AgendaContext` e `AvisosContext`, descritos abaixo.

## 4. Como o React organiza o estado

Há três níveis de estado:

1. **Estado local do componente (`useState`)**: dados que só interessam a um componente, como os valores digitados em um formulário, o mês exibido no calendário, o dia selecionado, o texto da busca e se uma janela de confirmação está aberta.
2. **Estado global (`Context API` + `useReducer`)**, em `src/estado/AgendaContext.jsx`: guarda as listas de **tarefas**, **anotações** e **categorias** vindas da API. Cada lista tem `itens`, `status` (`ocioso`, `carregando`, `sucesso` ou `erro`) e `erro`. O *reducer* é uma função única que recebe uma ação (`carregando`, `carregado`, `falhou`, `adicionado`, `atualizado`, `removido`) e devolve o novo estado. Como o mesmo reducer serve para os três recursos, não há código repetido.
3. **Estado de um registro (`useItem`)**, em `src/estado/useItem.js`: hook que busca **um** registro em `GET /api/.../:id` e controla carregando, erro e "tentar novamente". É usado nas telas de detalhes e de edição.

Os componentes leem o estado global com o hook `useRecurso('tarefas')` (ou `'anotacoes'`), que também devolve as operações `carregar`, `criar`, `atualizar`, `substituir` e `excluir`.

**Como a tela é atualizada depois do CRUD:** a operação chama a API; se o servidor confirmar, a ação correspondente é enviada ao reducer, que atualiza a lista em memória. Como o calendário, o painel do dia e a lista de anotações leem essa lista, todos são redesenhados automaticamente, sem recarregar a página.

Os avisos ("Tarefa excluída com sucesso.") também usam Context (`AvisosContext`): qualquer componente chama `useAvisos().sucesso(...)` ou `.erro(...)` e o componente `Avisos` os exibe.

### Rotas

Para trocar de tela foi feito um roteador pequeno (`src/roteamento/roteador.jsx`) baseado no `#` da URL, que não exige configuração no servidor:

| Endereço | Tela |
|---|---|
| `#/` | Calendário (aceita `?data=AAAA-MM-DD`) |
| `#/tarefas/nova` | Nova tarefa (aceita `?data=`) |
| `#/tarefas/:id` | Detalhes da tarefa |
| `#/tarefas/:id/editar` | Editar tarefa |
| `#/anotacoes` | Anotações (aceita `?data=`) |

## 5. Requisitos da etapa

| Requisito | Onde foi atendido |
|---|---|
| Componentização | `src/componentes/` e `src/paginas/` |
| Reutilização | Tabela da seção 3 |
| Comunicação entre componentes | Props, callbacks e Context (seção 3) |
| Gerenciamento de estado | `useState`, `useReducer`, Context e `useItem` (seção 4) |
| Consumo da API própria | `src/servicos/api.js` (cliente CRUD único para tarefas e anotações) |
| Estados de carregamento | `Carregando` nas páginas; botões mostram "Salvando...", "Excluindo...", "Atualizando..." |
| Tratamento de erros | `Alerta` com "Tentar novamente" nas listas e telas; erros de envio no próprio formulário; avisos para falhas em ações rápidas; mensagem específica quando o servidor está fora do ar |
| Formulários | `FormularioTarefa` e `FormularioNota`: campos controlados, validação no cliente, erros por campo, contador de caracteres, bloqueio de envio duplo |
| Atualização após CRUD | Reducer atualiza as listas; calendário, painel e listas mudam sem recarregar |

## 6. Jornada completa

**Tarefas:** consultar (calendário) → visualizar (detalhes) → criar (Nova tarefa) → editar (Editar, via `PUT`) → excluir (confirmação e `DELETE`).

**Anotações:** consultar (dia escolhido e lista lateral) → criar → editar (no próprio cartão, via `PATCH`) → excluir.

## 7. Tela de Anotações

- O usuário escolhe um dia (setas, calendário do navegador ou botão **Hoje**) e vê as anotações daquele dia.
- No formulário **Nova anotação**, o campo *Dia da anotação* permite gravar para qualquer data. Exemplo: estando no dia 10, escolher 12/12 e escrever "Lista de afazeres do dia 12". Ao salvar, a tela mostra o dia 12.
- Cada dia pode ter várias anotações, cada uma com título e texto (até 5000 caracteres, as quebras de linha são mantidas, então uma linha por item funciona como lista).
- A coluna **Dias com anotações** lista os dias que têm anotações (de hoje em diante primeiro) e tem busca por título e texto.
- No calendário, os dias com anotações exibem um selo com a quantidade, e o painel do dia mostra o resumo e atalhos para criar tarefa ou anotação.

### Banco de dados

Nova tabela `anotacoes` em `db/schema.sql`, criada automaticamente na próxima execução (o banco e as tarefas existentes são preservados):

| Campo | Tipo | Regra |
|---|---|---|
| id | INTEGER | Chave primária, incremento automático |
| data | TEXT | Dia ao qual a anotação se refere (AAAA-MM-DD) |
| titulo | TEXT | Obrigatório, até 100 caracteres |
| conteudo | TEXT | Opcional, até 5000 caracteres |
| criada_em | TEXT | Data e hora de criação |
| atualizada_em | TEXT | Data e hora da última alteração |

### Endpoints de anotações

Base: `http://127.0.0.1:3000/api`

| Método | Endpoint | Operação |
|---|---|---|
| GET | `/anotacoes` | Lista todas (aceita `?data=AAAA-MM-DD` ou `?mes=AAAA-MM`) |
| GET | `/anotacoes/:id` | Consulta uma anotação |
| POST | `/anotacoes` | Cria (`data`, `titulo`, `conteudo`) |
| PUT | `/anotacoes/:id` | Substitui os dados |
| PATCH | `/anotacoes/:id` | Altera parte dos dados |
| DELETE | `/anotacoes/:id` | Exclui |

Respostas e erros seguem o mesmo padrão das tarefas (`sucesso`, `dados`, `erro.mensagem`, `erro.detalhes`). Dados inválidos retornam `400`, registro inexistente retorna `404`.

## 8. Estrutura de pastas

```text
├── server.js                 servidor HTTP (serve public/ e a API)
├── rotas/                    tarefas.js, anotacoes.js
├── repositories/             tarefaRepository.js, anotacaoRepository.js
├── utilitarios/              respostas, validação, leitura do corpo JSON
├── db/                       conexão SQLite e schema.sql
├── dados/                    agendafacil.db (não apagar)
├── public/                   front-end compilado (index.html + assets/)
└── frontend/                 código-fonte React
    ├── build.mjs             gera public/ com esbuild
    └── src/
        ├── main.jsx, App.jsx
        ├── componentes/      peças reutilizáveis
        ├── paginas/          uma por tela
        ├── estado/           AgendaContext, AvisosContext, useItem
        ├── roteamento/       roteador por hash
        ├── servicos/         api.js
        ├── utilitarios/      datas.js
        └── estilos/          app.css
```

O servidor agora publica **somente** a pasta `public/`. Na etapa anterior a raiz do projeto inteira era servida, o que permitia baixar `dados/agendafacil.db` e o código do servidor pelo navegador.

## 9. Como executar e como alterar o front-end

Para usar: `iniciar.bat` (ou `npm start`) e abrir `http://127.0.0.1:3000`.

Para alterar o código React (exige Node.js e internet apenas nesse caso):

```bash
cd frontend
npm install
npm run build      # gera ../public
npm run watch      # recompila a cada alteração
```

## 10. Testes realizados

Testes automatizados em navegador (Chromium) cobriram: validação dos formulários; criar, visualizar, editar, concluir e excluir tarefa; criar, editar, buscar e excluir anotação; anotar para um dia diferente do atual; selo de anotações no calendário; erro de rede com "Tentar novamente"; layout em desktop e em celular (390 px). A API foi testada com `curl` (sucesso, validação, 404, filtros por data e por mês). Também há a coleção `postman/AgendaFacil-Etapa-08.postman_collection.json`.
