import {setTimeout as delay} from 'node:timers/promises';
import {MongoClient} from 'mongodb';
import {openBroker, queue} from './broker.js';

const mongo = new MongoClient(process.env.MONGO_URL, {serverSelectionTimeoutMS:3000});
const reviews = mongo.db().collection('reviews');
const channel = await openBroker();
await channel.prefetch(1);
await channel.consume(queue, async message => {
  if (!message) return;
  let review;
  try {
    review = JSON.parse(message.content);
    if (![review.sku, review.id, review.text].every(value => typeof value === 'string' && value.length))
      throw new Error('Evento incompleto');
  } catch {
    channel.nack(message, false, false);
    return;
  }
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      await reviews.updateOne({_id:review.sku + ':' + review.id}, {$setOnInsert:review}, {upsert:true});
      channel.ack(message);
      return;
    } catch (error) {
      console.error('Persistencia', attempt + 1, error.name);
      if (attempt < 3) await delay(250 * 2 ** attempt);
    }
  }
  channel.nack(message, false, false);
});
