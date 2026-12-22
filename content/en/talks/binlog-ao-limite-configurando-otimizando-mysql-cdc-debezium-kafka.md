---
kind: talk
title: "Pushing the Binlog Further: Tuning MySQL for CDC with Debezium and Kafka"
description: "A practical guide to preparing a MySQL source for Change Data Capture with Debezium and Kafka."
speaker: Marcio Junior Vieira
category: Big Data & Data Science
conference: 
    name:
    edition: "2026"
    logo: /talks/MySQL_BR_Conf/logo/mysql.avif
pdf: /talks/MySQL_BR_Conf/2026/binlog-ao-limite-configurando-otimizando-mysql-cdc-debezium-kafka.pdf
---

# About the presentation

This talk explains why Change Data Capture (CDC) should follow the database transaction log instead of repeatedly querying production tables. It focuses on preparing a MySQL source so Debezium can read the binlog and publish changes to Kafka.

## What you'll learn

- **Polling vs. CDC:** periodic queries can compete with OLTP workloads for CPU, I/O, and locks; CDC reads changes recorded in the log.
- **Binlog configuration:** `server-id`, `log_bin`, `binlog_format=ROW`, `binlog_row_image`, and retention determine which changes are captured and how long they remain available.
- **Event format:** follow a row change from the binlog to the `before`, `after`, and `source` fields published by Debezium.
- **Production operations:** review the I/O cost of `ROW` + `FULL`, disk sizing and monitoring, retention during outages, and the impact of the initial snapshot.
- **Snapshot trade-offs:** incremental snapshots, a dedicated replica, and `schema_only` with backfill suit different workloads.
- **MariaDB:** the configuration principles are similar, with differences in GTID handling and a dedicated Debezium connector.

## Key idea

> Successful CDC starts at the MySQL source: a downstream tool cannot compensate for a poorly configured binlog or a snapshot strategy that has not been tested at realistic scale.

## Production checklist

1. Use `binlog_format=ROW`.
2. Choose `binlog_row_image` based on the required context and write cost.
3. Set retention for the pipeline's longest expected outage.
4. Size and monitor storage for peak I/O.
5. Test the snapshot strategy with representative data volumes before production.

Open the slide deck for examples, diagrams, and configuration details.