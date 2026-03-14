// import express from 'express';
// import dotenv from 'dotenv';
// import cors from 'cors';


// import authRoutes from './routes/authRoutes.js';
// import protectedRoutes from './routes/protectedRoutes.js';

// dotenv.config();
// const app = express();
// const PORT = process.env.PORT || 5000;

// app.use(cors());
// app.use(express.json());

// // Routes
// app.use('/api', authRoutes);
// app.use('/api', protectedRoutes);

// app.get('/', (req, res) => {
//   res.send('API is running...');
// });

// app.listen(PORT, () => {
//   console.log(`Server running on port ${PORT}`);
// });






// above, working code, below, code to test for cors







import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import http from 'http';
import { Server } from 'socket.io';
import { attachDb } from './middleware/attachDB.js';
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
//import protectedRoutes from './routes/protectedRoutes.js';
import morgan from 'morgan';
import uploadRoutes from './routes/uploadRoutes.js';
import incidentRoutes from './routes/incidentRoutes.js'; 
import wardsRoutes from './routes/wardsRoutes.js';
import subscriptionRoutes from './routes/subscriptionRoutes.js';
import alertRoutes from './routes/alertRoutes.js';
import citizenRoutes from './routes/citizenRoutes.js';


dotenv.config();
const app = express();
const PORT = process.env.PORT || 5000;

// Configure CORS to allow requests from React frontend
app.use(cors({
  origin: 'https://kpj2kg0c-5173.uks1.devtunnels.ms', 
  credentials: true,              
}));

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: 'https://kpj2kg0c-5173.uks1.devtunnels.ms', // Adjust based on your frontend port
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

app.use(express.json());
app.use(attachDb);
app.use(morgan('dev'));
app.use(express.urlencoded({ extended: true }));

//  Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
//app.use('/api', protectedRoutes);
app.use('/api', uploadRoutes);
app.use('/api', incidentRoutes);
app.use('/api/wards', wardsRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api/citizen', citizenRoutes);
app.use('/api/ward', wardsRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('API is running...');
});


// Broadcast on new incident
io.on('connection', (socket) => {
  console.log('A client connected');
  socket.on('disconnect', () => {
    console.log('A client disconnected');
  });
});

app.set('io', io); // Save reference for controllers to emit

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});


export default app;





