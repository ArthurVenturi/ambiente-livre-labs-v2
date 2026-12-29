---
title: Alfresco ECM
categories:
  - ECM
software:
  - Alfresco Content Services
description: Extensões reutilizáveis para o Alfresco Content Services, com integração do ciclo de vida de documentos, gerenciamento de metadados e fluxos de conteúdo corporativo.
featured: true
repository: https://github.com/ambientelivre/alfresco-ecm
github:
  stars: 98
  license: Apache-2.0
  contributorCount: 1
  downloadUrl: https://github.com/ambientelivre/alfresco-ecm
  createdAt: '2024-11-20T10:12:00Z'
  updatedAt: '2026-10-28T14:03:11Z'
  htmlUrl: https://github.com/ambientelivre/alfresco-ecm
  owner:
    login: ambientelivre
    avatarUrl: https://avatars.githubusercontent.com/u/12345?v=4
  release:
    tag: v1.2.1
    publishedAt: '2026-02-10T09:00:00Z'
    url: https://github.com/ambientelivre/alfresco-ecm/releases/tag/v1.2.1
  contributors:
    - login: miguel
      avatarUrl: https://avatars.githubusercontent.com/u/97977665?v=4
      url: https://github.com/miguel
keywords:
  - Autenticação
kind: plugin
type: Extension
license: Apache-2.0
logo: /plugins/logos/alfresco.svg
publisher: Ambiente Livre Labs
verified: true
---

Amplie os fluxos de ciclo de vida de documentos e metadados no Alfresco Content Services.

## Visão geral

O Alfresco ECM reúne módulos reutilizáveis para os cenários corporativos mais comuns de gerenciamento de conteúdo.

### Recursos

- Hooks para criação, atualização, arquivamento e exclusão de documentos
- Mapeamento e validação de metadados
- Fluxos de aprovação configuráveis
- Endpoints REST para integrações externas

### Casos de uso

| Cenário | Funcionalidade |
| --- | --- |
| Gerenciamento de contratos | Acompanha status e metadados de vencimento |
| Conformidade | Aplica regras de retenção e arquivamento |
| Integrações | Disponibiliza eventos de documentos para outros sistemas |

## Instalação

### Requisitos

- Node.js 20 ou superior
- Alfresco Content Services 7 ou superior

### Instalar o pacote

```bash
npm install @ambientelivre/alfresco-ecm
```

### Registrar o módulo

```ts
import { AlfrescoEcm } from '@ambientelivre/alfresco-ecm'

export default defineConfig({
  modules: [
    AlfrescoEcm({
      baseUrl: 'https://alfresco.example.com',
      lifecycle: true,
    }),
  ],
})
```

## Histórico de versões

### v1.2.1

2026-02-10

- Corrigida a validação de metadados para campos nulos
- Dependências atualizadas

### v1.2.0

2025-11-03

- Adicionado suporte a fluxos de aprovação
- Adicionados endpoints REST para eventos de documentos

### v1.0.0

2024-11-20

- Lançamento inicial
