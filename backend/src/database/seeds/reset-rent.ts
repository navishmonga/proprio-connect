import { MongoClient } from 'mongodb';

const uri = 'mongodb+srv://monganavishkumar_db_user:TSWOYeCkZEVwz2rR@cluster0.ub8t9ci.mongodb.net';

async function resetRent() {
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db('propio-connect');
    const result = await db.collection('rentschedules').updateMany(
      {},
      {
        $set: {
          status: 'pending',
          paidAt: null,
        },
      }
    );
    console.log(`Successfully updated ${result.modifiedCount} rent schedules to 'pending'!`);

    // Let's print out what schedules exist
    const schedules = await db.collection('rentschedules').find({}).toArray();
    console.log(`Total schedules: ${schedules.length}`);
    schedules.forEach((s) => {
      console.log(`- Period: ${s.period}, Amount: $${s.amount}, Status: ${s.status}`);
    });
  } finally {
    await client.close();
  }
}

resetRent().catch(console.error);
