import {randomBytes} from 'node:crypto';
import fs from 'node:fs';
import {fileURLToPath} from 'node:url';
process.chdir(fileURLToPath(new URL('..', import.meta.url)));
if (!fs.existsSync('.env')) fs.writeFileSync('.env', 'LAB_KEY='+randomBytes(24).toString('hex')+'\n', {mode:0o600,flag:'wx'});
const key = fs.readFileSync('.env','utf8').match(/^LAB_KEY=([a-zA-Z0-9]+)\r?$/m)?.[1];
if (!key) throw Error('LAB_KEY debe ser alfanumérica');
fs.writeFileSync('deploy/lab/credentials.env', [
  'MARIADB_PASSWORD='+key, 'RABBITMQ_DEFAULT_PASS='+key,
  'SQL_URL=mysql://catalogo:'+key+'@db:3306/catalogo',
  'AMQP_URL=amqp://catalogo:'+key+'@broker:5672'
].join('\n')+'\n',{mode:0o600});
