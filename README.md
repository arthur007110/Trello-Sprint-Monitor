# Monitor de Sprints - API Backend

Uma API REST para monitorar o progresso de épicos e sprints no Trello, extraindo dados de story points, horas estimadas, tempo gasto e status dos cards.

## 🚀 Funcionalidades

- **Monitoramento de Épicos**: Coleta dados de épicos e seus cards filhos
- **Time Tracking**: Extrai tempo gasto usando o plugin Activity Timer
- **Custom Fields**: Lê story points e horas estimadas dos custom fields
- **API RESTful**: Endpoints organizados para fácil integração
- **Tratamento de Erros**: Sistema robusto de tratamento de erros
- **Logging**: Logs detalhados de requisições e respostas

## 📁 Arquitetura do Projeto

```
src/
├── config/          # Configurações da aplicação
├── controllers/     # Controllers para handling das requisições HTTP
├── middleware/      # Middlewares (cors, logging, error handling)
├── models/          # Interfaces e tipos TypeScript
├── routes/          # Definição das rotas da API
├── services/        # Lógica de negócio e integração com Trello
├── utils/           # Funções utilitárias
└── index.ts         # Ponto de entrada da aplicação
```

## 🛠️ Tecnologias

- **Node.js** + **TypeScript**
- **Express.js** - Framework web
- **CORS** - Cross-origin resource sharing
- **dotenv** - Gerenciamento de variáveis de ambiente

## ⚙️ Configuração

### 1. Instalação das dependências

```bash
npm install
```

### 2. Configuração das variáveis de ambiente

Copie o arquivo `.env.example` para `.env` e configure suas credenciais:

```bash
cp .env.example .env
```

Configure as seguintes variáveis no arquivo `.env`:

```env
# Configurações do servidor
PORT=3000
NODE_ENV=development

# Configurações do Trello
TRELLO_API_KEY=sua_api_key_aqui
TRELLO_TOKEN=seu_token_aqui

# IDs dos Custom Fields (específicos do seu board)
STORY_POINTS_FIELD_ID=id_do_campo_story_points
ESTIMATED_HOURS_FIELD_ID=id_do_campo_horas_estimadas
```

### 3. Para obter as credenciais do Trello:

1. **API Key**: Acesse [https://trello.com/app-key](https://trello.com/app-key)
2. **Token**: Use o link fornecido na página da API Key para gerar um token

### 4. Para obter os IDs dos Custom Fields:

Use o endpoint `/api/board/{boardId}/custom-fields` para listar os custom fields do seu board.

## 🚀 Executando a aplicação

### Desenvolvimento

```bash
npm run dev
```

### Produção

```bash
npm run build
npm start
```

A API estará disponível em `http://localhost:3000`

## 📖 Endpoints da API

### Health Check
```
GET /health
```
Verifica se a API está funcionando.

### Épicos

#### Obter status de épicos (via query string)
```
GET /api/epics/status/:boardId?cardNumbers=123,456,789
```

**Parâmetros:**
- `boardId` (path): ID do board do Trello
- `cardNumbers` (query): Números dos cards separados por vírgula

#### Obter status de épicos (via JSON)
```
POST /api/epics/status
```

**Body:**
```json
{
  "boardId": "string",
  "epicCardNumbers": [123, 456, 789]
}
```

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "epicId": "string",
      "epicName": "Nome do Épico",
      "cardNumber": 123,
      "totalStoryPoints": 21,
      "totalEstimatedHours": 40,
      "spentTimeSeconds": 14400,
      "childCards": 5
    }
  ],
  "message": "X épicos processados com sucesso"
}
```

### Board

#### Informações do board
```
GET /api/board/:boardId/info
```

#### Custom fields do board
```
GET /api/board/:boardId/custom-fields
```

### Cards

#### Time tracking por membro
```
GET /api/card/:cardId/time-tracking
```

## 🔧 Estrutura de Resposta da API

Todas as respostas seguem o padrão:

**Sucesso:**
```json
{
  "success": true,
  "data": any,
  "message": "string"
}
```

**Erro:**
```json
{
  "success": false,
  "error": "Mensagem de erro",
  "statusCode": 400
}
```

## 📝 Como funciona

1. **Épicos e Cards Filhos**: A API identifica cards filhos através de:
   - Attachments que são links para outros cards do Trello
   - Items de checklist que contêm links para cards

2. **Custom Fields**: Extrai dados de:
   - Story Points
   - Horas Estimadas

3. **Time Tracking**: Utiliza o plugin Activity Timer para extrair:
   - Tempo total gasto
   - Sessões de trabalho por membro
   - Membros únicos que trabalharam no card

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/nova-feature`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova feature'`)
4. Push para a branch (`git push origin feature/nova-feature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença ISC.

## ⚠️ Observações

- Os IDs dos custom fields são específicos para cada board do Trello
- É necessário ter permissões adequadas no board para acessar os dados
- O plugin Activity Timer deve estar instalado no board para funcionar o time tracking
- Em produção, configure adequadamente o CORS e outras configurações de segurança