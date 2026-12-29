---
title: Alfresco Migrator
categories:
  - ECM
software:
  - Alfresco Content Services
description: Amplia os recursos de importação e exportação do Alfresco para facilitar a migração de dados e conteúdos entre repositórios e sistemas externos.
featured: false
repository: https://github.com/ambientelivre/alfresco-migrator
logo: /plugins/logos/alfresco.svg
github:
  stars: 98
  license: Apache-2.0
  contributorCount: 1
  downloadUrl: https://github.com/ambientelivre/alfresco-migrator/releases
  createdAt: '2024-11-20T10:12:00Z'
  updatedAt: '2026-10-28T14:03:11Z'
  htmlUrl: https://github.com/ambientelivre/alfresco-ecm
  owner:
    login: ambientelivre
    avatarUrl: https://avatars.githubusercontent.com/u/12345?v=4
  release:
    tag: 23.x
    publishedAt: '2026-02-10T09:00:00Z'
    url: https://github.com/ambientelivre/alfresco-ecm/releases/tag/v1.2.1
  contributors:
    - login: miguel
      avatarUrl: https://avatars.githubusercontent.com/u/97977665?v=4
      url: https://github.com/miguel
id: ALM
keywords:
  - Migração
kind: plugin
type: Migration
license: Apache-2.0
publisher: Ambiente Livre Labs
verified: true
---

# Alfresco Migrator

### Migração de Alfresco para Alfresco

Este plugin aprimora os recursos de importação e exportação do Alfresco, permitindo migrar tags, categorias e versões de documentos sem perder metadados ou histórico de auditoria.

![Demonstração do migrador](https://raw.githubusercontent.com/ambientelivre/alfresco-migrator/main/docs/demostracao-migrator.gif)

## Compatibilidade

Compatível com Alfresco Community 5.2+ até a versão mais recente. Há uma branch para cada versão do ACS: por exemplo, o código do ACS 7.4 está na branch **`release/7.4`**. A versão mais recente está na branch **`master`**.

## Requisitos

Os requisitos variam de acordo com a versão do Alfresco ACS. Consulte a página de [plataformas e idiomas suportados](https://www.hyland.com/en/resources/alfresco-supported-platforms).

## Compilação

As versões do addon estão disponíveis na página de releases do repositório. Para compilar e testar uma versão SNAPSHOT localmente:

1. Clone o repositório:

```cmd
git clone https://github.com/ambientelivre/alfresco-migrator.git
```

2. Compile e teste:

```cmd
./run.sh build_test
```

3. Inicie o projeto:

```cmd
./run.sh build_start
```

4. Acesse o Alfresco Share em `http://localhost:8180/share/`.

## Considerações

- A importação entre sites funciona de **site para site**, não de sites para pastas, para preservar a integridade de estruturas diferentes.
- Para importar o histórico de auditoria de cada usuário, ele deve existir na base do Alfresco. Caso contrário, a tag **`(user deleted)`** será exibida após o nome.

## Propriedades do migrador

| Propriedade | Valor padrão | Descrição |
| --- | --- | --- |
| `package-name` | `true` | Nome do arquivo exportado |
| `destination` | `true` | Local onde o arquivo será salvo |
| `include-children` | `true` | Exporta os conteúdos filhos da pasta selecionada |
| `include-self` | `false` | Exporta a própria pasta selecionada |
| `include-versions` | `false` | Exporta as versões de todos os documentos |
| `run-in-background` | `true` | Executa as operações em segundo plano sem bloquear o usuário |

## Créditos

A interface foi incorporada do addon [Import/Export ACP Tool for Alfresco Share](https://github.com/atolcd/alfresco-share-import-export) e adaptada para importar múltiplos arquivos em um projeto `All-in-One`, empacotando Repository e Share em um único plugin.

## Roteiro

- Refatorar a estrutura conforme os padrões do Alfresco
- Criar testes para diferentes documentos e elementos
- Melhorar o feedback da interface
- Contribuir com a comunidade Alfresco
