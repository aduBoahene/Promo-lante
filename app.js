const app = require('./server.js');
const { sequelize } = require('./models');

const PORT = process.env.PORT || 4000;

sequelize.sync()
  .then(() => {
    console.log('Database connected successfully');

    app.listen(PORT, () => {
      console.log(`Server started successfully on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Database connection error:', error); 
  });