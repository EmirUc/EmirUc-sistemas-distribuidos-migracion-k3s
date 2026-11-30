import mysql from 'mysql2/promise';
import {MongoClient} from 'mongodb';
import {createClient} from 'redis';
import {openBroker, queue} from './broker.js';
import {api} from './http.js';

const sql = mysql.createPool(process.env.SQL_URL);
const mongo = new MongoClient(process.env.MONGO_URL, {serverSelectionTimeoutMS:3000});
const cache = createClient({url:process.env.REDIS_URL, disableOfflineQueue:true});
cache.on('error', err => console.error(err.name));
cache.connect().catch(err => console.error(err.name));
const channel = await openBroker();
const key = 'catalog:cheapest:v1';
const store = {
  async ready() {
    await Promise.all([sql.query('SELECT 1'), mongo.db().command({ping:1}), channel.checkQueue(queue)]);
  },
  async products() {
    const hit = await cache.get(key).catch(() => null);
    if (hit) return JSON.parse(hit);
    const [rows] = await sql.query('SELECT sku, name, price FROM products ORDER BY price, sku LIMIT 10');
    await cache.set(key, JSON.stringify(rows), {EX:60}).catch(() => {});
    return rows;
  },
  clear: () => cache.del(key),
  reviews: sku => mongo.db().collection('reviews').find({sku}).limit(100).toArray(),
  publish: event => new Promise((resolve, reject) => {
    channel.sendToQueue(queue, Buffer.from(JSON.stringify(event)), {persistent:true,contentType:'application/json'},
      err => err ? reject(err) : resolve());
  })
};
api(store).listen(8080,'0.0.0.0');
