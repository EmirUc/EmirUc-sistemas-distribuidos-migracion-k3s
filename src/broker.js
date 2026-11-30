import amqp from 'amqplib';

export const queue = 'reviews.created';
export async function openBroker() {
  const connection = await amqp.connect(process.env.AMQP_URL);
  connection.on('error', err => console.error(err.name));
  connection.on('close', () => process.exit(1));
  const channel = await connection.createConfirmChannel();
  channel.on('error', err => console.error(err.name));
  channel.on('close', () => process.exit(1));
  await channel.assertQueue('reviews.dlq', {durable:true});
  await channel.assertQueue(queue, {durable:true, arguments:{
    'x-queue-type':'quorum', 'x-dead-letter-exchange':'', 'x-dead-letter-routing-key':'reviews.dlq'
  }});
  return channel;
}
