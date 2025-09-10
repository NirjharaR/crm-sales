const app = require('./routes');
const dotenv = require('dotenv');

// Load environment variables
dotenv.config();

const port = process.env.PORT || 4000;

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
