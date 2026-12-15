# Async Report Generator

Gerador assíncrono de relatórios CSV em larga escala, construído com **AWS Lambda**, **SQS** e **S3**. Ele percorre os leads do DynamoDB em chunks, envia o relatório para o S3 via **multipart upload** e o entrega ao usuário por e-mail com uma **URL pré-assinada** de curta duração usando o **Resend**.

<p align="left">
  <img alt="Node.js" src="https://img.shields.io/badge/Node.js-24-339933?logo=node.js&logoColor=white" />
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white" />
  <img alt="Serverless" src="https://img.shields.io/badge/Serverless-Framework%20v4-FD5750?logo=serverless&logoColor=white" />
  <img alt="AWS" src="https://img.shields.io/badge/AWS-Lambda%20%7C%20SQS%20%7C%20S3%20%7C%20DynamoDB-FF9900?logo=amazonwebservices&logoColor=white" />
  <img alt="Resend" src="https://img.shields.io/badge/Resend-email-000000?logo=resend&logoColor=white" />
  <img alt="Biome" src="https://img.shields.io/badge/Biome-lint%20%2B%20format-60A5FA?logo=biome&logoColor=white" />
  <img alt="pnpm" src="https://img.shields.io/badge/pnpm-11-F69220?logo=pnpm&logoColor=white" />
</p>

## Como funciona

```mermaid
---
config:
  theme: base
  themeCSS: '.edgeLabel, .edgeLabel p, .labelBkg { background: none !important; } .edgeLabel rect { fill: none !important; }'
  themeVariables:
    primaryColor: '#ffffff00'
    secondaryColor: '#ffffff00'
    tertiaryColor: '#ffffff00'
    mainBkg: '#ffffff00'
    clusterBkg: '#ffffff00'
    edgeLabelBackground: '#ffffff00'
    actorBkg: '#ffffff00'
    labelBoxBkgColor: '#ffffff00'
    noteBkgColor: '#ffffff00'
    primaryBorderColor: '#888888'
    clusterBorder: '#888888'
    actorBorder: '#888888'
    labelBoxBorderColor: '#888888'
    lineColor: '#888888'
    signalColor: '#888888'
    primaryTextColor: '#888888'
    actorTextColor: '#888888'
    signalTextColor: '#888888'
    labelTextColor: '#888888'
    loopTextColor: '#888888'
    titleColor: '#888888'
    textColor: '#888888'
    nodeTextColor: '#888888'
---
flowchart LR
    Client([Cliente]) --> API[generateReport]
    API --> Queue[SQS]
    Queue --> Worker[processReport]
    Worker --> Dynamo[(DynamoDB)]
    Worker --> S3[(S3)]
    Worker --> Resend[Resend]
    Resend -.-> Client
    Queue -.-> DLQ[DLQ]
```

A requisição retorna na hora e o trabalho pesado roda em background:

```mermaid
---
config:
  theme: base
  themeCSS: '.edgeLabel, .edgeLabel p, .labelBkg { background: none !important; } .edgeLabel rect { fill: none !important; }'
  themeVariables:
    primaryColor: '#ffffff00'
    secondaryColor: '#ffffff00'
    tertiaryColor: '#ffffff00'
    mainBkg: '#ffffff00'
    clusterBkg: '#ffffff00'
    edgeLabelBackground: '#ffffff00'
    actorBkg: '#ffffff00'
    labelBoxBkgColor: '#ffffff00'
    noteBkgColor: '#ffffff00'
    primaryBorderColor: '#888888'
    clusterBorder: '#888888'
    actorBorder: '#888888'
    labelBoxBorderColor: '#888888'
    lineColor: '#888888'
    signalColor: '#888888'
    primaryTextColor: '#888888'
    actorTextColor: '#888888'
    signalTextColor: '#888888'
    labelTextColor: '#888888'
    loopTextColor: '#888888'
    titleColor: '#888888'
    textColor: '#888888'
    nodeTextColor: '#888888'
---
sequenceDiagram
    Cliente->>API: POST /generate-report
    API->>SQS: mensagem
    API-->>Cliente: 200
    SQS->>Worker: mensagem
    loop páginas de leads
        Worker->>DynamoDB: scan
        Worker->>S3: upload part (6 MB)
    end
    Worker->>Resend: e-mail com URL pré-assinada
```

| Aspecto            | Descrição                                                         |
| ------------------ | ----------------------------------------------------------------- |
| Memória            | CSV montado aos poucos e enviado em partes de **6 MB**.           |
| Download           | URL **pré-assinada**, válida por **24 h**.                        |
| Lifecycle do S3    | Objetos e uploads incompletos são apagados após **1 dia**.        |
| Tolerância a falha | **DLQ** após 2 tentativas, com retenção de 14 dias.               |

## Endpoints

| Método | Rota               | Descrição                                           |
| ------ | ------------------ | --------------------------------------------------- |
| `POST` | `/populate-dynamo` | Popula a tabela de leads com dados falsos.          |
| `POST` | `/generate-report` | Enfileira o relatório. Body: `{ userId, filters? }` |

Body inválido retorna `400` com os campos com erro.

## Arquitetura

Camadas inspiradas em Clean Architecture: a aplicação depende só de **contratos** do domain, e um container de DI injeta as implementações da infra.

```mermaid
---
config:
  theme: base
  themeCSS: '.edgeLabel, .edgeLabel p, .labelBkg { background: none !important; } .edgeLabel rect { fill: none !important; }'
  themeVariables:
    primaryColor: '#ffffff00'
    secondaryColor: '#ffffff00'
    tertiaryColor: '#ffffff00'
    mainBkg: '#ffffff00'
    clusterBkg: '#ffffff00'
    edgeLabelBackground: '#ffffff00'
    actorBkg: '#ffffff00'
    labelBoxBkgColor: '#ffffff00'
    noteBkgColor: '#ffffff00'
    primaryBorderColor: '#888888'
    clusterBorder: '#888888'
    actorBorder: '#888888'
    labelBoxBorderColor: '#888888'
    lineColor: '#888888'
    signalColor: '#888888'
    primaryTextColor: '#888888'
    actorTextColor: '#888888'
    signalTextColor: '#888888'
    labelTextColor: '#888888'
    loopTextColor: '#888888'
    titleColor: '#888888'
    textColor: '#888888'
    nodeTextColor: '#888888'
---
flowchart TB
    subgraph Infra
        Handlers[Handlers das Lambdas<br/>generate-report · populate-dynamo · process-report]
        Impl[SQSGateway · S3StorageGateway · S3MPUGateway<br/>ResendEmailGateway · UsersDynamoDBRepository]
    end

    subgraph Shared
        Adapters[lamdaHttpAdapter · lambdaSqsAdapter]
    end

    subgraph Application
        Entries[GenerateReportController · PopulateDynamoController<br/>ProcessReportConsumer]
        UseCases[GenerateReportUseCase · PopulateDatabaseUseCase<br/>ProcessReportUseCase]
    end

    subgraph Domain
        Contracts[QueueGateway · StorageGateway · MPUGateway<br/>EmailGateway · UsersRepository · User]
    end

    subgraph Kernel
        DI[Registry · @Injectable · @Schema]
    end

    Handlers -->|chama| Adapters
    Adapters -->|resolve| Entries
    Entries -->|executa| UseCases
    UseCases -->|depende de| Contracts
    Impl -. implementa .-> Contracts
    DI -. injeta .-> UseCases
```

- **DI:** `@Injectable()` registra a classe e sua classe pai, então `SQSGateway extends QueueGateway` é injetado onde se pede `QueueGateway`. Implementações novas precisam ser importadas em [`container.ts`](src/kernel/di/container.ts).
- **Validação:** `@Schema(zodSchema)` faz `Controller` e `Consumer` validarem a entrada antes do `handle`.
- **Adapters:** cada handler é uma linha, como `lamdaHttpAdapter(GenerateReportController)`. Erros viram `400` (Zod), o status do `HttpError` ou `500`.
- **Build:** o bundle passa pelo **SWC** para emitir a metadata dos decorators ([`esbuild.config.mts`](esbuild.config.mts)).

## Tech stack

| Categoria     | Tecnologias                                                                                                      |
| ------------- | ---------------------------------------------------------------------------------------------------------------- |
| **Runtime**   | Node.js 24 (ARM64), TypeScript (strict)                                                                          |
| **Infra**     | Serverless Framework v4, esbuild + SWC                                                                           |
| **AWS**       | Lambda, API Gateway (HTTP API), SQS (+ DLQ), DynamoDB, S3                                                        |
| **Libraries** | AWS SDK v3, [Zod](https://zod.dev), [Resend](https://resend.com), [faker](https://fakerjs.dev), reflect-metadata |
| **Tooling**   | pnpm, Biome, Husky + lint-staged, Commitlint (conventional + gitmoji)                                            |

## Setup

### Pré-requisitos

- **Node.js** 24+
- **pnpm** 11+
- Conta **AWS** com credenciais configuradas (ex.: `aws configure`)
- Uma **API key** do [Resend](https://resend.com)

### 1. Instale as dependências

```bash
pnpm install
```

### 2. Configure as variáveis de ambiente

```bash
cp .env.example .env
```

Preencha `RESEND_API_KEY`. As demais variáveis vêm dos recursos criados no deploy.

### 3. Faça o deploy

```bash
pnpm dlx serverless deploy
```

Região padrão: `sa-east-1`. Para checar os tipos: `pnpm typecheck`.
