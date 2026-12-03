const { runSeeds } = require('../server/src/seeds/seedRunner');

runSeeds()
  .then((summary) => {
    console.log('Seed runner completed:', JSON.stringify(summary));
    process.exit(0);
  })
  .catch((err) => {
    console.error('Seed runner failed:', err.message);
    process.exit(1);
  });
