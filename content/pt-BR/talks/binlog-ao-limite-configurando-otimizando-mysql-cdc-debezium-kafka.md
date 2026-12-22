---
kind: talk
title: "Binlog ao limite: configurando e otimizando o MySQL para CDC com Debezium e Kafka"
description: "Como preparar o MySQL de origem para Change Data Capture com Debezium e Kafka."
speaker: Marcio Junior Vieira
category: Big Data e Ciência de Dados
conference:
  name: MySQL BR Conf
  edition: "2026"
  logo: /talks/MySQL_BR_Conf/logo/mysql.avif
pdf: /talks/MySQL_BR_Conf/2026/binlog-ao-limite-configurando-otimizando-mysql-cdc-debezium-kafka.pdf
---

# Binlog ao limite

Esta apresentação explica por que o Change Data Capture (CDC) deve acompanhar o log de transações em vez de consultar repetidamente as tabelas de produção. O foco é preparar o MySQL para que o Debezium leia o binlog e publique as alterações no Kafka.

## Tópicos

- Diferenças entre polling e CDC e seus impactos em CPU, I/O e locks.
- Configuração do binlog, formato das linhas e retenção.
- Formato dos eventos publicados pelo Debezium.
- Dimensionamento de armazenamento, snapshots e operação em produção.
- Diferenças relevantes para MariaDB.

## Checklist para produção

1. Use `binlog_format=ROW`.
2. Escolha `binlog_row_image` considerando o contexto necessário e o custo de escrita.
3. Calcule a retenção para períodos de indisponibilidade do pipeline.
4. Dimensione e monitore o armazenamento para os picos de I/O.
5. Teste o snapshot com um volume representativo.
