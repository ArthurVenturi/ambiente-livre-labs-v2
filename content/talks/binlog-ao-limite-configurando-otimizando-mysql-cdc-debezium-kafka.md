---
kind: talk
title: "O Binlog ao Limite: Configurando e Otimizando o MySQL para CDC com Debezium e Kafka"
description: "Uma apresentação prática sobre como preparar o MySQL de origem para Change Data Capture com Debezium e Kafka."
speaker: Marcio Junior Vieira
category: Big Data & Data Science
conference: 
    name:
    edition: "2026"
    logo: /talks/MySQL_BR_Conf/logo/mysql.avif
pdf: /talks/MySQL_BR_Conf/2026/binlog-ao-limite-configurando-otimizando-mysql-cdc-debezium-kafka.pdf
---

# Sobre a apresentação

Este deck explica por que o Change Data Capture (CDC) deve acompanhar o log de transações do banco, em vez de consultar repetidamente as tabelas de produção. A palestra concentra-se no preparo do MySQL de origem para que o Debezium leia o binlog e publique mudanças no Kafka.

## O que você vai encontrar

- **Polling versus CDC:** consultas periódicas podem competir com o OLTP por CPU, I/O e locks; o CDC lê somente as alterações registradas no log.
- **Configuração do binlog:** `server-id`, `log_bin`, `binlog_format=ROW`, `binlog_row_image` e retenção definem quais mudanças podem ser capturadas e por quanto tempo ficam disponíveis.
- **Formato dos eventos:** exemplos acompanham uma alteração desde o evento de linha no binlog até os campos `before`, `after` e `source` publicados pelo Debezium.
- **Operação em produção:** o deck aborda o custo de I/O de `ROW` + `FULL`, dimensionamento e monitoramento do disco, retenção para períodos de indisponibilidade e o impacto do snapshot inicial.
- **Trade-offs de snapshot:** snapshots incrementais, uma réplica dedicada e `schema_only` com backfill atendem a cenários diferentes; a escolha depende do volume e da janela de manutenção.
- **MariaDB:** os princípios de configuração são semelhantes, com diferenças de GTID e um conector Debezium dedicado.

## Ideia central

> O sucesso do CDC começa no MySQL de origem: a ferramenta de destino não compensa um binlog mal configurado ou uma estratégia de snapshot que não foi testada com volume real.

## Checklist levado para produção

1. Use `binlog_format=ROW`.
2. Escolha `binlog_row_image` de acordo com o contexto necessário e o custo de escrita.
3. Calcule a retenção considerando o pior período de indisponibilidade do pipeline.
4. Dimensione e monitore o armazenamento para os picos de I/O.
5. Teste a estratégia de snapshot com um volume representativo antes de entrar em produção.

Abra o deck para ver os exemplos, diagramas e detalhes de cada configuração.