# 📝 Tasks API - Desafio Node.js

Uma API RESTful para gerenciamento de tarefas desenvolvida em Node.js puro, sem frameworks externos. Este projeto faz parte do desafio da Rocketseat e inclui funcionalidades completas de CRUD e importação em lote via CSV.

## 🚀 Funcionalidades

- ✅ **CRUD Completo de Tarefas**
  - Criar nova tarefa
  - Listar todas as tarefas
  - Buscar tarefas por título/descrição
  - Atualizar tarefa existente
  - Deletar tarefa
  - Marcar/desmarcar tarefa como concluída

- 📁 **Importação em Lote**
  - Upload de arquivo CSV
  - Processamento automático de múltiplas tarefas
  - Suporte a diferentes delimitadores (vírgula e ponto-e-vírgula)
  - Detecção automática de encoding (UTF-8 com/sem BOM)

- 🔍 **Sistema de Busca**
  - Filtro por título ou descrição
  - Busca case-insensitive

## 🛠️ Tecnologias

- **Node.js** - Runtime JavaScript
- **ES Modules** - Sistema de módulos moderno
- **csv-parse** - Parser de arquivos CSV
- **File System** - Persistência em arquivo JSON
- **HTTP nativo** - Servidor sem frameworks

## 📋 Pré-requisitos

- Node.js 18+ 
- pnpm (gerenciador de pacotes)

## 🔧 Instalação

1. **Clone o repositório**
```bash
git clone <url-do-repositorio>
cd desafio-node-01
```

2. **Instale as dependências**
```bash
pnpm install
```

3. **Execute o servidor**
```bash
pnpm dev
```

O servidor estará rodando em `http://localhost:3333`

## 📚 Documentação da API

### Endpoints Disponíveis

#### 📋 Listar Tarefas
```http
GET /tasks
GET /tasks?search=termo
```

**Parâmetros de Query:**
- `search` (opcional): Busca por título ou descrição

**Resposta:**
```json
[
  {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "title": "Estudar Node.js",
    "description": "Aprender os fundamentos do Node.js",
    "created_at": "2024-01-15T10:30:00.000Z",
    "updated_at": "2024-01-15T10:30:00.000Z",
    "completed_at": null
  }
]
```

#### ➕ Criar Tarefa
```http
POST /tasks
Content-Type: application/json

{
  "title": "Nova tarefa",
  "description": "Descrição da tarefa"
}
```

**Resposta:** `201 Created`

#### ✏️ Atualizar Tarefa
```http
PUT /tasks/:id
Content-Type: application/json

{
  "title": "Título atualizado",
  "description": "Descrição atualizada"
}
```

**Resposta:** `204 No Content` ou `404 Not Found`

#### ❌ Deletar Tarefa
```http
DELETE /tasks/:id
```

**Resposta:** `204 No Content` ou `404 Not Found`

#### ✅ Marcar/Desmarcar como Concluída
```http
PATCH /tasks/:id/complete
```

**Resposta:** `204 No Content` ou `404 Not Found`

#### 📁 Importação em Lote (CSV)
```http
POST /tasks/batch
Content-Type: multipart/form-data

file: arquivo.csv
```

**Formato do CSV:**
```csv
title,description
Tarefa 1,Descrição da tarefa 1
Tarefa 2,Descrição da tarefa 2
```

**Resposta:**
```json
{
  "message": "CSV processed successfully",
  "tasksCreated": 2
}
```

## 📁 Estrutura do Projeto

```
desafio-node-01/
├── src/
│   ├── middlewares/
│   │   ├── json.js          # Middleware para parsing JSON
│   │   └── multipart.js     # Middleware para upload de arquivos
│   ├── utils/
│   │   ├── build-route-path.js      # Construtor de rotas com parâmetros
│   │   ├── extract-query-params.js  # Extrator de query parameters
│   │   └── parse-csv.js             # Parser de arquivos CSV
│   ├── database.js          # Sistema de persistência em arquivo
│   ├── routes.js           # Definição das rotas da API
│   └── server.js           # Servidor HTTP principal
├── db.json                 # Banco de dados (arquivo JSON)
├── tasks.csv              # Exemplo de arquivo CSV
├── openapi-spec.json      # Especificação OpenAPI da API
└── package.json
```

## 🧪 Testando a API

### Usando curl

**Criar uma tarefa:**
```bash
curl -X POST http://localhost:3333/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Minha tarefa","description":"Descrição da tarefa"}'
```

**Listar tarefas:**
```bash
curl http://localhost:3333/tasks
```

**Buscar tarefas:**
```bash
curl "http://localhost:3333/tasks?search=Node"
```

**Upload de CSV:**
```bash
curl -X POST http://localhost:3333/tasks/batch \
  -F "file=@tasks.csv"
```

### Usando Apidog/Postman

1. Importe o arquivo `openapi-spec.json` 
2. Configure a base URL como `http://localhost:3333`
3. Teste todos os endpoints disponíveis

## 📝 Formato do CSV

O sistema suporta arquivos CSV com as seguintes características:

- **Cabeçalhos obrigatórios:** `title` e `description`
- **Delimitadores suportados:** vírgula (`,`) ou ponto-e-vírgula (`;`)
- **Encoding:** UTF-8 (com ou sem BOM)
- **Linhas vazias:** Ignoradas automaticamente

**Exemplo:**
```csv
title,description
Estudar JavaScript,Revisar conceitos fundamentais
Fazer exercícios,Praticar algoritmos e estruturas de dados
Projeto pessoal,Desenvolver uma aplicação completa
```

## 🔍 Características Técnicas

### Middlewares Personalizados
- **JSON Parser:** Processa requisições com `Content-Type: application/json`
- **Multipart Parser:** Processa uploads de arquivos via `multipart/form-data`

### Sistema de Rotas
- Roteamento baseado em padrões com suporte a parâmetros (`:id`)
- Extração automática de query parameters
- Matching de métodos HTTP

### Persistência
- Armazenamento em arquivo JSON (`db.json`)
- Operações CRUD com busca e filtragem
- Backup automático dos dados

### Processamento CSV
- Detecção automática de delimitadores
- Normalização de cabeçalhos (trim + lowercase)
- Remoção de BOM (Byte Order Mark)
- Validação de dados obrigatórios

## 🤝 Contribuindo

1. Faça um fork do projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -am 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença ISC. Veja o arquivo `package.json` para mais detalhes.

## 🎯 Desafio Rocketseat

Este projeto foi desenvolvido como parte do **Desafio 01** do curso de Node.js da Rocketseat, demonstrando:

- Criação de servidor HTTP sem frameworks
- Implementação de CRUD completo
- Processamento de arquivos CSV
- Middlewares personalizados
- Roteamento manual
- Persistência em arquivo

---

Desenvolvido com ❤️ para o desafio da Rocketseat