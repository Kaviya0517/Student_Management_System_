const mongoose = require('mongoose');
const Student = require('./models/student');

async function run() {
  await mongoose.connect('mongodb://localhost:27017/studentDB');
  const indexes = await Student.collection.indexes();
  console.log('indexes before', indexes);

  const idx = indexes.find(i => i.name === 'rollNumber_1');
  if (idx) {
    console.log('dropping index', idx.name);
    await Student.collection.dropIndex(idx.name);
  } else {
    console.log('rollNumber index not found');
  }

  const after = await Student.collection.indexes();
  console.log('indexes after', after);

  await mongoose.disconnect();
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
