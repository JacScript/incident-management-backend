import bcrypt from 'bcrypt';

const password = '@Admin001'; // <- this will be your login password
const saltRounds = 10;

bcrypt.hash(password, saltRounds).then((hash) => {
  console.log('Hashed Password:', hash);
});
