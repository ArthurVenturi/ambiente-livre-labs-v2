---
kind: resource
title: VM com MariaDB e Kafka 4.3.1
description: Guia de apoio para preparar a VM usada na demonstração de CDC com MySQL, Debezium e Kafka.
featured: false
verified: false
---

# VM com MariaDB e Kafka 4.3.1

## Preparar a VM

Instale e inicie o Docker:

```bash
sudo apt install -y docker.io
sudo systemctl enable --now docker
```

> **Atenção:** os comandos abaixo removem a instalação local do MariaDB e apagam os dados em `/var/lib/mysql`. Execute-os somente em uma VM de demonstração descartável, depois de confirmar que não há dados a preservar.

```bash
sudo systemctl stop mariadb
sudo systemctl disable mariadb
sudo apt purge -y mariadb-server mariadb-client mariadb-common mariadb-server-core-* mariadb-client-core-*
sudo apt autoremove -y
sudo apt autoclean
sudo rm -rf /var/lib/mysql /etc/mysql /var/log/mysql
```

## Configurar MySQL para CDC

Crie o arquivo de configuração do binlog:

```bash
mkdir -p ~/mysql-cdc-demo/conf.d
cat > ~/mysql-cdc-demo/conf.d/cdc.cnf <<'EOF'
[mysqld]
server-id=223344
log_bin=mysql-bin
binlog_format=ROW
binlog_row_image=FULL
binlog_expire_logs_seconds=604800
EOF
```

Inicie o MySQL em um container:

```bash
sudo docker run -d --name mysql-demo \
  -e MYSQL_ROOT_PASSWORD=root_password \
  -e MYSQL_DATABASE=vendas \
  -p 3306:3306 \
  -v ~/mysql-cdc-demo/conf.d:/etc/mysql/conf.d \
  mysql:8.0
```

Entre no cliente e crie o usuário de replicação e os dados de exemplo:

```bash
sudo docker exec -it mysql-demo mysql -uroot -proot_password
```

```sql
CREATE USER 'debezium'@'%' IDENTIFIED BY 'dbz_password';
GRANT SELECT, RELOAD, SHOW DATABASES, REPLICATION SLAVE, REPLICATION CLIENT
  ON *.* TO 'debezium'@'%';
FLUSH PRIVILEGES;

CREATE DATABASE vendas;
USE vendas;

CREATE TABLE pedidos (
  id INT PRIMARY KEY,
  status VARCHAR(20),
  valor DECIMAL(10,2)
);
INSERT INTO pedidos VALUES (4231, 'pendente', 199.90);
```

## Instalar e iniciar o conector

Baixe e extraia o conector MySQL do Debezium:

```bash
cd /opt/kafka/default
mkdir -p plugins/debezium-connector-mysql
wget https://repo1.maven.org/maven2/io/debezium/debezium-connector-mysql/3.6.3.Final/debezium-connector-mysql-3.6.3.Final-plugin.tar.gz
tar -xzf debezium-connector-mysql-3.6.3.Final-plugin.tar.gz
```

Configure o Kafka Connect em `config/connect-distributed.properties`, depois inicie os serviços:

```bash
bin/kafka-server-start.sh config/server.properties
bin/connect-distributed.sh config/connect-distributed.properties
```

Crie `connector-mysql-cdc.json`:

```json
{
  "name": "demo-mysql-connector",
  "config": {
    "connector.class": "io.debezium.connector.mysql.MySqlConnector",
    "database.hostname": "localhost",
    "database.port": "3306",
    "database.user": "debezium",
    "database.password": "dbz_password",
    "database.server.id": "223344",
    "topic.prefix": "demo",
    "database.include.list": "vendas",
    "table.include.list": "vendas.pedidos",
    "schema.history.internal.kafka.bootstrap.servers": "localhost:9092",
    "schema.history.internal.kafka.topic": "schema-changes.vendas",
    "include.schema.changes": "true",
    "snapshot.mode": "initial",
    "binary.handling.mode": "base64",
    "tombstones.on.delete": "false"
  }
}
```

Registre o conector e acompanhe os eventos:

```bash
curl -X POST \
  -H "Content-Type: application/json" \
  --data @connector-mysql-cdc.json \
  http://localhost:8083/connectors

kafka-console-consumer.sh \
  --bootstrap-server localhost:9092 \
  --topic demo.vendas.pedidos \
  --from-beginning \
  --property print.key=true
```
