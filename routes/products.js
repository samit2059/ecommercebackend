import express from 'express';
import client from '../redisClient.js';
import supabase from '../config/supabaseClient.js';

const productRouter = express.Router();

productRouter.get('/', async(req, res)=>{
    // res.send('this is a products Route');
    const {data, error} = await supabase.from('products').select("*").order('id', {ascending : true});
    res.json(data);
})

productRouter.post('/', async(req, res)=>{
    try{
        const {name , description , price , is_published , image_url , stock_quantity} = req.body;

        if(!name || !price){
            return res.status(400).json({error: "Name and Price are required"});
        }
        const {data , error} = await supabase.from('products').insert([
            {
                name : name,
                description: description,
                price: price,
                is_published: is_published,
                stock_quantity: stock_quantity,
                image_url: image_url,
            }
        ]).select()
        if(error){
            return res.status(400).json({error: error.message});
        }
        res.status(201).json({
            message: "Product created Successfully",
            product: data[0]
        });
    }
    catch(error){
        res.status(500).json({ error: 'Internal Server Error' });
        console.log(error);
    }
});

productRouter.get(`/:id`, async(req, res)=>{
    const id = req.params.id;
    const {data , error} = await supabase.from('products').select('*').eq('id', id).single();
    const cacheKey = `user:${id}`;
    try{
       const cacheProduct = await client.get(cacheKey);
        if(cacheProduct){
            console.log('Cache Hit ! Serving product from redis');
            return res.json({
                source: 'cache',
                data: JSON.parse(cacheProduct)
            });
        }
            
    //    cache miss simulating from database
    console.log("cache Miss ! Fetching from Database");

    await client.set(cacheKey, JSON.stringify(data),{
        EX: 3600
    })

    return res.json({
        source:'destination',
        data: data
    })
    }
    catch(error){
        console.error('Redis error occurred:', error);
        res.status(500).json({ error: 'Server Error' });
    }
})

productRouter.put('/:id', async (req, res) => {
    const id = req.params.id;
    const cacheKey = `products:${id}`;
    const updates = req.body; // e.g., { price: 19.99, stock: 45 }

    try {
        // 1. Update the record inside Supabase
        const { data, error } = await supabase
            .from('products')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error || !data) {
            return res.status(404).json({ error: 'Product not found or update failed' });
        }

        // 2. EVICT FROM CACHE: Delete the old cached version instantly
        await client.del(cacheKey);
        console.log(`Cache Cleared! Evicted ${cacheKey} due to data update.`);

        // 3. Return the newly updated database data
        return res.json({
            message: 'Product updated successfully',
            data: data
        });

    } catch (error) {
        console.error('Update error occurred:', error);
        return res.status(500).json({ error: 'Server Error' });
    }
});

productRouter.delete('/:id', async (req, res) => {
    const id = req.params.id;
    const cacheKey = `products:${id}`;

    try {
        const { data, error } = await supabase
            .from('products')
            .delete()
            .eq('id', id)
            .select()
            .single();

        if (error || !data) {
            return res.status(404).json({ error: 'Product not found or delete failed' });
        }

        await client.del(cacheKey);
        console.log(`Cache Purged! Permanently removed ${cacheKey} from memory.`);
        return res.json({
            message: 'Product successfully deleted from database and cache',
            data: data
        });

    } catch (error) {
        console.error('Delete error occurred:', error);
        return res.status(500).json({ error: 'Server Error' });
    }
});
export default productRouter;