#!/bin/bash
set -e

mysql --protocol=socket -uroot -p"${MYSQL_ROOT_PASSWORD}" <<-EOSQL
  CREATE DATABASE IF NOT EXISTS usuarios_db           CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE DATABASE IF NOT EXISTS catalogo_db           CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE DATABASE IF NOT EXISTS ofertas_db            CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE DATABASE IF NOT EXISTS retroalimentacion_db  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE DATABASE IF NOT EXISTS sanciones_db          CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

  CREATE USER IF NOT EXISTS 'usr_usuarios'@'%'  IDENTIFIED BY '${USUARIOS_DB_PASS}';
  CREATE USER IF NOT EXISTS 'usr_catalogo'@'%'  IDENTIFIED BY '${CATALOGO_DB_PASS}';
  CREATE USER IF NOT EXISTS 'usr_ofertas'@'%'   IDENTIFIED BY '${OFERTAS_DB_PASS}';
  CREATE USER IF NOT EXISTS 'usr_retro'@'%'     IDENTIFIED BY '${RETROALIMENTACION_DB_PASS}';
  CREATE USER IF NOT EXISTS 'usr_sanciones'@'%' IDENTIFIED BY '${SANCIONES_DB_PASS}';

  GRANT ALL PRIVILEGES ON usuarios_db.*          TO 'usr_usuarios'@'%';
  GRANT ALL PRIVILEGES ON catalogo_db.*          TO 'usr_catalogo'@'%';
  GRANT ALL PRIVILEGES ON ofertas_db.*           TO 'usr_ofertas'@'%';
  GRANT ALL PRIVILEGES ON retroalimentacion_db.* TO 'usr_retro'@'%';
  GRANT ALL PRIVILEGES ON sanciones_db.*         TO 'usr_sanciones'@'%';
  FLUSH PRIVILEGES;
EOSQL
