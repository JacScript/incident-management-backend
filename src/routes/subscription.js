import express from 'express';
const router = express.Router();

let subscriptions = []; // You may use a DB table later

router.post('/subscribe', (req, res) => {
  const subscription = req.body;
  subscriptions.push(subscription);
  res.status(201).json({ message: 'Subscribed successfully' });
});

export { subscriptions };
export default router;


