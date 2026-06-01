import express from 'express';
import client from '../redisClient.js';
import supabase from '../config/supabaseClient.js';

const userRouter = express.Router();
userRouter.get('/', async(req, res)=>{
    const { data, error } = await supabase.from('users').select('*')
      res.json(data)
    // res.send("this is users Route");
})
userRouter.post('/register', async(req, res)=>{
    const {name , email , password , role} = req.body;
    if(!email || !password || !name){
        return res.status(400).json({error:"missing the required data"});
    }
    const allowedRoles = ['user', 'admin', 'superadmin', 'administrator'];
    const assignedRole = allowedRoles.includes(role) ? role : 'user';

    try{
        const{data:authData , error:authError} = await supabase.auth.admin.createUser({
            email: email,
            password: password,
            email_confirm: true,
            user_metadata: {name : name, role: assignedRole}
        })
            if(authError) throw authError;

            // const {error: profileError} = await supabase.from('users').insert([
            //     {
            //         id: authData.user.id,
            //         name: name,
            //         userType: assignedRole
            //     }
            // ])
            // if(profileError) throw profileError;

            res.status(200).json({
                success:true,
                message:`User profile registered successfully`
            });
    }
    catch(error){
        res.status(401).json({error: error.message});
    }
})

userRouter.get(`/:id`, async(req, res)=>{
    const id = req.params.id;
    const { data, error} = await supabase.from('users').select('*').eq('id', id).single();
    const cacheKey = `user:${id}`;
    try {
        // 1. Try to get data from Redis
        const cachedUser = await client.get(cacheKey);
        
        if (cachedUser) {
            console.log('Cache Hit! Serving from Redis.');
            // Redis stores everything as strings, so parse it back to JSON
            // res.send(`this is users Route ${id}`);
            return res.json({
                source: 'cache',
                data: JSON.parse(cachedUser)
            });
        }
        
        // 2. Cache Miss! Simulate fetching data from a database
        console.log('Cache Miss! Fetching from Database...');
        // const dummyUserFromDb = {
        //     id: id,
        //     name: `User ${id}`,
        //     email: `user${id}@example.com`,
        //     createdAt: new Date()
        // };
      
        // 3. Save the fetched data into Redis so it's cached next time
        // EX: 3600 sets an expiration time of 1 hour (3600 seconds)
        await client.set(cacheKey, JSON.stringify(data), {
            EX: 3600 
        });

        // 4. Return the database data to the user
        return res.json({
            source: 'database',
            data: data
        });

    } catch (error) {
        console.error('Redis error occurred:', error);
        // If Redis fails, fall back to sending DB data so your app doesn't break
        res.status(500).json({ error: 'Server Error' });
    }
})

// Update user data
userRouter.put('/:id', async (req, res) => {
    const { id } = req.params;
    const cacheKey = `user:${id}`;

    try {
        // 1. Simulate updating the database
        console.log(`Updating user ${id} in the database...`);

        // 2. Clear the outdated cache from Redis
        await redisClient.del(cacheKey);
        console.log(`Cache cleared for key: ${cacheKey}`);

        return res.json({ message: `User ${id} updated successfully and cache cleared.` });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server Error' });
    }
});

// Delete a user
userRouter.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const cacheKey = `user:${id}`;

    try {
        // 1. Simulate deleting from the database
        console.log(`Deleting user ${id} from the database...`);

        // 2. Remove from Redis
        await redisClient.del(cacheKey);
        console.log(`Cache deleted for key: ${cacheKey}`);

        return res.json({ message: `User ${id} deleted completely.` });
    } catch (error) {
        console.error(error);
        return res.status(500).json({ error: 'Server Error' });
    }
});
export default userRouter;