---
title: Custom Report for GLPI
categories:
  - ITSM
software:
  - GLPI
description: Use o registro de tempo em tarefas para controlar as horas trabalhadas por cliente, separando os clientes por grupos.
featured: false
logo: /plugins/logos/glpi.avif
github:
  stars: 98
  license: GPL-3.0
  contributorCount: 1
  downloadUrl: https://github.com/ambientelivre/alfresco-migrator/releases
  createdAt: '2024-11-20T10:12:00Z'
  updatedAt: '2026-10-28T14:03:11Z'
  htmlUrl: https://github.com/ambientelivre/alfresco-ecm
  owner:
    login: ambientelivre
    avatarUrl: https://avatars.githubusercontent.com/u/12345?v=4
  release:
    tag: v2.0.0
    publishedAt: '2026-02-10T09:00:00Z'
    url: https://github.com/ambientelivre/alfresco-ecm/releases/tag/v1.2.1
  contributors:
    - login: miguel
      avatarUrl: https://avatars.githubusercontent.com/u/97977665?v=4
      url: https://github.com/miguel
id: CRFG
keywords:
  - Relatórios
  - GLPI
kind: plugin
type: Extension
license: GPL-3.0
publisher: Ambiente Livre Labs
repository: https://github.com/ambientelivre/custom-report
verified: true
---

# Custom Report for GLPI

Use o registro de tempo nas tarefas para acompanhar as horas trabalhadas por cliente, usando grupos para separar clientes.

## Requisitos

GLPI 9.1.

## Imagens

### Menu

![Menu do plugin](https://github.com/ambientelivre/custom_report/assets/97977665/9f20d9c0-81d2-4a9e-a6c0-f8ed919b3840)

### Relatório de atendimento

![Relatório de atendimento](https://github.com/ambientelivre/custom_report/assets/97977665/00d1e702-9e6a-43d6-a00d-2ca732b789d8)

### Relatório de técnico

![Relatório de técnico](https://github.com/Migueldv06/miguel_custom_report/assets/97977665/dd64dc7c-5e07-4370-88eb-546c3186a9fa)

## Instalação

1. Coloque o código-fonte em um diretório chamado `customreport` dentro da pasta `plugins` da instalação do GLPI.
2. Acesse **Configurar > Plugins**.
3. Encontre o plugin **Custom Report** e selecione **Instalar**.
4. Atualize a página para começar a usar o plugin.

## Desinstalação

1. Acesse **Configurar > Plugins**.
2. Encontre o plugin **Custom Report** e selecione **Desinstalar**.
3. Remova o diretório `plugins/customreport` da instalação do GLPI.

## Novidades futuras

- O suporte a requisitos de grupos ainda não está disponível.
- Suporte a i18n em inglês planejado.

## Autoria e manutenção

Desenvolvido e mantido por **Miguel Domiciano Vieira** ([@Migueldv06](https://github.com/Migueldv06)), especialista em GLPI na [Ambiente Livre](https://www.ambientelivre.com.br).

A Ambiente Livre trabalha com a plataforma GLPI desde 2008 e mantém este plugin como parte de suas contribuições públicas para o ecossistema.

## Compatibilidade

| Versão do plugin | Versão do GLPI testada |
| --- | --- |
| 1.x | 9.1+ |

## Contribuições e suporte

Sugestões, problemas e pull requests são bem-vindos. Abra uma issue descrevendo a proposta.

- Site: https://www.ambientelivre.com.br

## Licença

Distribuído sob a licença GPL-3.0. Consulte o arquivo [LICENCE](./LICENCE).

## Histórico de versões

- **1.0** — Lançamento inicial para gerenciar e acompanhar horas de atividade no GLPI por grupo de clientes.
