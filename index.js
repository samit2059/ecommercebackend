import express from 'express';
import 'dotenv/config.js'
import http from 'http'
import userRouter from './routes/user.js'
import productRouter from './routes/products.js';
// import supabase from './config/supabaseClient.js';
const app = express();
const port = process.env.PORT || 3001;

const server = http.createServer(app);
app.get('/', (req, res)=>{
  res.send('<h1>Hello node js HTTP + Express Server !</h1>')
})
// app.get('/users', async (req, res) => {
//   const { data, error } = await supabase.from('users').select('*')
//   res.json(data)
// })
app.use(express.json());

app.use('/users', userRouter);
app.use('/products', productRouter);

// app.delete('/users', (req, res) => {
//   res.send('Got a DELETE request at /user');
// });
server.listen(port, ()=>{
    console.log(`Example server listeninng at port : http://localhost:${port}`)
})